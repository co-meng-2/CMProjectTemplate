// Allow/deny table of block.mjs: `node harness/plugin/scripts/block.test.mjs` prints the counts and exits 1 on any failure.
// Each row: [tool, command or tool_input, expected rule key or null (allow)]. Then the hook itself is run once as a process
// (stdin JSON in, deny JSON out; silent outside C:\CM\Projects) and its added time per call is measured (median of 20).
import { execFileSync, spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { decide } from "./block.mjs";

const B = "Bash";
const P = "PowerShell";
const C = "Codex"; // Codex's "Bash" tool on Windows
const stash = "stash", codexExec = "codexExec", hcServer = "hcServer", worktree = "worktree", model = "model", rm = "rm";

const CASES = [
  // 1. git stash: every form that changes the stash or the tree; list and show pass.
  [B, "git stash", stash],
  [B, "git stash push -m wip", stash],
  [B, "git stash save wip", stash],
  [B, "git stash pop", stash],
  [B, "git stash apply stash@{0}", stash],
  [B, "git stash drop", stash],
  [B, "git stash clear", stash],
  [B, "git stash branch tmp", stash],
  [B, "git stash store abc123", stash],
  [B, "git stash -u", stash],
  [B, "git -C ../other stash pop", stash],
  [B, "git -c core.autocrlf=false stash", stash],
  [B, "git --no-pager -C x stash drop", stash],
  [B, "/usr/bin/git stash", stash],
  [B, "cd x && git stash", stash],
  [B, "git status; git stash", stash],
  [B, "git status | git stash", stash],
  [B, "git add -A\ngit stash", stash],
  [B, "echo $(git stash)", stash],
  [B, 'echo "$(git stash pop)"', stash],
  [B, "echo `git stash`", stash],
  [B, "GIT_TRACE=1 git stash", stash],
  [B, "env GIT_TRACE=1 git stash", stash],
  [B, "(cd x; git stash)", stash],
  [B, "if true; then git stash; fi", stash],
  [B, "bash -c 'git stash'", stash],
  [B, "git stash 2>&1", stash],
  [P, "git stash", stash],
  [P, "Set-Location x; git stash pop", stash],
  [P, "& git stash", stash],
  [P, "& 'C:\\Program Files\\Git\\bin\\git.exe' stash", stash],
  [P, "git -C ${env:TEMP} stash", stash],
  [P, '$out = git stash', stash],
  [P, "if ($true) { git stash }", stash],
  [P, 'Write-Output "$(git stash)"', stash],
  [P, "git status && git stash", stash],
  [B, "git stash list", null],
  [B, "git stash show -p stash@{0}", null],
  [B, "git -C x stash list", null],
  [P, "git stash list", null],
  [B, "git status", null],
  [B, 'git commit -m "never use git stash here"', null],
  [B, "git commit -F - <<'EOF'\nDo not git stash.\ngit stash pop\nEOF\ngit log -1", null],
  [B, "cat <<EOF > notes.md\ngit stash\nEOF", null],
  [B, 'grep -n "git stash" AGENTS.md', null],
  [B, "grep -rn git\\ stash .", null],
  [B, "echo git stash", null],
  [B, "# git stash\ngit status", null],
  [B, "rg 'codex exec|git stash' docs", null],
  [P, 'Select-String -Pattern "git stash" AGENTS.md', null],
  [P, "Write-Host 'git stash'", null],
  [P, "# git stash\ngit status", null],
  [P, "$t = @'\ngit stash\n'@\n$t | Out-File x.txt", null],

  // 2. codex exec and its alias e.
  [B, "codex exec 'fix it'", codexExec],
  [B, "codex e 'fix it'", codexExec],
  [B, "codex -m gpt-6.2-sol exec 'x'", codexExec],
  [B, "codex --dangerously-bypass-approvals-and-sandbox exec x", codexExec],
  [B, "codex.cmd exec x", codexExec],
  [B, "hc run --bg --name w -- codex exec -m x 'do it'", codexExec],
  [P, "codex exec 'fix'", codexExec],
  [B, "codex --no-daemon -m gpt-6.2-sol 'run codex exec later'", null],
  [B, "codex resume --last", null],
  [B, "codex", null],
  [B, 'hc send t5v "never codex exec"', null],
  [B, "codex --help | grep exec", null],

  // 3. hc server start|stop|restart; status passes.
  [B, "hc server start", hcServer],
  [B, "hc server stop", hcServer],
  [B, "hc server restart", hcServer],
  [B, "hc --json server restart", hcServer],
  [P, "hc server start", hcServer],
  [P, "hc.exe server restart", hcServer],
  [B, "hc server status", null],
  [B, "hc server --help", null],
  [B, 'echo "hc server restart"', null],
  [B, "hc ls", null],

  // 4. Claude's built-in worktrees.
  [B, "claude --worktree", worktree],
  [B, "claude -w feature", worktree],
  [B, "claude --worktree=feat -p hi", worktree],
  [B, "claude-fresh --dangerously-skip-permissions -w", worktree],
  [B, "hc run --bg --name w -- claude --model opus --worktree 'do it'", worktree],
  [P, "claude --yolo -w", worktree],
  ["EnterWorktree", { name: "x" }, worktree],
  ["Agent", { prompt: "do it", isolation: "worktree" }, worktree],
  ["Agent", { prompt: "do it", description: "x", subagent_type: "Explore" }, null],
  ["Agent", { prompt: "use isolation: worktree and claude -w" }, null],
  [B, "claude -p 'never use claude -w or --worktree'", null],
  [B, "git worktree add C:/CM/Projects/.worktrees/projects/x -b x", null],
  [B, "codex --worktree", null],

  // 5. hc run of an agent without --model / -m.
  [B, 'hc run --bg --name w --cwd "C:/x" --label role=worker -- claude --dangerously-skip-permissions "Read b.md and do it."', model],
  [B, "hc run --bg --name w -- codex --no-daemon --dangerously-bypass-approvals-and-sandbox 'Read b.md'", model],
  [B, "hc run --bg --name w -- claude-fresh 'x'", model],
  [B, "hc run --bg codex", model],
  [P, "hc run --bg --name w -- claude 'x'", model],
  [B, 'hc run --bg --name w --cwd "C:/x" --label role=worker -- claude --dangerously-skip-permissions --model claude-sonnet-5-5 --effort high "Read b.md"', null],
  [B, "hc run --bg --name w -- codex --no-daemon -m gpt-6.2-sol -c model_reasoning_effort=high 'Read b.md'", null],
  [B, "hc run --bg --name w -- claude --model=opus 'x'", null],
  [B, "hc run --bg --name w -- codex -c model=gpt-6.2-sol 'x'", null],
  [B, "hc run --bg --name srv -- node server.js --port 51234", null],
  [B, 'hc run reviewer "review src/x.rs"', null],
  [B, 'hc send w "hc run -- claude without a model is blocked"', null],

  // 6. rm with an unquoted variable (Bash only).
  [B, "rm -rf $OUT/x", rm],
  [B, "rm -f ${OUT}/*.png", rm],
  [B, "rm -rf -- $1", rm],
  [B, "cd x && rm $F", rm],
  [B, "rm -rf ${OUT:?}/x", rm],
  [P, "bash -c 'rm -rf $OUT/x'", rm],
  [B, 'rm -rf "${OUT:?}"/x', null],
  [B, 'rm -f "${VAR:?}"/*.png', null],
  [B, 'rm -rf "$OUT/x"', rm],
  [B, 'rm -f "$S"/*.json', rm],
  [B, 'rm -rf "${S}/x"', rm],
  [B, 'S=/tmp/a; rm -f "$S"/x', rm],
  [B, 'S="C:/tmp/a" && rm -f "$S"/*.json', rm],
  [B, 'rm -f "${S:?}"/*.json', null],
  [B, 'rm -rf "${S:?}/x"', null],
  [B, 'rm -rf "$OUT"', null],
  [B, 'rm -f "$(pwd)"/x', null],
  [B, "rm -f 'C:/tmp/a'/*.json", null],
  [B, "rm -rf build/tmp", null],
  [B, "rm -f '$OUT/x'", null],
  [B, 'echo rm -rf $OUT/x', null],
  [P, "rm -Recurse $env:TEMP/x", null],
  [P, "Remove-Item -Recurse $out/x", null],

  // Codex: its shell tool is "Bash", the command PowerShell on Windows (block.mjs --codex).
  [C, "git stash", stash],
  [C, "& git -C x stash pop", stash],
  [C, "codex exec 'x'", codexExec],
  [C, "hc run --bg --name w -- claude 'x'", model],
  [C, 'Write-Output "ps=$($PSVersionTable.PSVersion) text: git stash"', null],
  [C, "git stash list", null],
  [C, "rm -Recurse $env:TEMP/x", null],

  // Other tools, bad input: allow.
  ["Read", { file_path: "C:/x/git stash" }, null],
  [B, "", null],
  [B, "'unterminated git stash", null],
  [B, undefined, null],
  ["Bash", null, null],
];

let pass = 0;
const fails = [];
for (const [tool, arg, want] of CASES) {
  const input = arg !== null && typeof arg === "object" ? arg : arg === undefined ? {} : { command: arg };
  const got = tool === C ? decide("Bash", input, { bashShell: "powershell" }) : decide(tool, input);
  const ok = want === null ? got === null : got !== null && got.startsWith("Blocked") && got === RULE(want);
  if (ok) pass++;
  else fails.push(`${tool} ${JSON.stringify(arg)}: want ${want ?? "allow"}, got ${got ? got.slice(0, 60) : "allow"}`);
}

function RULE(key) {
  // The reasons are block.mjs's own strings; one sample call per key reads them without exporting the table.
  const sample = {
    stash: [B, "git stash"], codexExec: [B, "codex exec"], hcServer: [B, "hc server start"], worktree: ["EnterWorktree", {}],
    model: [B, "hc run -- claude"], rm: [B, "rm $X"],
  }[key];
  return decide(sample[0], typeof sample[1] === "string" ? { command: sample[1] } : sample[1]);
}

// Each rule key has at least one deny and every reason is distinct (a guard that the table bites).
const keys = new Set(CASES.map((c) => c[2]).filter(Boolean));
const reasons = new Set([...keys].map(RULE));
if (keys.size !== 6 || reasons.size !== 6) fails.push(`rule keys ${keys.size}/6, distinct reasons ${reasons.size}/6`);
// A wrong expectation must fail: the table is proven to bite.
if (decide(B, { command: "git stash list" }) !== null || decide(B, { command: "git stash" }) === null) fails.push("self-check");

// The hook as a process: deny JSON inside C:\CM\Projects, silence outside it and for an allowed call.
const script = join(dirname(fileURLToPath(import.meta.url)), "block.mjs");
const run = (payload, args = []) =>
  spawnSync(process.execPath, [script, ...args], { input: JSON.stringify(payload), encoding: "utf8" });
const inside = { cwd: "C:\\CM\\Projects\\x", hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git stash" } };
const procCases = [
  ["deny inside Projects", inside, (o) => JSON.parse(o).hookSpecificOutput.permissionDecision === "deny"],
  ["silent outside Projects", { ...inside, cwd: "C:\\Users\\x" }, (o) => o === ""],
  ["silent for an allowed call", { ...inside, tool_input: { command: "git stash list" } }, (o) => o === ""],
  // --codex reads Bash as PowerShell: the bare `rm $X` rule (Bash only) then lets it pass.
  ["--codex: PowerShell rm passes", { ...inside, tool_input: { command: "rm $X/y" } }, (o) => o === "", ["--codex"]],
  ["no flag: Bash rm denied", { ...inside, tool_input: { command: "rm $X/y" } }, (o) => o.includes('"deny"')],
];
for (const [label, payload, check, args] of procCases) {
  const r = run(payload, args);
  let ok = false;
  try {
    ok = r.status === 0 && check(r.stdout);
  } catch {}
  if (ok) pass++;
  else fails.push(`process: ${label}: exit ${r.status}, stdout ${JSON.stringify(r.stdout)}`);
}

// Added time per call: the hook process on an allowed command, median of 20 (node start included).
const times = [];
for (let k = 0; k < 20; k++) {
  const t = process.hrtime.bigint();
  execFileSync(process.execPath, [script], { input: JSON.stringify({ ...inside, tool_input: { command: "git status && npm test" } }) });
  times.push(Number(process.hrtime.bigint() - t) / 1e6);
}
times.sort((a, b) => a - b);
const median = (times[9] + times[10]) / 2;

const total = CASES.length + procCases.length;
for (const f of fails) console.log("FAIL " + f);
console.log(`block.test: ${pass}/${total} passed, ${fails.length} failed; hook process median ${median.toFixed(1)} ms (20 runs, min ${times[0].toFixed(1)}, max ${times[19].toFixed(1)})`);
process.exit(fails.length ? 1 : 0);
