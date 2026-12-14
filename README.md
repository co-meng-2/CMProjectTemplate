# Projects repo

Small git repo for `C:\CM\Projects`, the folder that holds every project (`party-runner`, `full-hand`, ...).
It tracks only the files shared across projects and the user-level Claude Code setup of every computer; it never
contains a project.

## Whitelist rule
`.gitignore` ignores everything at the top level (`/*`) and un-ignores only `/.gitignore`, `/README.md`,
`/CLAUDE.draft.md`, `/tools/`, `/global/` and `/harness/`. Every project folder (also a future one) stays ignored;
each has its own repo. A new top folder of this repo is added to the whitelist in the same commit.
`CLAUDE.draft.md` is a draft of the shared Claude instructions; its name keeps Claude Code from loading it.

## Folders
| Folder | Holds |
|---|---|
| `global/` | the source of `~/.claude/` and `~/.local/bin/` files: `CLAUDE.md` (the user's global instructions), `bin/*.cmd.in` (the `claude-tg` and `claude-fresh` launchers; `{CLAUDE_EXE}` is filled in at install), `telegram-on.json`, `notify.ps1` (the Stop hook's notification), `settings.merge.json` (the keys of `~/.claude/settings.json` this repo owns) |
| `harness/skills/` | user-level skills, linked into `~/.claude/skills/` |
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
1. Capture folders: `D:\CM\Captures\` and one subfolder per project, user variable `CM_CAPTURES`. Needs a `D:` drive
   (otherwise this step changes nothing, the others still run, and the script exits 1). It refuses to create anything
   inside a Google Drive sync folder. Whether the Snipping Tool save folder is set is not detectable; set it once per computer.
2. `~/.claude/CLAUDE.md` <- `global/CLAUDE.md`.
3. `~/.local/bin/claude-tg.cmd`, `claude-fresh.cmd` from `global/bin/*.cmd.in`, with this computer's `claude.exe`
   (`~/.local/bin/claude.exe`, else the npm install under `%APPDATA%\npm`, else `claude` on PATH). Warns when
   `~/.local/bin` is not on the user PATH.
4. `~/.claude/telegram-on.json`, `~/.claude/notify.ps1`.
5. `~/.claude/settings.json`: sets the Stop hook and `telegram@claude-plugins-official: false`, deletes the `omc`
   marketplace; every other key stays.
6. `~/.claude/skills/<name>`: a directory junction to `harness/skills/<name>` (a plain folder is replaced only when its
   content equals the repo copy).

Before a file or folder is replaced, the old one is copied to `~/.claude/backups/setup-<yyyymmdd-HHMMSS>/`.

## Fixed paths (same on every computer)
- Projects: `C:\CM\Projects\<project>`
- Claude's captures: `D:\CM\Captures\<project>\<set_name>\`
- The user's own screenshots (Snipping Tool): `D:\CM\Captures\` (root)
- Old captures are not moved.
