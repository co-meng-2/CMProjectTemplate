# Rule files: how they load, how they are split, what a project's own names

Read before you edit a rule file (an `AGENTS.md`, a `CLAUDE.md`, `global/AGENTS.md`, a role text in `harness/plugin/herdr/`) or set up a
computer. The load order and the rules every session needs stay in `C:\CM\Projects\AGENTS.md` "How the rule files load".

## How the rule files load
- Rules live in `AGENTS.md`; each `CLAUDE.md` is the single line `@AGENTS.md`. Edit only `AGENTS.md` (user 2026-12-14; Claude reads
  `AGENTS.md` only through that import, tested 2026-12-14).
- Claude asks "Allow external CLAUDE.md file imports?" once per project per computer (this file is outside the project folder): answer Yes;
  it is stored per repo in `~/.claude.json` and worktrees reuse it (user 2026-12-14). Codex asks "Trust this folder?" once per repo per
  computer (stored for the repo root in `~/.codex/config.toml`; worktrees reuse it): answer "Trust and continue", for a worker
  `hc keys <worker> enter` (user 2026-12-14; neither dialog came back in a worktree under `.worktrees`, tested 2026-12-14).
- A rule of one project stays in that project. A rule a second project would repeat moves here in the same change; the project keeps only
  the line that names its own values (user 2026-12-14).
- Codex finds this file only because `C:\CM\Projects` holds `.cmroot` and `tools/setup.py` sets `project_root_markers = [".cmroot"]`;
  without it Codex stops at the project's git root (tested 2026-12-14).

## What goes where (context diet, 2026-12-22)
- `C:\CM\Projects\AGENTS.md` holds only what every session needs in every job, the short prohibitions whose breach does damage before anyone
  would open a document, and the routing table "Before you start". A rule only some work needs lives in the document its row names, one fact
  in one place; a heading other files cite by name stays in `C:\CM\Projects\AGENTS.md` as a one-line pointer. Why: every session, a
  code-only worker too, loaded all of it (about 39 KB) on every turn.
- `global/AGENTS.md` is loaded in every folder of the computer: it keeps only its prohibitions; the reasons and procedures are in
  `C:\CM\Projects\docs\global-tools.md`.
- `harness/plugin/herdr/orchestrator.md` and `worker.md` stay under about 2,500 tokens: Codex moves a hook output above that to a file and
  shows only a preview (`docs/notes/2026-12-14-codex-hooks.md`). An orchestrator rule that does not fit goes to a document the role text
  names at the step that needs it.
- A prohibition with no exception also goes into `harness/plugin/scripts/block.mjs`, with a row in `block.test.mjs` (2026-12-22).

## What a project's own `AGENTS.md` names (user 2026-12-14; the default in brackets)
- What the project is and its stack, in one paragraph; the folders that are never edited (vendored or copied code: updated only by copying
  it again from its source).
- Its main branch [`main`]; its build command (a clean build = 0 errors), its test runner, the run at the end of a task, the merge gate and
  its docs check command (if any).
- Its documentation router (which documents to read for which work, where results are recorded) and its nested `AGENTS.md` files.
- Its own computer rows [`docs/ComputerEnvironments.md`: only the paths that project alone uses], its backlog [`docs/Backlog.md`], its
  handoff folder for unfinished branches [`docs/handoffs/`], its archive folder [`docs/archive/`].
- The run lines of "쉘로 실행" (which scene or program tests which work) and the port a run must never use; its own trigger words and tools.

## A new computer
- A new computer: clone the Projects repo to `C:\CM\Projects`, run `python tools/setup.py`; `--check` exits 2 and lists what is missing.
