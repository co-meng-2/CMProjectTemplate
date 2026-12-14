#!/usr/bin/env node
// Telegram relay for ONE interactive Codex session (TUI), started by `codex --tg` (global/powershell/launchers.ps1).
//
//   node relay.js --preflight                                   exit 0 when a relay may start, 3 (with the reason) when not
//   node relay.js --cwd <dir> --since <epoch ms> --parent <pid> run until the session ends
//
// What it does, the way `claude --tg` works:
//   1. Finds the TUI's thread: the first rollout file under ~/.codex/sessions written after --since whose session_meta
//      has originator codex-tui and cwd <dir>.
//   2. Polls the bot (one server per bot: refuses while the Claude Telegram server runs, and the reverse is checked by
//      `claude --tg`). A message from the paired user gets a heart reaction and is put into that thread with
//      `codex queue`, marked with TG_TAG; it shows in the terminal like typed input and runs after the current turn.
//   3. Tails the rollout file. A turn whose user message carries TG_TAG answers on Telegram through the MCP tool
//      telegram_notify; when the turn ends without calling telegram_notify or telegram_ask, the relay sends the
//      turn's last answer itself, so the phone always gets one.
//   4. Serves telegram_ask/telegram_notify for the MCP server (mcp-server.js) on 127.0.0.1 with a per-run token
//      (both written to ~/.codex/telegram/relay.json).
//   Ends on POST /shutdown (the launcher, when codex exits) or when the --parent process (the PowerShell) is gone.
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import {
  OFFSET_FILE, RELAY_FILE, SESSIONS_DIR, STATE_DIR, TG_NOTE, TG_TAG,
  TelegramClient, claudeTelegramPid, loadSettings, log, processName, runningRelay
} from "./common.js";

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function refuseReason() {
  const claude = claudeTelegramPid();
  if (claude) return `the Claude Telegram server runs (bun pid ${claude}): one bot serves one session. Close that session's Telegram first.`;
  const relay = runningRelay();
  if (relay && relay.pid !== process.pid) return `another Codex Telegram session runs (pid ${relay.pid}, ${relay.cwd}).`;
  return null;
}

if (process.argv.includes("--preflight")) {
  try {
    loadSettings();
    const why = refuseReason();
    if (why) { process.stderr.write(`codex --tg: ${why}\n`); process.exit(3); }
    process.exit(0);
  } catch (error) {
    process.stderr.write(`codex --tg: ${error.message}\n`);
    process.exit(3);
  }
}

const norm = p => path.resolve(String(p || "")).toLowerCase();

function codexCommand() {
  const appdata = process.env.APPDATA || "";
  const js = path.join(appdata, "npm", "node_modules", "@openai", "codex", "bin", "codex.js");
  if (fs.existsSync(js)) return [process.execPath, [js]];
  const exe = path.join(path.dirname(SESSIONS_DIR), "packages", "app-server-daemon", "current", "bin", "codex.exe");
  if (fs.existsSync(exe)) return [exe, []];
  return ["codex", []];
}

function dayDirs() {
  const dirs = [];
  for (const offset of [0, -1]) {
    const d = new Date(Date.now() + offset * 86400000);
    const ymd = [String(d.getFullYear()), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")];
    dirs.push(path.join(SESSIONS_DIR, ...ymd));
  }
  return dirs;
}

// The session_meta line carries the whole base instructions (over 64 KB), so read until the first newline.
function firstLine(file, max = 8 * 1024 * 1024) {
  const fd = fs.openSync(file, "r");
  try {
    const parts = [];
    const buf = Buffer.alloc(256 * 1024);
    let pos = 0;
    while (pos < max) {
      const n = fs.readSync(fd, buf, 0, buf.length, pos);
      if (n === 0) return null;
      const end = buf.subarray(0, n).indexOf(10);
      if (end !== -1) {
        parts.push(Buffer.from(buf.subarray(0, end)));
        return Buffer.concat(parts).toString("utf8");
      }
      parts.push(Buffer.from(buf.subarray(0, n)));
      pos += n;
    }
    return null;
  } finally {
    fs.closeSync(fd);
  }
}

class Relay {
  constructor({ cwd, since, parent }) {
    this.settings = loadSettings();
    this.tg = new TelegramClient(this.settings.token);
    this.cwd = cwd;
    this.since = since;
    this.parent = parent;
    this.token = crypto.randomBytes(24).toString("hex");
    this.port = 0;
    this.thread = null;
    this.file = null;
    this.pos = 0;
    this.partial = "";
    this.turn = null;
    this.buffered = [];
    this.waitNoticeSent = false;
    this.asks = [];
    this.stopping = false;
    this.poller = null;
    this.typingTimer = null;
    this.offset = this.readOffset();
  }

  readOffset() {
    try { return JSON.parse(fs.readFileSync(OFFSET_FILE, "utf8")).offset || 0; } catch { return 0; }
  }

  writeOffset() {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.writeFileSync(OFFSET_FILE, JSON.stringify({ offset: this.offset }));
  }

  writeRecord() {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.writeFileSync(RELAY_FILE, JSON.stringify({
      pid: process.pid, cwd: this.cwd, port: this.port, token: this.token, thread: this.thread, started: this.since
    }, null, 2));
  }

  say(text, options) {
    return this.tg.send(this.settings.chatId, text, options).catch(error => log("send failed", error));
  }

  // ---------------------------------------------------------------- lifecycle

  async start() {
    const why = refuseReason();
    if (why) throw new Error(why);
    this.server = http.createServer((req, res) => this.handle(req, res));
    await new Promise((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(0, "127.0.0.1", resolve);
    });
    this.port = this.server.address().port;
    this.writeRecord();
    log(`relay ${process.pid} for ${this.cwd}, bridge 127.0.0.1:${this.port}`);
    this.timers = [
      setInterval(() => this.findThread(), 1000),
      setInterval(() => this.tail(), 500),
      setInterval(() => { if (this.parent && !processName(this.parent)) this.stop("terminal closed"); }, 2000)
    ];
    this.poll();
  }

  async stop(why) {
    if (this.stopping) return;
    this.stopping = true;
    log(`stopping: ${why}`);
    for (const t of this.timers || []) clearInterval(t);
    this.setTyping(false);
    this.poller?.abort();
    for (const ask of this.asks) ask.reject(new Error("The Codex Telegram session ended"));
    await this.say(`Codex 세션 종료 · ${path.basename(this.cwd)}`, { silent: true });
    try {
      const rec = JSON.parse(fs.readFileSync(RELAY_FILE, "utf8"));
      if (rec.pid === process.pid) fs.unlinkSync(RELAY_FILE);
    } catch { /* already gone */ }
    this.server?.close();
    setTimeout(() => process.exit(0), 300);
  }

  // ---------------------------------------------------------------- the TUI's thread

  findThread() {
    if (this.thread || this.stopping) return;
    let best = null;
    for (const dir of dayDirs()) {
      let names = [];
      try { names = fs.readdirSync(dir); } catch { continue; }
      for (const name of names) {
        if (!name.startsWith("rollout-") || !name.endsWith(".jsonl")) continue;
        const file = path.join(dir, name);
        let st;
        try { st = fs.statSync(file); } catch { continue; }
        if (st.mtimeMs < this.since - 2000) continue;
        let meta;
        try { meta = JSON.parse(firstLine(file) || "{}").payload || {}; } catch { continue; }
        if (meta.originator !== "codex-tui" || norm(meta.cwd) !== norm(this.cwd)) continue;
        if (!best || st.birthtimeMs < best.birth) best = { file, id: meta.id || meta.session_id, birth: st.birthtimeMs, size: st.size };
      }
    }
    if (!best) return;
    this.thread = best.id;
    this.file = best.file;
    // A new session is read from its start; a resumed one (file older than this run) from its current end.
    this.pos = best.birth >= this.since - 2000 ? 0 : best.size;
    this.writeRecord();
    log(`thread ${this.thread} (${this.file})`);
    this.say(`Codex 연결됨 · ${path.basename(this.cwd)}\n${this.cwd}`);
    const waiting = this.buffered.splice(0);
    for (const text of waiting) this.queue(text);
  }

  // ---------------------------------------------------------------- phone -> session

  queue(text) {
    const [cmd, pre] = codexCommand();
    const message = `${TG_TAG} ${text}\n\n${TG_NOTE}`;
    const child = spawn(cmd, [...pre, "queue", "--thread", this.thread, "--message", message], { windowsHide: true });
    let err = "";
    child.stderr.on("data", d => { err += d; });
    child.on("error", error => { log("codex queue failed to start", error); this.say(`전달 실패: ${error.message}`); });
    child.on("close", code => {
      if (code !== 0) {
        log(`codex queue exited ${code}: ${err.trim()}`);
        this.say(`Codex에 전달하지 못했습니다 (codex queue exit ${code}).\n${err.trim().slice(0, 500)}`);
      }
    });
  }

  async poll() {
    while (!this.stopping) {
      this.poller = new AbortController();
      try {
        const updates = await this.tg.getUpdates(this.offset, 25, this.poller.signal);
        for (const update of updates) {
          this.offset = update.update_id + 1;
          this.writeOffset();
          await this.onMessage(update.message).catch(error => log("message failed", error));
        }
      } catch (error) {
        if (this.stopping || error.name === "AbortError") break;
        if (error.code === 409) {
          log("another server polls this bot", error);
          await this.say("다른 Telegram 서버가 이 봇을 쓰고 있어 Codex 연결을 끝냅니다 (한 봇에 서버 하나).");
          await this.stop("409 conflict");
          break;
        }
        log("polling failed; retrying in 3 s", error);
        await new Promise(r => setTimeout(r, 3000));
      }
    }
  }

  async onMessage(message) {
    if (!message) return;
    if (String(message.chat?.id) !== this.settings.chatId || String(message.from?.id) !== this.settings.userId) return;
    // Messages sent before this relay started (the bot was idle) are dropped, not replayed into the session.
    if (message.date * 1000 < this.since - 5000) return;
    const text = (message.text ?? message.caption ?? "").trim();
    this.tg.react(this.settings.chatId, message.message_id).catch(() => {});
    if (!text) {
      await this.say("지금은 텍스트만 Codex에 전달합니다.");
      return;
    }
    if (this.asks.length) {
      const replyTo = message.reply_to_message?.message_id;
      const i = Math.max(0, this.asks.findIndex(a => a.messageId === replyTo));
      const [ask] = this.asks.splice(i, 1);
      ask.resolve(text);
      return;
    }
    if (text === "/status") {
      await this.say(`Codex · ${this.cwd}\nthread: ${this.thread || "(세션 시작 대기 중)"}\nturn: ${this.turn ? "작업 중" : "대기"}`);
      return;
    }
    if (!this.thread) {
      this.buffered.push(text);
      if (!this.waitNoticeSent) {
        this.waitNoticeSent = true;
        await this.say("Codex 세션이 아직 시작 전입니다. 시작되면 바로 전달합니다.");
      }
      return;
    }
    this.queue(text);
  }

  // ---------------------------------------------------------------- session -> phone

  setTyping(on) {
    clearInterval(this.typingTimer);
    this.typingTimer = null;
    if (!on) return;
    const tick = () => this.tg.typing(this.settings.chatId).catch(() => {});
    tick();
    this.typingTimer = setInterval(tick, 4500);
  }

  tail() {
    if (!this.file || this.stopping) return;
    let st;
    try { st = fs.statSync(this.file); } catch { return; }
    if (st.size <= this.pos) return;
    const fd = fs.openSync(this.file, "r");
    let chunk;
    try {
      const buf = Buffer.alloc(st.size - this.pos);
      fs.readSync(fd, buf, 0, buf.length, this.pos);
      chunk = buf.toString("utf8");
      this.pos = st.size;
    } finally {
      fs.closeSync(fd);
    }
    const lines = (this.partial + chunk).split("\n");
    this.partial = lines.pop();
    for (const line of lines) {
      if (!line.trim()) continue;
      try { this.onRollout(JSON.parse(line)); } catch (error) { log("bad rollout line", error); }
    }
  }

  onRollout(entry) {
    const p = entry.payload || {};
    const kind = p.type || "";
    if (entry.type === "event_msg" && kind === "task_started") {
      this.turn = { tg: false, notified: false, last: "" };
      return;
    }
    if (!this.turn) return;
    if (entry.type === "response_item" && kind === "message") {
      const text = (p.content || []).map(c => c.text || "").join("");
      if (p.role === "user" && text.startsWith(TG_TAG)) {
        this.turn.tg = true;
        this.setTyping(true);
      } else if (p.role === "assistant" && text) {
        this.turn.last = text;
      }
      return;
    }
    if (entry.type === "event_msg" && (kind === "task_complete" || kind === "turn_aborted")) {
      const turn = this.turn;
      this.turn = null;
      this.setTyping(false);
      if (!turn.tg || turn.notified) return;
      if (kind === "turn_aborted") this.say("Codex 작업이 중단됐습니다.");
      else this.say(p.last_agent_message || turn.last || "(답 없음)");
      return;
    }
    // A tool call of the turn: telegram_notify / telegram_ask means Codex answered on Telegram itself.
    if (kind !== "additional_tools" && kind !== "turn_context" && /call|mcp/i.test(kind)) {
      const s = JSON.stringify(p);
      if (s.includes("telegram_notify") || s.includes("telegram_ask")) this.turn.notified = true;
    }
  }

  // ---------------------------------------------------------------- bridge for the MCP server

  async handle(req, res) {
    const reply = (status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
    try {
      if (req.headers.authorization !== `Bearer ${this.token}`) return reply(401, { error: "unauthorized" });
      let raw = "";
      for await (const c of req) { raw += c; if (raw.length > 64 * 1024) throw new Error("request too large"); }
      const body = JSON.parse(raw || "{}");
      if (req.method === "POST" && req.url === "/shutdown") {
        reply(200, { ok: true });
        this.stop("codex exited");
        return;
      }
      if (req.method === "POST" && req.url === "/notify") {
        if (this.turn) this.turn.notified = true;
        await this.tg.send(this.settings.chatId, String(body.message || ""), { silent: Boolean(body.silent) });
        return reply(200, { ok: true });
      }
      if (req.method === "POST" && req.url === "/ask") {
        if (this.turn) this.turn.notified = true;
        const seconds = Math.max(10, Math.min(Number(body.timeoutSeconds) || 600, 3600));
        const sent = await this.tg.send(this.settings.chatId, `Codex 질문:\n\n${body.question}`, { forceReply: true });
        const answer = await new Promise((resolve, reject) => {
          const ask = { messageId: sent?.message_id, resolve, reject };
          const timer = setTimeout(() => {
            this.asks = this.asks.filter(a => a !== ask);
            reject(new Error(`no Telegram reply within ${seconds} s`));
          }, seconds * 1000);
          ask.resolve = v => { clearTimeout(timer); resolve(v); };
          ask.reject = e => { clearTimeout(timer); reject(e); };
          this.asks.push(ask);
        });
        return reply(200, { ok: true, answer });
      }
      reply(404, { error: "not found" });
    } catch (error) {
      log("bridge request failed", error);
      if (!res.headersSent) reply(400, { error: error.message });
    }
  }
}

const cwd = arg("--cwd");
const since = Number(arg("--since"));
if (!cwd || !Number.isFinite(since)) {
  process.stderr.write("usage: relay.js --preflight | --cwd <dir> --since <epoch ms> [--parent <pid>]\n");
  process.exit(2);
}
const relay = new Relay({ cwd: path.resolve(cwd), since, parent: Number(arg("--parent")) || 0 });
process.on("uncaughtException", error => log("uncaught exception", error));
process.on("unhandledRejection", error => log("unhandled rejection", error));
process.on("SIGINT", () => relay.stop("SIGINT"));
process.on("SIGTERM", () => relay.stop("SIGTERM"));
relay.start().catch(async error => {
  log("relay could not start", error);
  process.exit(3);
});
