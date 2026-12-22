# Projects repo

Small git repo for `C:\CM\Projects`, the folder that holds every project (`party-runner`, `full-hand`, ...).
It tracks only the files shared across projects and the user-level Claude Code and Codex setup of every computer; it never
contains a project.

- `AGENTS.md`: the rules every project shares, read by Claude and Codex. `CLAUDE.md` is the single line `@AGENTS.md` (Claude reads
  `AGENTS.md` only through that import); edit only `AGENTS.md`.
- `.cmroot` (empty): the Codex project-root marker. `tools/setup.py` sets `project_root_markers = [".cmroot"]` in `~/.codex/config.toml`,
  so Codex reads this `AGENTS.md` as well as the project's (without it Codex stops at the project's git root).
- `docs/`: rules and procedures that only some work needs, routed from `AGENTS.md` "Before you start" (`rule-files.md`, `documents.md`,
  `model-usage.md`, `merging.md`, `away-mode.md`, `tests-and-measurements.md`, `visual-work.md`, `skill-development.md`, `godot.md`,
  `godot-dotnet-performance.md`, `global-tools.md`), and the repo's `Backlog.md`.
- `ComputerEnvironments.md`: the table of every computer (tool paths, folders, the machine profile), one column per `hostname`, for
  every project; a project keeps only its own rows in its `docs/ComputerEnvironments.md`.
- `DRAFT-DECISIONS.md`: the decisions of the 2026-12-14 rules review; removed when the project-side go-live lands.

## Whitelist rule
`.gitignore` ignores everything at the top level (`/*`) and un-ignores only the files and folders above plus `/.gitignore`, `/README.md`,
`/tools/`, `/global/` and `/harness/`. Every project folder (also a future one) stays ignored; each has its own repo. A new top file or
folder of this repo is added to the whitelist in the same commit.

## Folders
| Folder | Holds |
|---|---|
| `global/` | the source of `~/.claude/`, `~/.codex/` and `~/.local/bin/` files: `AGENTS.md` (the user's global instructions, installed as `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`), `codex/hooks.json.in` (the Codex SessionStart and PreToolUse hooks), `bin/*.cmd.in` (the `claude-tg` and `claude-fresh` launchers; `{CLAUDE_EXE}` is filled in at install), `telegram-on.json`, `notify.ps1` (the Stop hook's notification), `settings.merge.json` (the keys of `~/.claude/settings.json` this repo owns), `powershell/launchers.ps1` (the PowerShell `claude`/`codex` functions with `--tg` and `--yolo`; the profile dot-sources it from the repo) |
| `harness/plugin/` | the Claude Code plugin `projects`: hooks, skills and the herdr role texts every project shares ("The `projects` plugin" below); Codex runs its hook scripts through `~/.codex/hooks.json` |
| `harness/codex-telegram/` | `codex --tg`: `src/relay.js` (one per session, started hidden by the PowerShell `codex` function: finds the TUI's thread in `~/.codex/sessions`, puts phone messages into it with `codex queue`, tails the rollout and sends a Telegram-started turn's answer when Codex did not call `telegram_notify`), `src/mcp-server.js` (the MCP tools `telegram_notify`, `telegram_ask`), `src/common.js`; state in `~/.codex/telegram/` |
| `docs/` | rules and procedures that only some work needs, routed from `AGENTS.md`; `Backlog.md` |
| `tools/` | `setup.py`, the one install script |

No tracked file names a path of one computer: the script finds them at install time.

## New computer
1. Install Git, Python 3.10+, Node, Claude Code, Codex and herdr (`hc`, `herdr-app`).
2. Clone this repo to `C:\CM\Projects` (the projects go beside it, each its own clone).
3. Run the script:
   ```
   python tools/setup.py           # install everything below
   python tools/setup.py --check   # print the state, change nothing (exit 0 = all set, 2 = not)
   ```
4. Once per computer (and again whenever `global/codex/hooks.json.in` changes): run `codex` outside herdr and choose "Trust all and
   continue" on the "Hooks need review" screen (or `/hooks`). Codex skips an untrusted hook without a word; `--check` exits 2 until
   `~/.codex/config.toml` holds the `hooks.state` entries for `~/.codex/hooks.json` (one per hook: `session_start:0:0`,
   `session_start:1:0`, `pre_tool_use:0:0`).
5. The first Claude session in each project shows "Allow external CLAUDE.md file imports?" once (`C:\CM\Projects\CLAUDE.md` imports
   `AGENTS.md` from outside the project folder): choose Yes. The answer is stored per repo in `~/.claude.json`; worktrees reuse it.
6. The first Codex session in each project shows "Trust this folder?" once: choose "Trust and continue" (in a worker terminal:
   `hc keys <worker> enter`). It is stored for the repo root in `~/.codex/config.toml`; worktrees reuse it.

Python stdlib only, Windows. Each step prints `done`, `already` or `skipped: <why>`, so it can be re-run.
Change a global file in the repo, never in `~/.claude/` or `~/.codex/`, then re-run the script.
`python tools/setup.py --home <dir>` runs against a fake home (`<dir>/.claude`, `<dir>/.codex`, `<dir>/.local/bin`) and leaves the
folders and user variables (step 1 below) alone: a test that touches nothing of the real home.

What it installs:
1. Folders: `D:\CM\Captures\` (the user's screenshots, user variable `CM_CAPTURES`) and `D:\CM\<project>\` per project for Claude's
   outputs (user variable `CM_OUTPUTS` = `D:\CM`). A project named `Captures` or `GoogleDrive` is refused. Needs a `D:` drive
   (otherwise this step changes nothing, the others still run, and the script exits 1). It refuses to create anything
   inside a Google Drive sync folder. Whether the Snipping Tool save folder is set is not detectable; set it once per computer.
2. `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md` <- `global/AGENTS.md`.
3. `~/.local/bin/claude-tg.cmd`, `claude-fresh.cmd` from `global/bin/*.cmd.in`, with this computer's `claude.exe`
   (`~/.local/bin/claude.exe`, else the npm install under `%APPDATA%\npm`, else `claude` on PATH). Warns when
   `~/.local/bin` is not on the user PATH.
4. `~/.claude/telegram-on.json`, `~/.claude/notify.ps1`.
5. `~/.claude/settings.json`: sets the Stop hook and switches off the plugins `global/settings.merge.json` lists under `set`
   (`telegram`, `superpowers`, and nine unused ones: six of `claude-code-workflows`, `creative-writing-skills`, `context7`,
   `code-review`, which has a built-in replacement), adds `mcp__recraft` to `permissions.deny` (hides the recraft MCP server; the user's own deny
   entries stay, the server stays in `~/.claude.json`), deletes the `omc` marketplace; every other key stays. Kept on:
   `systems-programming`, `frontend-design`, `prompt-library`, `gitkraken-hooks`.
6. `~/.claude/skills/projects`: a directory junction to `harness/plugin` (a plain folder is replaced only when its
   content equals the repo copy). The old junction `~/.claude/skills/interview-me` (it pointed into this repo) is removed:
   the link only, never its target.
7. Fixed tool paths (check only, never installed): the Godot console exe and Blender under `C:\CM\Tools\`; one that is not
   there prints `<row name>: <path>: missing` and makes `--check` exit 2. Copy the tool there by hand.
8. `~/.codex/hooks.json` <- `global/codex/hooks.json.in` (`{SCRIPTS}` = this repo's `harness/plugin/scripts`): SessionStart runs
   `role.mjs` (every start) and `check_remote.mjs` (`startup`, `resume`), PreToolUse runs `block.mjs --codex`, all from the repo itself, so an edit of a script or a role text is
   live at the next session and keeps the trust (Codex trusts a user hook by its definition only). Not a Codex plugin: a plugin runs from
   a cache copy and any edit in its folder drops the trust.
9. `~/.codex/config.toml`: sets only the top-level keys `model = "gpt-6.2-sol"`, `model_reasoning_effort = "high"` (the Codex
   orchestrator's default; workers name their model at launch) and `project_root_markers = [".cmroot"]`, and moves the `party-runner`
   marketplace source from `C:\CM\Godot\party-runner` to `C:\CM\Projects\party-runner` (only when that folder holds
   `.agents/plugins/marketplace.json`). Every other byte stays.
10. Codex hook trust (check only): see step 4 above.
11. PowerShell profile (`Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`, and PowerShell 7's when present): a marked block
   that dot-sources `global/powershell/launchers.ps1` from the repo, so an edit there is live in the next PowerShell window. Every other
   line of the profile stays. The CurrentUser execution policy is set to `RemoteSigned` when it is `Undefined` or `Restricted` (without it
   neither the profile nor npm's `codex.ps1` runs).
   - `claude [--tg] [--yolo] ...`: `--tg` turns the Telegram channel on (as `claude-tg`), `--yolo` adds `--dangerously-skip-permissions`;
     the parent session's `CLAUDE_*` variables are cleared for the child (as `claude-fresh`).
   - `codex [--tg] [--yolo] ...`: `--yolo` adds `--dangerously-bypass-approvals-and-sandbox`; `--tg` gives this interactive session
     Telegram like `claude --tg` (`harness/codex-telegram`, below). One bot, one session: `claude --tg` and `codex --tg` refuse each other.
12. Codex Telegram bridge (`harness/codex-telegram`): `npm ci` there (its `node_modules` is not in git); `[mcp_servers.telegram]` in
   `~/.codex/config.toml` points at its `mcp-server.js` with `default_tools_approval_mode = "approve"` (step 9 writes it); the bot and the
   user come from the Claude Telegram plugin's `~/.claude/channels/telegram/` (`.env`, `access.json`), so pair `claude --tg` first. The
   earlier launcher `~/.local/bin/codex-tg.cmd` is removed.
   - PowerShell only: cmd, Git Bash and the `hc run` launch lines are not affected.

Before a file or folder is replaced, the old one is copied to `~/.claude/backups/setup-<yyyymmdd-HHMMSS>/`.

## The `projects` plugin
`harness/plugin/` is a Claude Code plugin (`.claude-plugin/plugin.json`, name `projects`). A plugin folder under
`~/.claude/skills/<name>/` loads by itself as `<name>@skills-dir`; the junction of step 6 puts this one there, so edits in the repo
are live at the next session (no cache copy). Check: `claude plugin list` shows `projects@skills-dir` loaded;
`claude plugin validate harness/plugin` must pass.
| Path | Holds |
|---|---|
| `hooks/hooks.json` | SessionStart: `scripts/role.mjs` (every start), `scripts/check_remote.mjs` (`startup`, `resume`); PreToolUse (`Bash\|PowerShell\|EnterWorktree\|Agent`): `scripts/block.mjs`; paths via `${CLAUDE_PLUGIN_ROOT}` |
| `scripts/guard.mjs` | the cwd guard every hook script starts with |
| `scripts/role.mjs` | in a herdr terminal (`HC_TERMINAL_ID`): prints the role text, `herdr/orchestrator.md` (no hc parent) or `herdr/worker.md` |
| `scripts/check_remote.mjs` | fetches (10 s timeout) the repo of the cwd and this repo; when a remote branch is ahead, prints the repo, branch, count, up to 10 subjects and the state (clean, uncommitted changes, diverged) and tells the session to ask the user whether to pull. Silent when nothing is behind, in a linked worktree, for a branch with no upstream, or when the fetch fails |
| `scripts/block.mjs` | denies, with a one-line reason naming the rule and what to do instead, the calls `AGENTS.md` forbids with no exception: `git stash` (but `list`, `show`), `codex exec`/`codex e`, `hc server start\|stop\|restart`, `claude --worktree`/`-w`, EnterWorktree, Agent with `isolation: "worktree"`, `hc run ... -- claude\|codex\|claude-fresh\|claude-tg` without `--model`/`-m`, and in Bash `rm` on an unquoted variable or on an unguarded one used as a folder (`"$S"/x`; `"${S:?}"/x` passes). A small Bash/PowerShell tokenizer matches only commands that run (never a commit message, heredoc, echo, grep pattern or agent prompt); on any doubt or error it allows. `--codex`: Codex's `Bash` tool runs PowerShell on Windows. Rules with exceptions (force, push, merge) are not here |
| `scripts/block.test.mjs` | the allow/deny table of `block.mjs`, the hook run as a process, and its time per call: `node harness/plugin/scripts/block.test.mjs` (exit 0 = all pass) |
| `herdr/` | the herdr role texts (`orchestrator.md`, `worker.md`) |
| `skills/` | shared skills, shown as `projects:<name>`: `interview-me` and six kept from `superpowers` 7.0.2, used on demand only: `brainstorming`, `writing-plans`, `systematic-debugging`, `verification-before-completion`, `receiving-code-review`, `writing-skills` (what changed: `skills/SUPERPOWERS.md`; license: `skills/SUPERPOWERS-LICENSE`) |

**cwd guard.** The plugin loads in every session on the computer, also outside `C:\CM\Projects`. So every hook script first reads
the hook input's `cwd` and exits 0 without output unless it is `C:\CM\Projects` or lies below it (case-insensitive, `\` or `/`).
A new hook script imports `projectsSession()` from `scripts/guard.mjs` as its first step. Hook scripts are Node, no npm dependencies.

## Fixed paths (same on every computer)
The list and every computer's values: `ComputerEnvironments.md` "Fixed paths". In short: projects `C:\CM\Projects\<project>` (worktrees
`C:\CM\Projects\.worktrees\<project>\<name>`, never inside a checkout: `AGENTS.md` "Branches and merging"), tools `C:\CM\Tools\`, Claude's outputs `D:\CM\<project>\<topic>\<set>\` (lifecycle: `docs/merging.md` "Outputs at the merge") (`CM_OUTPUTS` = `D:\CM`), the user's screenshots `D:\CM\Captures\` only (`CM_CAPTURES`).
