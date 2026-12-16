# CLAUDE.draft.md review: decisions and go-live tasks

The user and the orchestrator review `CLAUDE.draft.md` section by section. Every decision lands here the day it is made; the draft is
rewritten from this file at go-live, then this file is deleted.

Keep rule for every line of the draft (user 2026-12-14): a line stays only if (a) its absence once caused a real mistake, or (b) it is the
user's own choice a model cannot guess. A restatement of Claude Code's or Codex's own instructions or of common sense goes.

## Decided

### Structure (2026-12-14)
- Rule bodies live in `AGENTS.md` everywhere; each `CLAUDE.md` is one line, `@AGENTS.md`. Edit only `AGENTS.md`.
  Tested: Claude reads `AGENTS.md` only through that import; Codex reads `AGENTS.md` but stops at the git root.
- `C:\CM\Projects\` holds `AGENTS.md`, `CLAUDE.md` (`@AGENTS.md`) and an empty `.cmroot`; `setup.py` sets Codex
  `project_root_markers = [".cmroot"]` (tested: Codex then reads both the Projects and the project `AGENTS.md`).
- Global: one source `global/AGENTS.md`, installed by `setup.py` to `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`.
- party-runner nested rule files (`src/App/CLAUDE.md` and the rest) become `AGENTS.md` + a one-line `CLAUDE.md`. Codex does not load a
  nested file when it opens a file there: the rule "open the nested file of every folder you work in" covers Codex too.
- The orchestrator is whichever of Claude or Codex is started first in a herdr terminal.

### Section 1 (what a project fills in)
- Slot "docs check command (if any)"; no Korean-docs slot (a Korean document says so in its own first line).
- Handoff folder only for unfinished branches (default `docs/handoffs/`).
- Archive default `docs/archive/`: excluded from routine search; after 90 days with no live document pointing at it, delete it and keep an
  index line with the commit hash; restore guides are never deleted.
- Docs check = five general checks: dead paths, a document number that disagrees with the code, the `Status:` lines, a handoff left in the
  tree, piece state inside a rule document. With no test code: grep by hand before a merge.

### Section 2
- `Language: Korean` marker at the top of a document keeps it Korean; always answer in Korean.
- interview-me moves in; Hold your position; Decisions; The right layer (kept).
- Trigger words: 쉘로 실행, 창 띄워, 보여줘 (open the named image or document with the Windows default app, `Start-Process`, no asking; also
  a window permission word), 캡처 봐 (the newest files in `D:\CM\Captures\` root; the first use per computer asks once whether Snipping
  Tool saves there and records `on (<date>)` in the computer table), 자리 비울거야, 머지해, worktree 정리, 백로그에 적어둬.
- "쉘로 실행": the procedure lives in Projects; the run targets stay in the project.

### Section 3 (two lines)
- Report in the same turn; never end with "later" without a real wake-up.
- A check passed only when its own summary line (counts) and its own exit code say so; a pipe's exit code (`| tail`, `| grep`) is no
  evidence. Save the full output to a file and read the summary from it. (2026-12-14: a `| tail -1` exit 0 nearly passed a merge.)

### Section 4: all kept, plus the common folder layout `docs/{Backlog.md,intent,specs,notes,plans,archive,handoffs}` (project folders
under `docs/`; ignored: `.claude/worktrees/`, `.herd/`) and the five docs checks above.

### Section 5
- Computer table lives in Projects (`ComputerEnvironments.md`); project-only rows in the project's table.
- Fixed paths first: projects `C:\CM\Projects\<project>` (worktrees `<project>\.claude\worktrees\`), tools `C:\CM\Tools\`, Claude's
  outputs `D:\CM\<project>\<set>\` (`CM_OUTPUTS`), the user's captures `D:\CM\Captures\` (`CM_CAPTURES`).
- New computer: clone the Projects repo, `python tools/setup.py` (`--check` exits 2 and lists what is missing).

### Section 6 Model usage (2026-12-14)
- Plans: Claude $100, Codex $200 (user 2026-12-14).
- All art and sound (effects, shaders, textures, 3D and Blender, cosmetic modelling, sound) and generated images: Codex
  `gpt-6.3-astra` xhigh; images with Codex `imagegen`. Recraft is no longer used. (2026-12-16, user: the effort now follows the job
  kind; `AGENTS.md` "Model usage".)
- Everything else: Claude first (Opus: design, hard, performance or important code; Sonnet: the rest; Fable only on the user's word).
- When Claude's limit is hit: Fable -> `gpt-6.3-astra` high, Opus -> `gpt-6.2-sol` high, Sonnet -> `gpt-6.2-sol` medium, Haiku ->
  `gpt-6.1-terra` medium. Signal: a worker stops on a limit message; the orchestrator relaunches the same brief on the Codex model. If the
  Claude orchestrator itself hits the limit, the user starts Codex (started first = orchestrator).
- Cross-vendor delegation: yes, whichever vendor orchestrates.
- Review and critique by the other vendor than the maker.
- Kept: Fable leads; the reason stays with the named model; a named effort binds only that terminal. Codex `max`, `ultra`, `persistent`
  only on the user's word, like Fable.
- Source: `docs/notes/2026-12-14-model-usage.md` (Fable, 2026-12-14; third-party index, not measured on these projects).

### Section 7: "Codex: banned" goes. In its place: Codex workers start with `--no-daemon` and get their rules from `AGENTS.md` and the brief.

### Section 9 Branches and merging (2026-12-14): all kept, plus
- A merge permission the user gives in a conversation ("완료된건 바로바로 머지해도 돼") holds until that conversation ends: merge only
  what passed the merge gate on the merged result; never push.
- Worktree cleanup: a branch merged into the local main branch is removable without a push (as `worktree_clean.sh` does since 2026-12-14).
- Keep "parallel agents never use `git stash`" (Codex workers get no harness note about it).
- Away mode: the procedure moves to a Projects `docs/` file; `AGENTS.md` keeps the trigger line, a pointer and the never-list.

### Orchestrator model (2026-12-14)
- The orchestrator's model is the launch default, not a hook: Claude `~/.claude/settings.json` `"model": "opus"`; Codex: `setup.py` sets
  `~/.codex/config.toml` `model = "gpt-6.2-sol"`, `model_reasoning_effort = "high"` (was `gpt-6.3-astra` medium). Workers always name
  their model at launch (`--model` / `-m`), so the default never decides a worker's model: a line of the brief rules.

### Section 8 Orchestrator sessions (2026-12-14)
- "Session" means whichever of Claude or Codex is started first; the rest kept (worker = hc parent; briefs; verify and re-run checks).
- Role text for Codex: a user-level `~/.codex/hooks.json` installed by `setup.py` (SessionStart -> `harness/plugin/scripts/role.mjs`,
  `check_remote.mjs` by absolute path). Not a Codex plugin: plugins run from a cache copy and any edit in the plugin folder drops the trust
  (tested, `docs/notes/2026-12-14-codex-hooks.md`). The user trusts the hook once per computer (`codex` outside herdr, "Trust all and
  continue"); `setup.py --check` fails while the `hooks.state` entry for that file is missing. Backup A: `AGENTS.md` also says "no hc parent:
  read `harness/plugin/herdr/orchestrator.md`; an hc parent: read `worker.md`" (an untrusted hook is skipped silently).
- Role texts get a Codex part (launch line, tool names); shared text stays in one file. Codex worker launch (`codex exec` refuses approval
  requests: approval and sandbox settings) is a go-live task.
- Briefs: a worker's model is always named at launch.

### Sections 10 and 11 (2026-12-14): kept; section 11's "Running" points at section 3 for what counts as a pass.

### Codex worker launch (user 2026-12-14)
- Like the Claude workers (`--dangerously-skip-permissions`): `hc run --bg --name <n> --cwd <worktree> --label role=worker -- codex
  --no-daemon --dangerously-bypass-approvals-and-sandbox -m <model> -c model_reasoning_effort=<effort> "Read <brief> and do it."`
  (interactive, never `codex exec`). Why: workers write outside the worktree (`D:\CM\<project>`), use the network and ports, and nobody
  answers an approval request. Go-live: try it once (a window run, a capture to `D:\CM`, `hc send` back).

### Section 12 Launching programs and windows (2026-12-14)
- Kept: work windows without asking (the worker's permission; the orchestrator hands runs over); close what you start; no editor open on a
  project another run imports or builds; never the default port (random free port 48000-58999, say which); "쉘로 실행" procedure here, run
  targets in the project, gdh in the global file.
- Window permission words: "쉘로 실행", "창 띄워", "보여줘".
- Dropped: "parallel streams only for independent work; dependent work in order" (common sense; heavy runs take turns: section 9).

### Section 13 Shell scripts (2026-12-14)
- Kept: quoted `"${VAR:?}"` targets (also as a guard against deleting the wrong folder); outputs under `D:\CM\<project>\<set>\`
  (point at section 5).
- Web material (user 2026-12-14): what is committed or shipped (a texture, sound or code copied in) only CC0 or MIT, with its source in the
  report; material only looked at or learned from (references, examples, sounds for analysis) has no limit and is never committed.

### Section 14 Measurements (2026-12-14)
- "A measurement is not a test" stays only in section 11; here only "it may run before the user's confirm".
- Kept: every number states its conditions; a busy machine's run is no evidence, re-run and report the discarded runs (user 2026-12-05).
- "Look at processes and memory before a heavy run" merges into section 9's "heavy runs take turns".
- Dropped (user 2026-12-14): "say in a timing report whether gdh was running"; also remove it from the gdh section of `global/CLAUDE.md`.

### Section 15 Visual work (2026-12-14): all kept, binding for Codex art workers too, with
- "The user's newest captures" = `D:\CM\Captures\` root (the "캡처 봐" trigger).
- Concept batches (16-24, one idea each) made with Codex `imagegen`.
- Pictures (user 2026-12-14): a concept or a picture is always a generated image (Codex `imagegen`), with or without the word; the
  HTML/SVG rule of the old section 7 goes. Source images a piece needs (textures, noise, decals, masks) may be made any time.
- The review loop's critic is the other vendor than the builder (section 6).
- "Claude's own lesson" (measure a failed detail in the reference) becomes a plain rule.

### Section 16 Godot projects (2026-12-14)
- Kept: headless `--import` after changed or merged assets, a fresh clone or worktree builds and imports once (user 2026-12-02); visual
  checks from Movie Maker captures, verdict recorded.
- Dropped: the gdh lines (they live in the global file).
- Added: one line pointing at the Projects document of the Godot .NET performance rules (read it before runtime code).

Review finished 2026-12-14: every section decided.

## Go-live tasks
- Rename the draft to `AGENTS.md` + `CLAUDE.md` (`@AGENTS.md`) + `.cmroot`; `setup.py`: Codex `project_root_markers`, install
  `global/AGENTS.md` to both homes.
- `global/bin/claude-fresh.cmd.in` and `claude-tg.cmd.in`: also clear `CLAUDE_CODE_STARTER_READS_FOLDER_SETTINGS` (found 2026-12-14: a
  `claude-fresh` session launched from a Claude shell read no `CLAUDE.md`).
- party-runner: `AGENTS.md` (the old Codex guide) becomes the rule body; move what is still useful (the render loop, bean clips) to
  `docs/`; nested `CLAUDE.md` files become `AGENTS.md` + one line; undo "Codex: banned" in `CLAUDE.md`, `docs/Codex.md` and the effects and
  Blender router rows; trim what moved to Projects; remove the temporary section of `global/CLAUDE.md`.
- `~/.codex/config.toml`: the `party-runner` marketplace points at the old path `C:\CM\Godot\party-runner`.
- **Done by the user (2026-12-14); its result is not recorded here yet: ask the user and write the rule.** Blender MCP vs headless for Codex (test, user 2026-12-14): Codex built Blender work headless until 2026-12-13
  (`<blender> -b --python <script>`, the render loop of `docs/Codex.md`). Build one same prop both ways with Codex (headless; with the
  Blender MCP added to `~/.codex/config.toml`), judge both with the same critic checklist and an in-game Movie Maker capture. If MCP wins:
  look and tweak live through MCP, but the final result is saved as a script (`art/props/*.py`) so it can be rebuilt. Check the sound tools
  the same way.
- Done 2026-12-14 (result in `AGENTS.md` "Model usage": the Opus -> Sol row holds). Model table trial: one real job (a small bug fix) on Opus high and on `gpt-6.2-sol` high with the same brief; compare tests, rule
  breaks, time, limit used; adjust the table with the date.
- Godot .NET performance rules 1-11 -> a Projects doc; `templates/new-project/`; `tools/handoffs.sh` -> Projects (parametrize `prototype`);
  split the draft's Away mode and Visual work sections into Projects `docs/`.
- JM computer: pull/clone and `setup.py`; move its Godot and Blender; copy the memory folder `C--party-runner` to the new name.
