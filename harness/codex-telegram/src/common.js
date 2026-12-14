// Shared parts of the Codex Telegram session bridge: settings, the Telegram client, the one-bot lock.
//
// Settings come from the Claude Telegram plugin's own files, so nothing extra is configured per computer:
//   bot token  ~/.claude/channels/telegram/.env       TELEGRAM_BOT_TOKEN=...
//   user       ~/.claude/channels/telegram/access.json  allowFrom[0] (a private chat's id is the user's id)
// State of this bridge lives in ~/.codex/telegram/ (relay.json while a relay runs, offset.json, relay.log).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

export const HOME = os.homedir();
export const CLAUDE_TG_DIR = path.join(HOME, ".claude", "channels", "telegram");
export const STATE_DIR = path.join(HOME, ".codex", "telegram");
export const RELAY_FILE = path.join(STATE_DIR, "relay.json");
export const OFFSET_FILE = path.join(STATE_DIR, "offset.json");
export const LOG_FILE = path.join(STATE_DIR, "relay.log");
export const SESSIONS_DIR = path.join(HOME, ".codex", "sessions");

// The marker the relay puts in front of a message from the phone; the turn that runs it answers on Telegram.
export const TG_TAG = "[Telegram]";
export const TG_NOTE =
  "(This message came from the user's phone over Telegram; they cannot see this terminal. " +
  "Send your answer with the telegram_notify tool, and use telegram_ask if you need their input.)";

function readEnvFile(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 1) continue;
    let value = line.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    out[line.slice(0, i).trim()] = value;
  }
  return out;
}

export function loadSettings() {
  const token = readEnvFile(path.join(CLAUDE_TG_DIR, ".env")).TELEGRAM_BOT_TOKEN?.trim();
  if (!token) throw new Error(`No TELEGRAM_BOT_TOKEN in ${path.join(CLAUDE_TG_DIR, ".env")} (set up the Claude Telegram plugin first)`);
  let access = {};
  try { access = JSON.parse(fs.readFileSync(path.join(CLAUDE_TG_DIR, "access.json"), "utf8")); } catch { /* reported below */ }
  const userId = String((access.allowFrom || [])[0] || "").trim();
  if (!userId) throw new Error(`No allowFrom user in ${path.join(CLAUDE_TG_DIR, "access.json")} (pair the Claude Telegram plugin first)`);
  return { token, userId, chatId: userId };
}

export function log(message, error) {
  const line = `[${new Date().toISOString()}] ${message}${error ? `: ${error.stack || error.message || error}` : ""}\n`;
  process.stderr.write(line);
  try {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, line, "utf8");
  } catch { /* logging must never stop the relay */ }
}

// ------------------------------------------------------------------ processes and the one-bot lock

export function processName(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return null;
  // EPERM: the process exists but this one may not signal it (another integrity level or user): alive.
  try { process.kill(pid, 0); } catch (error) { if (error.code !== "EPERM") return null; }
  if (process.platform !== "win32") return "alive";
  try {
    const out = execFileSync("tasklist", ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"], { encoding: "utf8", windowsHide: true });
    const m = out.match(/^"([^"]+)"/m);
    return m ? m[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

/** The Claude Telegram server (bun) when it runs, else null. */
export function claudeTelegramPid() {
  try {
    const pid = Number(fs.readFileSync(path.join(CLAUDE_TG_DIR, "bot.pid"), "utf8").trim());
    const name = processName(pid);
    return name && name.startsWith("bun") ? pid : null;
  } catch {
    return null;
  }
}

/** The running Codex relay's record ({pid, cwd, port, token, thread}) when it runs, else null. */
export function runningRelay() {
  try {
    const rec = JSON.parse(fs.readFileSync(RELAY_FILE, "utf8"));
    const name = processName(rec.pid);
    return name && name.startsWith("node") ? rec : null;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ Telegram

const TEXT_LIMIT = 4096;

export function splitText(text, limit = TEXT_LIMIT) {
  const value = String(text ?? "").trim() || "(empty)";
  const chunks = [];
  let rest = value;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf("\n", limit);
    if (cut < limit * 0.6) cut = rest.lastIndexOf(" ", limit);
    if (cut < limit * 0.6) cut = limit;
    chunks.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

export class TelegramClient {
  constructor(token) {
    this.base = `https://api.telegram.org/bot${token}`;
  }

  async call(method, payload = {}, { signal } = {}) {
    const response = await fetch(`${this.base}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.ok) {
      const error = new Error(`Telegram ${method} failed: ${body.description || response.status}`);
      error.code = body.error_code || response.status;
      throw error;
    }
    return body.result;
  }

  getUpdates(offset, timeout, signal) {
    return this.call("getUpdates", { offset, timeout, allowed_updates: ["message"] }, { signal });
  }

  react(chatId, messageId, emoji = "❤") {
    return this.call("setMessageReaction", { chat_id: chatId, message_id: messageId, reaction: [{ type: "emoji", emoji }] });
  }

  typing(chatId) {
    return this.call("sendChatAction", { chat_id: chatId, action: "typing" });
  }

  async send(chatId, text, { silent = false, forceReply = false } = {}) {
    let first;
    for (const chunk of splitText(text)) {
      const result = await this.call("sendMessage", {
        chat_id: chatId,
        text: chunk,
        disable_notification: Boolean(silent),
        ...(forceReply ? { reply_markup: { force_reply: true, input_field_placeholder: "Reply to Codex" } } : {})
      });
      first ||= result;
    }
    return first;
  }
}
