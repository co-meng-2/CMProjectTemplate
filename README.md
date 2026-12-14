# Projects repo

Small git repo for `C:\CM\Projects`, the folder that holds every project (`party-runner`, `full-hand`, ...).
It tracks only the files shared across projects and the user-level Claude Code setup of every computer; it never
contains a project.

## Whitelist rule
`.gitignore` ignores everything at the top level (`/*`) and un-ignores only `/.gitignore`, `/README.md`,
`/CLAUDE.draft.md`, `/ComputerEnvironments.md`, `/tools/`, `/global/` and `/harness/`. Every project folder (also a future one) stays ignored;
each has its own repo. A new top folder of this repo is added to the whitelist in the same commit.
`CLAUDE.draft.md` is a draft of the shared Claude instructions; its name keeps Claude Code from loading it.

`ComputerEnvironments.md` is the table of every computer (tool paths, folders, the machine profile), one column per `hostname`, for
every project; a project keeps only its own rows in its `docs/ComputerEnvironments.md`.

## Folders
| Folder | Holds |
|---|---|
| `global/` | the source of `~/.claude/` and `~/.local/bin/` files: `CLAUDE.md` (the user's global instructions), `bin/*.cmd.in` (the `claude-tg` and `claude-fresh` launchers; `{CLAUDE_EXE}` is filled in at install), `telegram-on.json`, `notify.ps1` (the Stop hook's notification), `settings.merge.json` (the keys of `~/.claude/settings.json` this repo owns) |
| `harness/plugin/` | the Claude Code plugin `projects`: hooks, skills and the herdr role texts every project shares ("The `projects` plugin" below) |
| `tools/` | `setup.py`, the one install script |

No tracked file names a path of one computer: the script finds them at install time.

## New computer
Clone this repo to `C:\CM\Projects`, then:
```
python tools/setup.py           # install everything below
python tools/setup.py --check   # print the state, change nothing (exit 0 = all set, 2 = not)
```
Python 3.10+, stdlib only, Windows. Each step prints `done`, `already` or `skipped: <why>`, so it can be re-run.
Change a global file in the repo, never in `~/.claude/`, then re-run the script.

What it installs:
1. Folders: `D:\CM\Captures\` (the user's screenshots, user variable `CM_CAPTURES`) and `D:\CM\<project>\` per project for Claude's
   outputs (user variable `CM_OUTPUTS` = `D:\CM`). A project named `Captures` or `GoogleDrive` is refused. Needs a `D:` drive
   (otherwise this step changes nothing, the others still run, and the script exits 1). It refuses to create anything
   inside a Google Drive sync folder. Whether the Snipping Tool save folder is set is not detectable; set it once per computer.
2. `~/.claude/CLAUDE.md` <- `global/CLAUDE.md`.
3. `~/.local/bin/claude-tg.cmd`, `claude-fresh.cmd` from `global/bin/*.cmd.in`, with this computer's `claude.exe`
   (`~/.local/bin/claude.exe`, else the npm install under `%APPDATA%\npm`, else `claude` on PATH). Warns when
   `~/.local/bin` is not on the user PATH.
4. `~/.claude/telegram-on.json`, `~/.claude/notify.ps1`.
5. `~/.claude/settings.json`: sets the Stop hook, `telegram@claude-plugins-official: false` and `superpowers@claude-plugins-official: false`, deletes the `omc`
   marketplace; every other key stays.
6. `~/.claude/skills/projects`: a directory junction to `harness/plugin` (a plain folder is replaced only when its
   content equals the repo copy). The old junction `~/.claude/skills/interview-me` (it pointed into this repo) is removed:
   the link only, never its target.
7. Fixed tool paths (check only, never installed): the Godot console exe and Blender under `C:\CM\Tools\`; one that is not
   there prints `<row name>: <path>: missing` and makes `--check` exit 2. Copy the tool there by hand.

Before a file or folder is replaced, the old one is copied to `~/.claude/backups/setup-<yyyymmdd-HHMMSS>/`.

## The `projects` plugin
`harness/plugin/` is a Claude Code plugin (`.claude-plugin/plugin.json`, name `projects`). A plugin folder under
`~/.claude/skills/<name>/` loads by itself as `<name>@skills-dir`; the junction of step 6 puts this one there, so edits in the repo
are live at the next session (no cache copy). Check: `claude plugin list` shows `projects@skills-dir` loaded;
`claude plugin validate harness/plugin` must pass.
| Path | Holds |
|---|---|
| `hooks/hooks.json` | SessionStart: `scripts/role.mjs` (every start), `scripts/check_remote.mjs` (`startup`, `resume`); paths via `${CLAUDE_PLUGIN_ROOT}` |
| `scripts/guard.mjs` | the cwd guard every hook script starts with |
| `scripts/role.mjs` | in a herdr terminal (`HC_TERMINAL_ID`): prints the role text, `herdr/orchestrator.md` (no hc parent) or `herdr/worker.md` |
| `scripts/check_remote.mjs` | fetches (10 s timeout) the repo of the cwd and this repo; when a remote branch is ahead, prints the repo, branch, count, up to 10 subjects and the state (clean, uncommitted changes, diverged) and tells the session to ask the user whether to pull. Silent when nothing is behind, in a linked worktree, for a branch with no upstream, or when the fetch fails |
| `herdr/` | the herdr role texts (`orchestrator.md`, `worker.md`) |
| `skills/` | shared skills, shown as `projects:<name>`: `interview-me` and six kept from `superpowers` 7.0.2, used on demand only: `brainstorming`, `writing-plans`, `systematic-debugging`, `verification-before-completion`, `receiving-code-review`, `writing-skills` (what changed: `skills/SUPERPOWERS.md`; license: `skills/SUPERPOWERS-LICENSE`) |

**cwd guard.** The plugin loads in every session on the computer, also outside `C:\CM\Projects`. So every hook script first reads
the hook input's `cwd` and exits 0 without output unless it is `C:\CM\Projects` or lies below it (case-insensitive, `\` or `/`).
A new hook script imports `projectsSession()` from `scripts/guard.mjs` as its first step. Hook scripts are Node, no npm dependencies.

## Fixed paths (same on every computer)
The list and every computer's values: `ComputerEnvironments.md` "Fixed paths". In short: projects `C:\CM\Projects\<project>` (worktrees
inside it), tools `C:\CM\Tools\`, Claude's outputs `D:\CM\<project>\<set_name>\` (`CM_OUTPUTS` = `D:\CM`), the user's screenshots `D:\CM\Captures\` only (`CM_CAPTURES`).
