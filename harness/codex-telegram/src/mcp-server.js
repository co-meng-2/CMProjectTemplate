#!/usr/bin/env node
// MCP server `telegram` for Codex (registered in ~/.codex/config.toml by tools/setup.py): telegram_notify, telegram_ask.
// While a `codex --tg` relay runs, both go through it (relay.json: port and per-run token), so it knows the turn
// answered on Telegram and routes the reply of an ask back here. Without a relay, telegram_notify sends straight to the
// bot and telegram_ask fails: only a `codex --tg` session can receive a reply.
import * as z from "zod/v4";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { TelegramClient, loadSettings, runningRelay } from "./common.js";

async function bridge(route, body, timeoutMs) {
  const relay = runningRelay();
  if (!relay) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`http://127.0.0.1:${relay.port}${route}`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${relay.token}` },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `relay returned HTTP ${response.status}`);
    return result;
  } finally {
    clearTimeout(timer);
  }
}

const server = new McpServer({ name: "telegram", version: "3.0.0" }, {
  instructions:
    "A user message that starts with [Telegram] came from the user's phone: they cannot see the terminal, so answer it " +
    "with telegram_notify (one message with the result, in the user's language), and use telegram_ask when you need " +
    "their decision. Do not use these tools for messages typed in the terminal unless the user asks for a Telegram " +
    "message. Never put secrets in a message."
});

server.registerTool("telegram_notify", {
  title: "Send a Telegram message to the user",
  description: "Send a message to the user's phone. Use it to answer a [Telegram] message, or when the user asked to be told on Telegram.",
  inputSchema: {
    message: z.string().min(1).max(20000).describe("The message text"),
    silent: z.boolean().default(false).describe("Send without a notification sound")
  }
}, async ({ message, silent }) => {
  const viaRelay = await bridge("/notify", { message, silent }, 15000).catch(() => null);
  if (!viaRelay) {
    const s = loadSettings();
    await new TelegramClient(s.token).send(s.chatId, message, { silent });
  }
  return { content: [{ type: "text", text: "Sent on Telegram." }] };
});

server.registerTool("telegram_ask", {
  title: "Ask the user on Telegram and wait for the answer",
  description: "Ask the user a question on their phone and return their reply. Works only in a session started with `codex --tg`.",
  inputSchema: {
    question: z.string().min(1).max(20000).describe("The question that blocks progress"),
    timeout_seconds: z.number().int().min(10).max(3600).default(600).describe("How long to wait for the reply")
  }
}, async ({ question, timeout_seconds }) => {
  const result = await bridge("/ask", { question, timeoutSeconds: timeout_seconds }, (timeout_seconds + 5) * 1000);
  if (!result) throw new Error("No Codex Telegram relay runs: telegram_ask works only in a session started with `codex --tg`.");
  return { content: [{ type: "text", text: result.answer }] };
});

await server.connect(new StdioServerTransport());
