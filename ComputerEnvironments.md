# Computer environments

The facts of each computer (tool paths, folders, what the machine is and can do), written once for every project in `C:\CM\Projects`.
A project keeps only its own rows (paths and folders only that project uses) in its own `docs/ComputerEnvironments.md`, which points here
for everything else. **One row per thing, one column per computer.**

## How to use it
- Run `hostname` (Git Bash or PowerShell; PowerShell also has `$env:COMPUTERNAME`, `$env:USERNAME`) and take that host's column below.
- A `?` or empty cell: nobody has checked it on that computer. Ask the user (or read it with a read-only command), then write the answer
  into the cell with the date, in the same session. Never guess.
- An unknown host: tell the user, add a line to the host table and a column to both tables (`?` in every cell), and ask for what the task needs.
- When the user names a path or a tool for a computer, or a session finds one out, write it here in the same session, with the date.
- Never a secret: no email, token, password or share link. Paths, tool names and versions only.

| `hostname` | Windows user | Column |
|---|---|---|
| `DESKTOP-D8TG2KB` | `wo248655` | the first value column |
| `JM` | `wo248` | the second value column |

## Fixed paths (the same on every computer; user 2026-12-14)
- Projects: `C:\CM\Projects\<project>`; every worktree: `C:\CM\Projects\.worktrees\<project>\<name>` (the Projects repo's own:
  `.worktrees\projects\<name>`; old ones may still sit in `<project>\.claude\worktrees\`).
- Tools: on `C:`, under `C:\CM\Tools\`: Godot `C:\CM\Tools\Godot\Godot_v4.7.2-stable_mono_win64\Godot_v4.7.2-stable_mono_win64_console.exe`,
  Blender `C:\CM\Tools\Blender\blender.exe`. `python tools/setup.py --check` prints `missing` for a fixed tool path that is not there.
- Claude's outputs (captures, renders, mockups, brainstorm sessions): `D:\CM\<project>\<topic>\<set>\` (lifecycle: `docs/merging.md` "Outputs at the merge") (user variable `CM_OUTPUTS` = `D:\CM`, the root; `<project>` = the folder name under `C:\CM\Projects`; set by `tools/setup.py`).
- The user's own screenshots (Snipping Tool): `D:\CM\Captures\` only (`CM_CAPTURES` = `D:\CM\Captures`). Old captures are not moved. `D:\CM` holds only `GoogleDrive`, `Captures` and the project output folders.

A cell below that says "the fixed path" means the computer follows the list above.

## Paths and tools

| Thing | `DESKTOP-D8TG2KB` (user `wo248655`, Windows 11) | `JM` (user `wo248`, Windows 11 Home) |
|---|---|---|
| Godot 4.7.2 mono console exe | the fixed path (copied from `D:\CM\Godot\Godot_v4.7.2-stable_mono_win64\` on 2026-12-14; user variable `GODOT_BIN` set to it, 2026-12-14) | the fixed path (moved from `C:\Users\wo248\OneDrive\바탕 화면\Godot\Godot_v4.7.2-stable_mono_win64\` on 2026-12-14; user variable `GODOT_BIN` set to it, 2026-12-14) |
| Godot 4.7.2 mono export templates | `%APPDATA%\Godot\export_templates\4.7.2.stable.mono\`: **Windows x86_64 only** (debug and release, plus consoles, `icudt_godot.dat`, `version.txt`), extracted from the official `Godot_v4.7.2-stable_mono_export_templates.tpz` on 2026-11-18; no other platform | `%APPDATA%\Godot\export_templates\4.7.2.stable.mono\`: full set (Windows, Linux, macOS, Android, iOS) |
| Blender | the fixed path (5.2.3 LTS Release Candidate, portable, not on PATH; copied from `C:\Users\wo248655\Desktop\temp\blend\` on 2026-12-14) | the fixed path (5.2.3 LTS Release Candidate, portable; moved from `C:\Users\wo248\OneDrive\바탕 화면\blender\` on 2026-12-14) |
| Output folder (Claude's captures, renders, mockups) | the fixed path `D:\CM\<project>\<topic>\<set>\`, `CM_OUTPUTS` set (2026-12-14); without the variable a project falls back to the old `C:\Users\wo248655\Desktop\temp\cap\claude\<set>\` | the fixed path via `CM_OUTPUTS` (?: not checked); the old fallback `C:\Users\wo248\OneDrive\바탕 화면\temp\cap\claude\<set>\` |
| User's captures / suggestions (reference images, problem shots) | old: `C:\Users\wo248655\Desktop\temp\cap\suggestion\` (with a `README.md`); new ones: `D:\CM\Captures\` | old: `C:\Users\wo248\OneDrive\바탕 화면\temp\cap\suggestion\` (no `README.md`, 2026-11-18); new ones: `D:\CM\Captures\` |
| Snipping Tool save folder = `D:\CM\Captures\` | ? (ask the user once, then write `on (<date>)`) | ? (ask the user once, then write `on (<date>)`) |
| gdh (godot-hook) | `C:\Users\wo248655\Desktop\godot-hook\loader.exe`; the "쉘로 실행" launch goes through the wrapper `~/.claude/scripts/gdh-run.ps1` (it turns gdh off, runs, turns it on again); the global file (`global/AGENTS.md`) and the project's `AGENTS.md` say who may touch gdh | none: skip the gdh steps |
| `hc` and `herdr-app` (herdr terminals; the roles: `harness/plugin/herdr/` of this repo) | `C:\Users\wo248655\AppData\Local\Programs\herdr-core\hc` (0.1.23) and `C:\Users\wo248655\AppData\Local\Programs\herdr-app\herdr-app` (0.1.20), both on PATH (2026-12-04) | ? |
| Backend (a project's profile server, any online backend) | none: this computer has no backend (user, 2026-12-08); a task that needs one runs on a computer that has it, or is reported as blocked | yes: the backend and its DB run on this computer (user, 2026-12-08); its details (DB kind, start command, path, port) are ? |
| Google Drive sync folder | `D:\CM\GoogleDrive` (Drive for desktop; a synced computer folder, not My Drive; its old `release` folder held the release zip until 2026-12-12). Where My Drive shows on this computer: ? | Drive for desktop as `G:` (same Google account as `DESKTOP-D8TG2KB`); My Drive is `G:\내 드라이브` (2026-12-12); the other computer's synced folder shows as `G:\다른 컴퓨터\내 컴퓨터\GoogleDrive\` (its `release` folder was writable, 2026-12-03) |
| Python (general) | Python 3.10.11 on PATH (2026-12-04) | ? |

## Computer profile

What each machine is, read with read-only commands (`Get-CimInstance Win32_OperatingSystem`, `Win32_Processor`, `Win32_VideoController`,
`Win32_ComputerSystem`, `Get-PSDrive`, each tool's `--version`). Every cell carries the date it was checked; re-check a version before you
rely on it.

| Thing | `DESKTOP-D8TG2KB` (user `wo248655`) | `JM` (user `wo248`) |
|---|---|---|
| OS | Windows 11 Pro 10.0.26200, 64-bit (2026-12-04) | Windows 11 Home (2026-11-18); version ? |
| Machine | ASUS desktop (2026-12-04) | ? |
| CPU | 12th Gen Intel Core i5-12400F, 6 cores / 12 threads (2026-12-04) | ? |
| GPU and display | NVIDIA Quadro P5000, driver 32.0.15.7342 of 2025-06-12; one display, 1920x1080 at 60 Hz (2026-12-04) | ? |
| RAM | 15.8 GB (2026-12-04) | ? |
| Disk | `C:` (projects and tools) 80 GB free of 465 GB; `D:` (captures, the Drive sync folder) 379 GB free of 466 GB (2026-12-04) | ? |
| Desktop folder | `C:\Users\wo248655\Desktop`, not redirected to OneDrive (2026-12-04) | `C:\Users\wo248\OneDrive\바탕 화면` (OneDrive, 2026-12-01) |
| Shells | PowerShell 7.6.10; Git Bash (bash 5.2.37) (2026-12-04) | ? |
| Godot | 4.7.2.stable.mono.official.ed1daf0bf (2026-12-14, from the fixed path) | 4.7.2 mono (2026-11-21) |
| .NET SDK | 10.0.303 (2026-12-04) | 9.0.102, no .NET 10 (2026-12-05): a net10.0 project runs only with a temporary retarget to net9.0, never committed |
| Blender | 5.2.3 LTS Release Candidate, build 2026-10-21, portable (2026-12-14, from the fixed path) | 5.2.3 (2026-11-18) |
| Git and Git LFS | git 2.50.1.windows.1, git-lfs 3.7.0 (2026-12-04) | ? |
| Node and Python | node v24.14.0, Python 3.10.11 (2026-12-04) | ? |
| Claude Code | 2.1.336 (2026-12-04) | ? |
| `hc` and `herdr-app` | hc 0.1.23, herdr-app 0.1.20 (2026-12-04) | ? |
| Steam | not found: no `HKCU:\Software\Valve\Steam` key, no `steam.exe` under Program Files, not running (2026-12-04): a Steam lobby cannot be tried here until Steam is installed | installed (`C:\Program Files (x86)\Steam\steam.exe`, `HKCU:\Software\Valve\Steam`), signed in; not running by default: a session that needs it starts it with `-silent` and stops it with `-shutdown` (2026-12-05) |
| What changes how work runs here | A locked Windows session draws no window: a Godot Movie Maker capture repeats one frame, so add `--forcedraw` (2026-11-02). gdh is installed (the row "gdh"). | No gdh. |
