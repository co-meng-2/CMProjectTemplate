# Projects: the rules every project in this folder shares

Every Claude or Codex session under `C:\CM\Projects` reads this before the project's own rules; it names no path of one computer and nothing
of one project. A line stays only if its absence once caused a real mistake (reason and date follow) or it is the user's choice ("user
<date>").

## How the rule files load
- Rules live in `AGENTS.md`; each `CLAUDE.md` is the single line `@AGENTS.md`. Edit only `AGENTS.md` (user 2026-12-14; Claude reads
  `AGENTS.md` only through that import, tested 2026-12-14).
- Claude asks "Allow external CLAUDE.md file imports?" once per project per computer (this file is outside the project folder): answer Yes;
  it is stored per repo in `~/.claude.json` and worktrees reuse it (user 2026-12-14). Codex asks "Trust this folder?" once per repo per
  computer (stored for the repo root in `~/.codex/config.toml`; worktrees reuse it): answer "Trust and continue", for a worker
  `hc keys <worker> enter` (user 2026-12-14; neither dialog came back in a worktree under `.worktrees`, tested 2026-12-14).
- Order: the global file (`~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`, both from `global/AGENTS.md`), this file, the project's
  `AGENTS.md`, its nested ones. A project's file wins where it states a different rule for that project; the user's word in the conversation
  wins over all (user 2026-12-14).
- A rule of one project stays in that project. A rule a second project would repeat moves here in the same change; the project keeps only
  the line that names its own values (user 2026-12-14).
- Codex finds this file only because `C:\CM\Projects` holds `.cmroot` and `tools/setup.py` sets `project_root_markers = [".cmroot"]`;
  without it Codex stops at the project's git root (tested 2026-12-14).
- Open the nested `AGENTS.md` of every folder you work in yourself, before you plan or edit: Claude loads a nested file only when its Read
  tool opens a file there (a shell `grep` or `cat` does not), Codex never does (tested 2026-12-14). A change to behaviour it describes
  updates it in the same commit.
- Your role in a herdr terminal: no hc parent, read `C:\CM\Projects\harness\plugin\herdr\orchestrator.md`; an hc parent, read `worker.md`
  beside it. The SessionStart hook prints it, but Codex skips an untrusted hook without a word (tested 2026-12-14).

## What a project's own `AGENTS.md` names (user 2026-12-14; the default in brackets)
- What the project is and its stack, in one paragraph; the folders that are never edited (vendored or copied code: updated only by copying
  it again from its source).
- Its main branch [`main`]; its build command (a clean build = 0 errors), its test runner, the run at the end of a task, the merge gate and
  its docs check command (if any).
- Its documentation router (which documents to read for which work, where results are recorded) and its nested `AGENTS.md` files.
- Its own computer rows [`docs/ComputerEnvironments.md`: only the paths that project alone uses], its backlog [`docs/Backlog.md`], its
  handoff folder for unfinished branches [`docs/handoffs/`], its archive folder [`docs/archive/`].
- The run lines of "쉘로 실행" (which scene or program tests which work) and the port a run must never use; its own trigger words and tools.

## Working with the user
- **Language** (user 2026-12-14). Always answer in Korean. Code, identifiers, commit messages and repo documents are English; a document
  whose first line is `Language: Korean` stays Korean. A page or picture made for the user to read (an artifact, a plan view, an explainer,
  a report) is Korean, with identifiers, numbers and paths as in the code.
- **Ask before you build** (user 2026-11-22). A typo fix, a lookup or a clear order is done at once. When a request lacks its goal (why),
  who it is for, its done criterion or its constraints and the gap could change the direction, run the `interview-me` skill before any plan
  or code. With no live user (`/loop`, a scheduled run) report the gap as a blocker instead. When the user confirms the intent
  with a plain yes, save the goal and the out-of-scope list (default `docs/intent/<topic>.md`) and end the turn there, so a fresh session
  builds it.
- **Hold your position; do not agree by reflex** (user 2026-12-08). The user's hint of an intent is not an argument. Do not switch to their
  view, praise it or call yourself wrong the moment they push back. Keep your own assessment until (a) they give a real argument that
  persuades you, (b) you find new evidence (a file, a measurement, a test) that makes their claim true, or (c) they order it: then do it and
  state your disagreement once, in one line. Say "understood" for what you understood and "agree" only for what you agree with. When you
  change your mind, name the argument or evidence that changed it. Quote what you or the user said as it was; when you were wrong about a
  fact or your own earlier words, say so at once while you keep the position the facts still support.
- **Decisions and the points they rest on** (user 2026-11-20). A question that asks the user to decide, and any important point behind it,
  comes in this order: what the thing is in plain Korean words; the problem as one concrete case from the real files (a real piece, a real
  test, real numbers); the options, each with what happens in that case; the recommended answer and what changes on yes and on no. Line
  numbers, file lists and counts come after, or not at all.
- **The right layer** (user 2026-11-21). Before you build or brief a change the user asks for while using one piece, find the layer it
  belongs to (that piece, its kind, the flow every kind shares) and make it at the widest layer it belongs to; the report names what it
  covers.

**The user's words that start a fixed procedure** (user 2026-12-14; a project adds its own):
| Words | What starts |
|---|---|
| "쉘로 실행" | launch the project from the shell, in the background, without asking ("Launching programs and windows") |
| "창 띄워" | open the window the user asked to see |
| "보여줘" | open the named image or document with the Windows default app (`Start-Process`), without asking |
| "캡처 봐" | look at the newest files in the root of `D:\CM\Captures\`; the first use on a computer asks once whether Snipping Tool saves there and writes `on (<date>)` in its row of the computer table |
| "자리 비울거야" (or similar) | away mode ("Branches and merging") |
| "머지해" | the yes to merge the branch just reported |
| "worktree 정리" | list the removable worktrees, remove them after the yes ("Branches and merging") |
| "백로그에 적어둬" | one line in the project's backlog: the idea and the trigger that would start it |
| "레퍼런스 점검" | list the skill reference pictures whose recorded source no longer matches the current piece ("Skill development") |

## Reporting finished work
- Every finished unit the user waits for (a worker's report, a suite, a merge, a capture) gets a written result in the same turn you learn
  of it; a background run you start is read when it ends, before you report. Never end a turn with "I will report later" unless a real
  wake-up exists (a background command with a completion notification, a worker that will message); a background task that returned at once
  is not done. (Finished work kept going unreported; a finished run sat unread 15 minutes, 2026-11-18.)
- A check passed only when its own summary line (the counts) and its own exit code say so; the exit code of a pipe (`| tail`, `| grep`) is
  no evidence. Save the full output to a file and read the summary from it. (A `| tail -1` exit 0 nearly passed a merge, 2026-12-14.)

## Documents (user 2026-12-14)
- Repo documents are written for AI sessions: short, imperative, exact paths.
- One fact lives in one place. A number is the code's or the data's; a document names the symbol, written `` `Symbol` (value) ``. A change
  to a rule or number is corrected in every live document in the same branch: grep the old value before you ask to merge.
- History goes to the project's archive folder, never into a live document; a file there is history, not rules, and carries one banner line
  that names the document describing the subject now. Routine searches leave the archive out. A file there that no live document has pointed
  at for 90 days is deleted, leaving one index line with the commit hash; a restore guide is never deleted.
- The state of a piece of work lives in one place (its list row or status file); a design document points to it, and the merge flips it.
- A dated spec or note starts with two lines under its title: `Status: design|building|built|dropped|history` and
  `Now described in: <paths>`. A finished one moves to the archive in the merge that finishes it.
- **`docs/` is the charter** (user 2026-12-17): the rules, intents and specs of the whole project. A subject's own material lives with the
  subject, not in `docs/`.
- **A family of members** (user 2026-12-17). A subject with several members of one kind (a game's machines) gets its own folder at the
  project root, subject first, never under a folder of one kind (`machines/`, not `art/machines/`): `<family>/README.md` holds only the
  rules every member follows and a routing table, one row per member; each member is one folder `<family>/<id>/` holding everything of
  that member (`README.md` with its record and decisions, its models, textures, animations and sources). Anything true of only one member
  (its mechanism, its approved figures, an example taken from it) lives in that member's folder; the shared README only links to it.
  Shared runtime code stays where the project keeps code; a subject with one member stays where its kind lives. Why: one machine was
  spread over four places (model, record, Blender source, briefs) and the machine guide put the Jester's own actions in its common event
  table (2026-12-17).
- **A member's README is its current state** (user 2026-12-17): what is approved, what is missing, its own answers and decisions. How it
  was made (history, old measurements, the concepts, captures and videos used while making it) is not in it: once the member is approved,
  the approved piece is the reference for any rework and those inputs leave the README (history worth a record goes to the archive). Only
  an unapproved member links its live inputs.
- Read the row of the project's documentation router before you start a task. A kind of work with no row: add the row in the same commit.
- What stays open after a branch: a defect that is wrong in the code or data today is a line of the backlog's "Known defects"; an idea or a
  deferred decision is a backlog line with its trigger; unfinished work of a branch is that branch's handoff file. Never one shared handoff
  file.
- Folder layout of a project: `docs/Backlog.md`, `docs/intent/`, `docs/specs/`, `docs/notes/`, `docs/plans/`, `docs/archive/`,
  `docs/handoffs/`; ignored: `.claude/worktrees/` (old worktrees), `.herd/`.
- The docs check (the project's command, or by hand with grep before a merge when it has none) finds: a dead path, a number in a document
  that disagrees with the code, a missing or wrong `Status:` line, a handoff file left in the tree, the state of a piece inside a rule
  document.

## Which computer (user 2026-12-14)
- The projects are worked on from more than one computer. No `AGENTS.md`, workflow or brief holds a path of one computer: it names a row of
  the computer table, `C:\CM\Projects\ComputerEnvironments.md` (one row per thing, one column per computer); a project's own rows live in
  the project's table.
- Fixed paths, the same everywhere, come first: projects `C:\CM\Projects\<project>` (worktrees
  `C:\CM\Projects\.worktrees\<project>\<name>`), tools `C:\CM\Tools\`, your outputs `D:\CM\<project>\<topic>\<set>\` (`CM_OUTPUTS`; "Outputs"), the
  user's captures `D:\CM\Captures\` (`CM_CAPTURES`).
- Before you use a path or tool that differs between computers, run `hostname` and take that host's column. A `?` cell or an unknown host:
  ask the user, then write the answer there in the same session, with the date. Never guess a path; never write a secret, a token or a share
  link into the table.
- The table also says what the machine is and what runs differently on it (no backend, a locked session that draws no window): read that
  part before a run that depends on it.
- A new computer: clone the Projects repo to `C:\CM\Projects`, run `python tools/setup.py`; `--check` exits 2 and lists what is missing.

## Model usage (user 2026-12-14)
- Plans: Claude $100, Codex $200 a month, both flat: a job costs weekly limit, not money.
- All art and sound (effects, shaders, textures, 3D and Blender, cosmetic modelling, sound) and every generated image: Codex, images with
  Codex `imagegen`; Recraft is no longer used. The effort follows the job (user 2026-12-16): a new model, a shape rework that must follow a
  concept and new looks: `gpt-6.3-astra` at `xhigh`; animation, and a small fix whose result is already decided (remove or cover a
  part, re-export, re-import, recapture): `gpt-6.3-astra` at `high`; a step that needs no eye at all (a comparison sheet, a resize, a
  file move): `gpt-6.2-sol` at `medium`. Why: a socket and gear removal ran at `xhigh` across nine models (2026-12-16); animation moved
  to `high` by the user's word the same day.
- Everything else goes to Claude first: Opus (`claude-opus-5-6`, user 2026-12-22) for design and for hard, performance-sensitive or important code; Sonnet
  (`claude-sonnet-5-5`) for the rest; Fable only on the user's word (below).
- When Claude's limit is hit, the same job goes to Codex by the table below. The signal is a worker that stops on a limit message: the
  orchestrator relaunches the same brief on the Codex model. When the Claude orchestrator itself hits the limit, the user starts Codex.
- Either vendor's orchestrator delegates to either vendor.
- Review and critique (code review, design review) go to the other vendor than the maker; the reviewer gets the diff or the captures,
  never the maker's verdict. **Art critique is Codex only** (`gpt-6.3-astra` at `high`), even when Codex built it: Claude never critiques
  art or gives a look verdict (user 2026-12-21: a Claude critic misread a target's warm iron as grey and a Claude orchestrator reported
  "close" from statistics while the close-ups were plainly unlike the target).
- Who does a delegated job: in a herdr session an hc worker in its own terminal ("Orchestrator sessions"); outside herdr an in-process
  subagent (Claude's Agent tool). A worker's model is always named at launch, never left to the default. Launch lines (Git Bash):
  ```
  hc run --bg --name <n> --cwd "<worktree>" --label role=worker -- claude --dangerously-skip-permissions --model <model> --effort <effort> "Read <brief> and do it."
  hc run --bg --name <n> --cwd "<worktree>" --label role=worker -- codex --no-daemon --dangerously-bypass-approvals-and-sandbox -m <model> -c model_reasoning_effort=<effort> "Read <brief> and do it."
  ```
A Codex worker is interactive, never `codex exec`, and bypasses approvals and the sandbox like a Claude worker: workers write outside the
worktree (`D:\CM\<project>`), use the network and ports, and nobody answers an approval request. It gets its rules from `AGENTS.md` and the
brief only.
- The orchestrator's model is the launch default: Claude `"model": "opus"` in `~/.claude/settings.json`; Codex `gpt-6.2-sol` at `high` in
  `~/.codex/config.toml` (set by `tools/setup.py`).
- Fable (`claude-fable-5-2`) and the Codex efforts `max`, `ultra` and `persistent` only when the user's own words for that task say so;
  never on your own judgment, never "from now on X goes to Fable": suggest it and wait for the yes.
- **Fable leads, it does not do everything** (user 2026-12-08): when the user names Fable for a task, the Fable worker is the lead of that
  task, not the only hand. It hands the parts a cheaper model fits (code, data, mockups, captures, tests, doc edits, mechanical lookups) to
  the models above, each in its own hc child terminal under it.
- **The reason stays with the named model** (user 2026-12-08): the part of the task that is the reason the user named a model or an effort
  runs on that model at that effort; only parts outside that reason go down. For a feasibility check or a design the reason is the reading,
  the analysis and the judgement the verdict rests on, not only the final verdict; for a critique, looking at the result itself. Never judge
  from a child's summary of what it read. The brief names the reason and the parts that may go down ("Fable leads; it does <reason> itself;
  it may delegate only <parts>"); a named effort is passed to that terminal only (Claude `--effort <level>`, Codex
  `-c model_reasoning_effort=<level>`): a lead picks its children's effort itself, at most `xhigh`.
- Source: `docs/notes/2026-12-14-model-usage.md` (2026-12-14; a third-party index, not measured on these projects). Change a line when a
  real job shows otherwise, and write the date and the job beside it.

| Claude model | Codex fallback (effort) |
|---|---|
| Fable | `gpt-6.3-astra` (high) |
| Opus | `gpt-6.2-sol` (high) |
| Sonnet | `gpt-6.2-sol` (medium) |
| Haiku | `gpt-6.1-terra` (medium) |

Trial 2026-12-14 (party-runner Backlog C# fixes 1 and 2, same brief): Opus high 25 min and `gpt-6.2-sol` high 27 min; both correct,
both found the brief's wrong claim, both passed build, `FILTER=Net/` and `TIER=fast`; Sol's diff was the simpler one and was merged. Codex
weekly limit after it: 1%. The Opus -> Sol row holds.

## Orchestrator sessions (herdr; user 2026-12-04)
- The session started first in a herdr terminal (Claude or Codex, no hc parent) is the orchestrator: it briefs, verifies, reports and
  merges (a worker's result into its topic branch on its own, the topic branch into the main branch after the user's yes; user 2026-12-16);
  it does not do the work. Every implementation, analysis, review, art or Fable job runs in its own hc terminal (one pane each, so the user
  can watch it), never in an in-process subagent. It does a small job itself only after it asks the user once and gets a yes. A session
  started by an hc parent is a worker: it does only its brief and the follow-ups its parent sends, in its worktree, never merges (but its
  topic branch into its own when the parent says so) or pushes, and reports to its parent.
- The detail is the role text (`C:\CM\Projects\harness\plugin\herdr\`: `orchestrator.md`, `worker.md`), the same on every computer and in
  every project.
- A brief is a file (`<main checkout>/.herd/<name>.brief.md`): the worker role text, the goal, the worker's model and effort, the files it
  may touch, the done criterion, the check command, the report path, and every line this file requires in a brief (a draft: "no tests until
  the user confirms; build must compile; report with the run command"; away mode: no command that raises a permission prompt; a run that
  measures: the conditions of "Measurements").
- One topic = one orchestrator branch `orch/<topic>` and its worktree; every worker branch and worktree of the topic starts from it, one
  per worker; a follow-up goes to a live worker (`hc send`) unless the user asks for parallel work (user 2026-12-16; detail:
  `orchestrator.md`).
- Verify from the report file and the worktree's diff, and re-run the check yourself; never accept a worker's own verdict unread.

## Branches and merging (user 2026-12-14)
- Finished work goes into the project's main branch only after asking the user and getting a yes: report the branch, its test result and
  what it brings in, then ask. A merge permission the user gives in a conversation ("완료된건 바로바로 머지해도 돼") holds until that conversation ends:
  merge only what passed the merge gate on the merged result, and never push. In a herdr session the question is asked once per topic,
  for its topic branch; a worker's branch goes into the topic branch by the orchestrator alone, after it re-ran the check (user
  2026-12-16; `orchestrator.md`).
- Never ask the user whether to push: the user pushes the main branch themselves (user 2026-11-21); report the commit hashes once. A work
  branch is pushed without asking where a rule says so (an unfinished branch with its handoff); away mode pushes as
  `C:\CM\Projects\docs\away-mode.md` says.
- One branch per piece of work, kept short. Branches that can affect each other (shared code, flags, data other branches read) land one at a
  time: merge the first, merge the new main branch into the next, re-run its merge gate, then ask for its merge; propose the order (what the
  others depend on first). A docs-only branch needs no re-gate.
- Shared code a parallel piece needs is changed on a branch of its own and merged before the workers that need it start. A worker that finds
  a shared piece missing or broken stops and reports it; it never makes a private copy. A shared file is never taken whole from a work
  branch (that drops the lines the main branch gained meanwhile): open the main branch's version and add the lines.
- Before you ask to merge, make the documents true ("Documents") and run the docs check; the merge report lists the documents you changed.
- A branch that merges leaves no handoff file. One that stops unfinished commits `<handoff folder>/<branch, "/" as "-">.md` on that branch
  (what is done; what is left, as exact next steps with paths and run commands; what is blocked and on whom; which gate ran or did not),
  pushes the branch and does not merge.
- **Where worktrees live** (user 2026-12-14). Every worktree of every project is `C:\CM\Projects\.worktrees\<project>\<name>` (the
  Projects repo's own: `<project>` = `projects`), made with `git worktree add C:/CM/Projects/.worktrees/<project>/<name> -b <branch>` or
  the project's worktree tool; never inside a checkout. Why: Codex reads every `AGENTS.md` from `C:\CM\Projects` down to its folder, so a
  worktree inside the project loaded the main checkout's `AGENTS.md` and its own (the rules came twice; a rule branch loaded old and new).
  Make them with `git worktree add`; never Claude's built-in worktree feature (`claude --worktree`, EnterWorktree, Agent
  `isolation: "worktree"`): it puts them in `<repo>/.claude/worktrees/` and no setting moves it (user 2026-12-14).
- **Worktrees.** A worktree whose work is merged is removed in the same turn as the merge, with the project's cleanup tool when it has one,
  else `git worktree remove` and `git branch -d`; a branch merged into the local main branch is removable without a push. Never `--force` or
  `-D`, never the main checkout or a remote branch, never one that holds unmerged work or is not yours (name it to the user instead). Before
  you start a topic (outside herdr: create a worktree) and on "worktree 정리": list the removable ones, remove them after the user's yes
  (user 2026-12-16).
- **Topic worktrees** (user 2026-12-16). The orchestrator removes a worker's worktree and branch without asking once it accepted the result
  and plans no follow-up for it, a worker that never committed included. The one exception to "never `--force` or `-D`": the worktree and
  branch of a worker of its own open topic whose result it rejected, after pushing that branch (`git push -u origin <topic>/<name>`) so it
  can be restored; a branch with no commits beyond `orch/<topic>` needs no push (user 2026-12-16). A topic's merge into the main branch
  leaves none of its worktrees, its own included.
- Two sessions never share a worktree. Parallel agents never use `git stash`: all worktrees share one stash (Codex gets no warning of it).
  Heavy runs (a full build, an import, a test suite) take turns on one computer: look at the running processes and the free memory first,
  and do not start beside another session's heavy run.
- **Away mode** ("자리 비울거야"): finish the whole task without asking, including the merge and the push, by `C:\CM\Projects\docs\away-mode.md`.
  Still never: force-push, rewrite published history, delete what is not yours or holds unmerged or unpushed work, drop the user's
  uncommitted changes, or issue a command that raises a permission prompt (it stalls the run until the user is back). Every brief in away
  mode says so.

## Work order for drafts: feel first, tests after the user's confirm (user 2026-12-14)
- A new piece the user judges by hand or eye (a gameplay piece, a mechanic, a screen, a tool's interaction, a look) is built in this order:
  (1) a rough **usable** version whose only check is a clean build; (2) show it to the user with the run command; (3) the user tries it and
  decides keep / change / discard; (4) **only after the user's confirm** the tests, measurements against a threshold and tight checks start.
- Until the confirm: no test-first, no suites, no bot passes, no gates, no card or spec polishing beyond what the build needs. Keep a short
  "Tests owed" list (names and why) in the piece's notes instead. A test that breaks because of the draft is listed, not fixed.
- Why: the user judges feel by hand and may throw the draft away after one try. This overrides every "test-first" or "self-check first" line
  of a workflow, plan or skill while a piece is a draft; the merge gate applies unchanged once the user has confirmed.

## Tests (user 2026-12-14)
- When: a draft gets no test. After the user's confirm: the piece's own invariants and failure path, plus its row in every family contract
  it belongs to. A bug fix: one regression test, named after the symptom, at the lowest layer that reproduces it, in the same commit. A
  change to shared machinery: extend the contract or table that covers it first, then delete the per-instance copies it makes redundant, in
  the same commit. A balance or content change never edits a test; a red test is never edited to pass. A spike, a measurement or a print is
  never a test (a measurement may run before the user's confirm).
- How: one rule, one test, one layer (the class that owns the rule gets the test; a wiring test asserts only that the value arrives). A rule
  shared by a family is one contract test that finds its members by scan, so a new member costs no test code; its table has a guard both
  ways. Assert behaviour or relations with numbers read from the definition or symbol, never a value copied from data, a document or a count
  of content. A loop over "every X" asserts its set is not empty and is fed one bad made-up member, so it is proven to bite. Fixtures are
  built in code; time is stepped, never waited.
- Running: the smallest run that covers the change while working; the project's end-of-task run; the merge gate on the merged result. What
  counts as a pass: "Reporting finished work". A selection of zero tests is a failure. The report says which run was made and why. A skip
  list stays short, each line with its reason and date.

## Launching programs and windows (user 2026-12-14)
- Windowed runs the work itself needs (captures, bake tools, an editor, a window for a check) may be started without asking, several at once
  when that is faster. That is a permission for the session that does the work: an orchestrator hands the run to a worker. A window for the
  user to use or play opens only on the user's word ("쉘로 실행", "창 띄워", "보여줘"): at a hand-over give the run line and wait.
- Close every process you start; never leave an editor open on a project another run is importing or building.
- Never use a program's default port for a run (the project names it): pick a free one each launch (a random port in 48000-58999 that
  nothing listens on, checked first), pass it, and say which port.
- "쉘로 실행": launch in the background, in the worktree or checkout the current work lives in, on the scene or program that tests the current
  work directly, chosen by you from the project's run lines; say what you picked and with which arguments. gdh: the global file.

## Shell scripts and outside material
- Never write `rm ... $VAR/...` with an unquoted variable: write `rm -f "${VAR:?}"/*.png` or `rm -rf "${OUT:?}"` (quoted; `:?` stops the
  command when the variable is empty or unset, so it never deletes the wrong folder). (The unquoted form raised a permission prompt every
  time; user 2026-12-14.)
- **Outputs** (user 2026-12-14, lifecycle 2026-12-17). Captures, renders and other output that is not the piece itself go under
  `D:\CM\<project>\<topic>\<set>\`, made with `mkdir -p`, never into the repo's tracked files. `<project>` is the repo folder's name
  (never a game title or a worktree prefix); `<topic>` is the orchestrator's topic branch without `orch/` (outside herdr: the work
  branch, `/` as `-`); `<set>` starts with the date (`<yyyy-mm-dd>-<what>`). The topic folder lives as long as the topic: when the
  topic is merged into the main branch (or dropped), the orchestrator (1) commits into the project what the project really uses, (2) moves
  to `D:\CM\Archive\<project>\<topic>\` only what an unfinished piece still needs (an unapproved member's live input) with one
  `README.txt` line per set (why, which commit), fixing the links to it, and (3) deletes the topic folder without asking. A topic stopped
  with a handoff keeps its folder. What a command can make again is never archived: the command is written down. Why: 113 output sets,
  139 GB, piled up under three names for one game with no owner (2026-12-17).
- Material from the web (user 2026-12-14): what is committed or shipped (a texture, sound or code copied in) only under CC0 or MIT, with its
  source in the report; material only looked at or learned from (references, examples, sounds for analysis) has no limit and is never
  committed.

## Measurements (user 2026-12-05)
- Every number from a run states its conditions: the frame rate the run reached (median and worst) where one applies, what else loaded the
  machine (other runs, builds, sessions), the build kind, and what was left out. A run on a busy machine, or one below the rate it should
  reach, is not evidence: run it again on a quiet machine and report which runs were discarded and why. Two variants side by side in one run
  still hold for their difference, not for the absolute numbers.

## Visual work (looks, art, effects, layouts; binding for Codex art workers too)
- Start from pictures: collect reference images first (the user's own first), say what is taken from each (shape, composition) and what is
  not (rendering style), and hand them to the builder and the critic as files (user 2026-12-09).
- **The project holds the editable source** (user 2026-12-17). Every shipped model, rig or animation has its editable source in the
  project beside it (a member's `source/`, `.blend` through LFS), committed in the same commit as the export it produced, with external
  files packed or in the repo so it opens on any computer. Output folders hold only snapshots and captures; a source that lives only
  there is lost when the topic's outputs are deleted. A record names its source and what it reproduces. Why: five machines' only
  `.blend` files sat in 100 GB of output sets due for deletion, and a GLB re-imported into Blender is triangulated, with modifiers
  applied and rig controls gone (2026-12-17).
- **A model file holds no texture** (user 2026-12-17). A shipped model (`.glb`, `.fbx`) holds shape, UVs, rig, clips and material
  slot names only: no embedded image and no image path. Which textures a slot uses lives in the engine's own small text files (Godot: a
  material `.tres` per slot, bound in the model's `.import`); a texture moved, renamed, shared or deduplicated changes only those files.
  The model file changes only when its shape, rig or clips change. Why: image paths written inside the GLBs made every texture move
  rewrite six models, 262 MB of LFS in one push (2026-12-17).
- **Art skills carry their references** (user 2026-12-17). Art is modeling, rigging and animation, images and concepts, effects and
  shaders, UI art. A project skill for a kind of art work has a `references/` folder holding the reference pictures every job of that
  kind shares, and an index file (one row per picture: what it shows, its status, what to take from it and what not). Pictures in the
  repo are curated: one combined sheet, or only the pictures really needed, all made under the same conditions where they are compared;
  never a loose pile. `references/` is split by the phase that reads it (one subfolder per phase of the skill's flow, e.g. concept, seat,
  model), one sheet per phase and condition; motion is never a picture: a motion reference names the approved clips and the command that
  plays them (user 2026-12-17); the index says which phase reads which sheet, and a picture two phases need lives in
  one of them and is linked from the other, never copied. Only approved or current pieces go in; an unapproved member is labelled as a
  candidate. The index records each picture's source (member, model hash, clip and time) and the command that captures that one picture
  again under the sheet's conditions. A member's own reference belongs to that member's folder ("A family of members"). An agent that
  uses such a skill says so in its first reply or report: the skill's name and that it opened its `references/` (which pictures). Why: an
  art skill was made without its references and the user had to direct it by hand (2026-12-17). Keeping references current: "Skill
  development".
- A shape or look asked for in words: look at the user's newest captures (the root of `D:\CM\Captures\`; they often draw it there), then
  confirm the shape with a quick sketch or a named reference before you build; a mass assembled from parts needs a composition picture the
  user approved, and parts are placed by it, never by a rule or a random fill (user 2026-11-24, 2026-12-10).
- A concept or a picture is always a generated image (Codex `imagegen`), whether or not the user says the word; source images a piece needs
  (textures, noise, decals, masks) may be made at any time (user 2026-12-14).
- Concept prompts carry the look and one idea per image, no rules or measurements; variety comes from a batch of 16-24 that the user culls
  by eye. Rules enter only after a pick (user 2026-12-11).
- The builder looks at the result itself, in the real program from the real camera, before it reports it. Judge the whole look first, side
  by side with today's version and the reference, at the close-ups as well as the wide view ("would the user say this looks like the
  reference?"); listed defects and metrics come second: matching averages is no evidence of a matching look (user 2026-12-01,
  2026-12-21). A Claude orchestrator shows the pictures and the Codex critic's verdict, never its own look verdict ("Model usage").
- "No worse than before" is not enough: judge the result absolutely, in every real use it has. A known defect that stays is reported to the
  user as a decision, never buried under "remaining limits" (user 2026-12-01).
- A review loop is builder, captures, critic; the critic is a Codex `gpt-6.3-astra` `high` worker ("Model usage"). The critic judges only the
  captures, the reference and the brief's checklist; it never edits and never trusts the builder's own verdict. Send the user each round's
  pictures before the critic runs, then continue: continuing is the default, and a comment that arrives later goes into the next round (user
  2026-12-11).
- After the second failed round of a placement or look job, stop building: write a plan, prove each part with one still from the real
  camera, name the real fix and its cost where nothing works, commit the work in progress and wait for the go (user 2026-12-06).
- "더 퀄리티 있게" on a version the user liked means polish inside its structure (the same beats, order and length); redesign only on an explicit
  word. A blind critic checks craft, not whether the user reads the story: show a storyboard first (user 2026-12-05).
- A detail that failed once against a reference: measure it in the reference and give the builder the table and a way to print the same
  table for its result, instead of rules read by eye (rules read by eye failed against a reference, 2026-12-12).

## Skill development (user 2026-12-17)
A project skill gets better each time it is used and never grows past its budget. The writer of a skill change is never the agent
using it at that moment.
- **Note, do not edit.** An agent that used a skill ends its report with a "Skill notes" section, only for: a correction the user made, a
  step the skill had wrong or missing that cost it time, a mistake made twice. Not for what went well, and not for a fact of one member
  (that goes to the member's folder). The orchestrator appends the notes to the skill's `INBOX.md`; the skill itself stays unchanged.
- **Fold at the topic merge.** Before it asks to merge a topic into the main branch, the orchestrator folds the inboxes of the skills the
  topic used: a note enters the skill only if it is a user's correction or came up twice. It rewrites or replaces an existing line before
  it adds one; a fact of one member or one case goes to that member or to the skill's references, never into `SKILL.md`. `SKILL.md`
  stays at or under 60 lines: over it, merge or move lines out first. A folded note leaves the inbox. The merge report shows the skill
  changes, and the user's yes to the topic merge covers them.
- **Prune.** At each fold, mark the lines the topic's jobs never needed; a line marked at two folds in a row is removed.
- **References** are pictures, not notes: they go stale when the piece they show changes. The user checks them by hand from time to
  time ("레퍼런스 점검": list the pictures whose recorded source no longer matches the current piece, with the command to recapture
  each). A stale picture is recaptured alone under its sheet's conditions and the sheet reassembled under the same file name (git keeps
  the old one); a new sheet or a changed condition only on the user's word, and then every picture of that sheet is recaptured.
- Why: skills were fixed only when the user directed it by hand, and a skill that takes every note grows until nobody reads it
  (2026-12-17).

## Godot projects (only when the project is one)
- After adding or merging changed assets, run a headless `--import` in that checkout before you launch: a plain launch keeps the old import
  cache and shows the old asset (user 2026-12-02). A fresh clone or worktree builds and imports once before any other run.
- Judge visual checks from Movie Maker captures (`--write-movie <dir>/f.png --fixed-fps N`) and record the verdict (user 2026-12-14).
- Before you write or review runtime code of a Godot .NET project, read `C:\CM\Projects\docs\godot-dotnet-performance.md` (user 2026-12-14).
