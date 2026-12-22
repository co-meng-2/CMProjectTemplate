// PreToolUse hook (Claude: the `projects` plugin; Codex: ~/.codex/hooks.json, with `--codex`): denies the few calls an AGENTS.md rule forbids with
// no exception, with a one-line reason that names the rule and what to do instead. Rules with exceptions (force, push, merge) are not
// here. Silent (allows) outside C:\CM\Projects, for any other tool, and on any error or input it cannot read.
// A command is split by a small shell tokenizer (Bash and PowerShell), so only a command that would run is matched, never text that
// mentions one (a commit message, a heredoc body, an echo, a grep pattern, a prompt passed to an agent).
// Tests: block.test.mjs beside this file (`node harness/plugin/scripts/block.test.mjs`).
import { basename } from "node:path";
import { projectsSession } from "./guard.mjs";

const RULES = {
  stash:
    'Blocked (AGENTS.md "Branches and merging": parallel agents never use git stash; every worktree shares one stash). ' +
    "Set work aside with a temporary WIP commit; `git stash list` and `git stash show` are allowed.",
  codexExec:
    'Blocked (AGENTS.md "Model usage": a Codex worker is interactive, never `codex exec`). ' +
    "Start it as `hc run --bg ... -- codex --no-daemon -m <model> ...` in its own hc terminal.",
  hcServer:
    "Blocked (global rules: a Claude or Codex session never starts, stops or restarts the herdr core; it would inherit this shell's " +
    "CLAUDE_* variables). Ask the user to do it in a plain shell; `hc server status` is allowed.",
  worktree:
    'Blocked (AGENTS.md "Where worktrees live": never Claude\'s built-in worktrees, they land in <repo>/.claude/worktrees). ' +
    "Use `git worktree add C:/CM/Projects/.worktrees/<project>/<name> -b <branch>` (or the project's worktree tool).",
  model:
    'Blocked (AGENTS.md "Model usage": a worker\'s model is always named at launch). ' +
    "Add `--model <model>` (Claude) or `-m <model>` (Codex) to the agent's command line after `--`.",
  rm:
    'Blocked (AGENTS.md "Shell scripts": never rm on an unquoted or unguarded variable path; an empty one deletes the wrong ' +
    "folder, and the form raises a permission prompt). " +
    'Write the target as `"${VAR:?}"/...` (quoted; `:?` stops the command when VAR is empty or unset).',
};

// ------------------------------------------------------------------ tokenizer

/**
 * Splits a command line into the simple commands it would run: an array of commands, each an array of words
 * `{ v: unquoted text, uvar: true when the word holds an unquoted $variable, bare: the end offsets in v of every Bash variable
 * with no ? guard ($X, ${X}; not ${X:?}), quoted or not }`. Commands inside `$(...)`, backticks and
 * `<(...)` are returned as commands of their own. Heredoc and here-string bodies, comments and redirection targets are dropped.
 * `ps` selects PowerShell quoting (backtick escape, '' and "" in strings, {} and () as code blocks).
 */
export function tokenize(src, ps = false) {
  const cmds = [];
  parseSeq(String(src), 0, cmds, null, ps);
  return cmds;
}

// A variable name after `$` in Bash: ${...}, a name, or a special parameter.
const VAR_RE = /^(?:\{[^}]*\}|[A-Za-z_][A-Za-z0-9_]*|[0-9@*#?$!-])/;

function parseSeq(s, i, cmds, closer, ps) {
  let m;
  let words = [];
  let cur = null;
  let dropNext = false; // the next word is a redirection target
  let heredocs = [];
  let depth = 0;
  const start = () => (cur ??= { v: "", uvar: false, bare: [] });
  const endWord = () => {
    if (!cur) return;
    if (dropNext) dropNext = false;
    else words.push(cur);
    cur = null;
  };
  const endCmd = () => {
    endWord();
    dropNext = false;
    if (words.length) cmds.push(words);
    words = [];
  };
  while (i < s.length) {
    const c = s[i];
    if (closer === "`" && c === "`") {
      endCmd();
      return i + 1;
    }
    if (c === "\n") {
      endCmd();
      i++;
      for (const h of heredocs) i = skipHeredoc(s, i, h);
      heredocs = [];
      continue;
    }
    if (c === " " || c === "\t" || c === "\r") {
      endWord();
      i++;
      continue;
    }
    if (c === ";" || c === "|") {
      endCmd();
      i++;
      continue;
    }
    if (c === "&") {
      // PowerShell `& cmd` is the call operator: it ends nothing.
      if (ps && s[i + 1] !== "&" && !cur && !words.length) {
        i++;
        continue;
      }
      endCmd();
      i++;
      continue;
    }
    if (c === "(" || (ps && c === "{")) {
      endCmd();
      depth++;
      i++;
      continue;
    }
    if (c === ")" || (ps && c === "}")) {
      endCmd();
      i++;
      if (closer === ")" && depth === 0) return i;
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (c === "#" && !cur) {
      while (i < s.length && s[i] !== "\n") i++;
      continue;
    }
    if (ps && c === "<" && s[i + 1] === "#") {
      const e = s.indexOf("#>", i + 2);
      i = e < 0 ? s.length : e + 2;
      continue;
    }
    if (c === "<" || c === ">") {
      if (cur && /^\d*$/.test(cur.v) && !cur.uvar) cur = null; // the fd number of 2>&1
      else endWord();
      if (!ps && c === "<" && s[i + 1] === "(") {
        i = parseSeq(s, i + 2, cmds, ")", ps);
        continue;
      }
      if (!ps && s.startsWith("<<", i) && s[i + 2] !== "<") {
        i += 2;
        const strip = s[i] === "-";
        if (strip) i++;
        while (s[i] === " " || s[i] === "\t") i++;
        let delim = "";
        while (i < s.length && !/[\s;&|<>()]/.test(s[i])) {
          if (s[i] === "'" || s[i] === '"') {
            const q = s[i];
            const e = s.indexOf(q, i + 1);
            const stop = e < 0 ? s.length : e;
            delim += s.slice(i + 1, stop);
            i = stop + 1;
          } else if (s[i] === "\\") {
            delim += s[i + 1] ?? "";
            i += 2;
          } else delim += s[i++];
        }
        if (delim) heredocs.push({ delim, strip });
        continue;
      }
      while (s[i] === "<" || s[i] === ">") i++;
      if (s[i] === "|") i++; // >|
      if (s[i] === "&" && /[\d-]/.test(s[i + 1] ?? "")) {
        i++; // >&2, <&-: a descriptor, no target word
        while (/[\d-]/.test(s[i] ?? "")) i++;
        continue;
      }
      if (s[i] === "&") i++; // >&file
      dropNext = true;
      continue;
    }
    if (ps && c === "@" && (s[i + 1] === "'" || s[i + 1] === '"') && /\r?\n/.test(s.slice(i + 2, i + 4))) {
      // Here-string: text, never code.
      const q = s[i + 1];
      const re = new RegExp(`\\n${q}@`, "g");
      re.lastIndex = i + 2;
      const m = re.exec(s);
      start();
      i = m ? m.index + 3 : s.length;
      continue;
    }
    if (c === "'") {
      start();
      i++;
      while (i < s.length) {
        if (s[i] === "'") {
          if (ps && s[i + 1] === "'") {
            cur.v += "'";
            i += 2;
            continue;
          }
          break;
        }
        cur.v += s[i++];
      }
      i++;
      continue;
    }
    if (c === '"') {
      start();
      i++;
      while (i < s.length) {
        const d = s[i];
        if (d === '"') {
          if (ps && s[i + 1] === '"') {
            cur.v += '"';
            i += 2;
            continue;
          }
          break;
        }
        if (!ps && d === "\\" && /["\\$`\n]/.test(s[i + 1] ?? "")) {
          cur.v += s[i + 1];
          i += 2;
        } else if (ps && d === "`") {
          cur.v += s[i + 1] ?? "";
          i += 2;
        } else if (d === "$" && s[i + 1] === "(" && s[i + 2] !== "(") {
          i = parseSeq(s, i + 2, cmds, ")", ps);
          cur.v += "\u0000";
        } else if (!ps && d === "`") {
          i = parseSeq(s, i + 1, cmds, "`", ps);
          cur.v += "\u0000";
        } else if (!ps && d === "$" && (m = VAR_RE.exec(s.slice(i + 1)))) {
          cur.v += "$" + m[0];
          if (!/\?/.test(m[0])) cur.bare.push(cur.v.length);
          i += 1 + m[0].length;
        } else cur.v += s[i++];
      }
      i++;
      continue;
    }
    if (ps && c === "`") {
      start();
      if (s[i + 1] === "\n" || (s[i + 1] === "\r" && s[i + 2] === "\n")) {
        endWord();
        i += s[i + 1] === "\r" ? 3 : 2;
        continue;
      }
      cur.v += s[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (!ps && c === "\\") {
      if (s[i + 1] === "\n") {
        i += 2;
        continue;
      }
      start();
      cur.v += s[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (!ps && c === "`") {
      start();
      i = parseSeq(s, i + 1, cmds, "`", ps);
      cur.v += "\u0000";
      continue;
    }
    if (c === "$") {
      start();
      const n = s[i + 1];
      if (n === "(" && s[i + 2] === "(") {
        // $(( arithmetic )): no command
        const e = s.indexOf("))", i + 3);
        cur.v += "0";
        i = e < 0 ? s.length : e + 2;
        continue;
      }
      if (n === "(") {
        i = parseSeq(s, i + 2, cmds, ")", ps);
        cur.v += "\u0000";
        continue;
      }
      if (n === "{") {
        const e = s.indexOf("}", i + 2);
        const stop = e < 0 ? s.length : e + 1;
        cur.v += s.slice(i, stop);
        cur.uvar ||= !ps;
        if (!ps && !/\?/.test(s.slice(i, stop))) cur.bare.push(cur.v.length);
        i = stop;
        continue;
      }
      if (ps) {
        cur.v += c;
        i++;
        continue;
      }
      if (n === "'") {
        i += 2;
        while (i < s.length && s[i] !== "'") {
          if (s[i] === "\\") {
            cur.v += s[i + 1] ?? "";
            i += 2;
          } else cur.v += s[i++];
        }
        i++;
        continue;
      }
      const m = /^(?:[A-Za-z_][A-Za-z0-9_]*|[0-9@*#?$!-])/.exec(s.slice(i + 1));
      if (m) {
        cur.v += "$" + m[0];
        cur.uvar = true;
        cur.bare.push(cur.v.length);
        i += 1 + m[0].length;
        continue;
      }
      cur.v += c;
      i++;
      continue;
    }
    start();
    cur.v += c;
    i++;
  }
  endCmd();
  return i;
}

function skipHeredoc(s, i, { delim, strip }) {
  while (i < s.length) {
    let e = s.indexOf("\n", i);
    if (e < 0) e = s.length;
    let line = s.slice(i, e).replace(/\r$/, "");
    if (strip) line = line.replace(/^\t+/, "");
    i = e + 1;
    if (line === delim) return i;
  }
  return s.length;
}

// ------------------------------------------------------------------ rules

const KEYWORDS = new Set(["if", "then", "else", "elif", "fi", "do", "done", "while", "until", "!", "{", "}", "time", "in", "case", "esac"]);
const WRAPPERS = new Set(["command", "exec", "nohup", "builtin", "sudo", "nice", "time", "env"]);
const AGENTS = new Set(["claude", "codex", "claude-fresh", "claude-tg"]);

/** Lower-case program name without folder and Windows extension: `C:\Git\bin\git.exe` -> `git`. */
function prog(word) {
  return word.replace(/\\/g, "/").split("/").pop().toLowerCase().replace(/\.(exe|cmd|bat|ps1|com)$/, "");
}

/** The words of a command without leading keywords, assignments and wrappers (`env A=1`, `command`, `sudo`). */
function strip(words) {
  let w = words;
  for (;;) {
    if (!w.length) return w;
    const v = w[0].v;
    if (w.length > 1 && v.startsWith("$") && /^[-+*/]?=$/.test(w[1].v)) {
      w = w.slice(2); // PowerShell `$x = git ...`
      continue;
    }
    if (KEYWORDS.has(v) || /^[A-Za-z_][A-Za-z0-9_]*\+?=/.test(v)) {
      w = w.slice(1);
      continue;
    }
    if (WRAPPERS.has(prog(v))) {
      w = w.slice(1);
      while (w.length && w[0].v.startsWith("-")) w = w.slice(1); // env -i, nice -n is rare enough
      continue;
    }
    return w;
  }
}

/** The positional words after `start`, skipping options; `valued` names the options that take the next word. */
function positionals(args, valued) {
  const out = [];
  for (let k = 0; k < args.length; k++) {
    const a = args[k];
    if (a === "--") return out.concat(args.slice(k + 1));
    if (a.startsWith("-") && a.length > 1) {
      if (valued.has(a)) k++;
      continue;
    }
    out.push(a);
  }
  return out;
}

const GIT_VALUED = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--super-prefix", "--config-env", "--list-cmds"]);
const CODEX_VALUED = new Set([
  "-c", "--config", "--enable", "--disable", "--remote", "--remote-auth-token-env", "--env", "-i", "--image", "-m", "--model",
  "--local-provider", "-p", "--profile", "-s", "--sandbox", "-C", "--cd", "--add-dir", "-a", "--ask-for-approval",
]);
const HC_RUN_VALUED = new Set(["--name", "--cwd", "--on", "--label", "--parent", "--timeout"]);

/** The reason a command (words) is denied, or null. `ps`: PowerShell dialect (rule 6 is Bash only). */
function checkCommand(raw, ps, depth) {
  const cmd = strip(raw);
  if (!cmd.length) return null;
  const name = prog(cmd[0].v);
  const args = cmd.slice(1).map((w) => w.v);

  if (name === "git") {
    let k = 0;
    while (k < args.length && args[k].startsWith("-")) k += GIT_VALUED.has(args[k]) ? 2 : 1;
    if (args[k] === "stash") {
      const sub = args[k + 1];
      if (sub === "list" || sub === "show" || sub === "-h" || sub === "--help" || sub === "create") return null;
      return RULES.stash;
    }
    return null;
  }

  if (name === "codex") {
    const first = positionals(args, CODEX_VALUED)[0];
    return first === "exec" || first === "e" ? RULES.codexExec : null;
  }

  if (name === "claude" || name === "claude-fresh" || name === "claude-tg") {
    for (const a of args) {
      if (a === "--") break;
      if (a === "-w" || a === "--worktree" || a.startsWith("--worktree=")) return RULES.worktree;
    }
    return null;
  }

  if (name === "hc") {
    const pos = positionals(args, new Set());
    if (pos[0] === "server" && ["start", "stop", "restart"].includes(pos[1])) return RULES.hcServer;
    if (args[0] !== "run") return null;
    // hc run [OPTIONS] [--] PROGRAM ARGS...: the program is everything from the first positional (or after --).
    const rest = cmd.slice(2);
    let k = 0;
    while (k < rest.length) {
      const a = rest[k].v;
      if (a === "--") {
        k++;
        break;
      }
      if (!a.startsWith("-")) break;
      k += HC_RUN_VALUED.has(a) ? 2 : 1;
    }
    const argv = rest.slice(k);
    if (!argv.length) return null;
    if (AGENTS.has(prog(argv[0].v))) {
      const av = argv.slice(1).map((w) => w.v);
      const named = av.some(
        (a, j) =>
          a === "--model" || a === "-m" || a.startsWith("--model=") || a.startsWith("-m=") ||
          ((a === "-c" || a === "--config") && /^model=/.test(av[j + 1] ?? "")),
      );
      if (!named) return RULES.model;
    }
    return checkCommand(argv, ps, depth + 1);
  }

  if (!ps && (name === "rm" || name === "rmdir")) {
    let opts = true;
    for (const w of cmd.slice(1)) {
      if (opts && w.v === "--") {
        opts = false;
        continue;
      }
      if (opts && w.v.startsWith("-") && !w.uvar) continue;
      // Unquoted, or quoted but unguarded and used as a folder ("$S"/x, "$S/x"): an empty S makes it /x.
      if (w.uvar || w.bare.some((end) => w.v[end] === "/")) return RULES.rm;
    }
    return null;
  }

  // Shells and eval run their string argument: check it as a command line of its own.
  if (depth < 4) {
    let inner = null;
    let innerPs = ps;
    if (["bash", "sh", "zsh", "dash"].includes(name)) {
      const k = args.findIndex((a) => /^-[a-z]*c[a-z]*$/.test(a));
      if (k >= 0 && k + 1 < args.length) [inner, innerPs] = [args[k + 1], false];
    } else if (name === "pwsh" || name === "powershell") {
      const k = args.findIndex((a) => /^-(c|command|com|comm|comma|comman)$/i.test(a));
      if (k >= 0) [inner, innerPs] = [args.slice(k + 1).join(" "), true];
    } else if (name === "cmd") {
      const k = args.findIndex((a) => /^\/[ck]$/i.test(a));
      if (k >= 0) [inner, innerPs] = [args.slice(k + 1).join(" "), false];
    } else if (name === "eval" && !ps) {
      [inner, innerPs] = [args.join(" "), false];
    } else if (ps && (name === "invoke-expression" || name === "iex")) {
      [inner, innerPs] = [args.join(" "), true];
    }
    if (inner != null) return checkLine(inner, innerPs, depth + 1);
  }
  return null;
}

function checkLine(line, ps, depth = 0) {
  for (const words of tokenize(line, ps)) {
    const r = checkCommand(words, ps, depth);
    if (r) return r;
  }
  return null;
}

/**
 * The deny reason for one tool call, or null to allow. `tool` is the hook's tool_name, `input` its tool_input.
 * Claude's Bash is read as Bash, PowerShell as PowerShell. Codex calls its shell tool "Bash" too, but on Windows the command is
 * PowerShell (seen 2026-12-22, codex-cli 0.177.4: `Write-Output "$($PSVersionTable.PSVersion)"` ran as pwsh 7.6): `bashShell`
 * "powershell" reads it so.
 */
export function decide(tool, input, { bashShell = "bash" } = {}) {
  try {
    input = input || {};
    if (tool === "EnterWorktree") return RULES.worktree;
    if (tool === "Agent" || tool === "Task") return input.isolation === "worktree" ? RULES.worktree : null;
    let command = input.command;
    if (Array.isArray(command)) {
      // Codex may pass argv; a shell wrapper's last word is its script.
      const sh = command.findIndex((a) => /^(-c|-lc|-command|\/c)$/i.test(String(a)));
      command = sh >= 0 ? String(command.at(-1)) : command.map((a) => JSON.stringify(String(a))).join(" ");
    }
    if (typeof command !== "string" || !command) return null;
    if (tool === "PowerShell") return checkLine(command, true);
    if (tool === "Bash") return checkLine(command, bashShell === "powershell");
    return null;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ hook entry

// Runs as the hook unless imported (block.test.mjs). argv[1] is compared by file name only: the plugin path goes through the
// ~/.claude/skills/projects junction, so it differs from this module's resolved URL.
// `--codex` (global/codex/hooks.json.in): the Bash tool's command is PowerShell on Windows.
if (basename(process.argv[1] || "") === "block.mjs") {
  const { input } = projectsSession();
  const codexPs = process.argv.includes("--codex") && process.platform === "win32";
  const reason = decide(input.tool_name, input.tool_input, { bashShell: codexPs ? "powershell" : "bash" });
  if (reason) {
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
      }),
    );
  }
  process.exit(0);
}
