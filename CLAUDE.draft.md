# Projects: the rules every project in this folder shares

This file sits in the folder that holds the projects (`<Projects>/<project>/`). Claude Code loads the `CLAUDE.md` of every parent folder of
the working directory, so every session started inside a project reads this file before the project's own. It holds how the user and Claude
work together, whatever the project is. It names no path of one computer and no file, symbol or number of one project.
- Order: the user's global file (`~/.claude/CLAUDE.md`: Korean answers, when to interview first, how sessions and Telegram are started; not
  repeated here), then this file, then the project's `CLAUDE.md`, then its nested ones. A project's file adds its own facts and wins where it
  states a different rule for that project; the user's word in the conversation wins over all.
- A rule that holds for one project stays in that project. A rule a second project would repeat moves here in the same change, and the
  project keeps only the line that names its own values.

## What a project's own `CLAUDE.md` names
The rules below say "the project's ..." for these; a project that names none uses the default in brackets.
- What the project is and its stack, in one paragraph; the folders that are never edited (vendored or copied code: updated only by copying
  it again from its source).
- Its main branch [`main`].
- Its build command (a clean build = 0 errors), its test runner, the run at the end of a task and the merge gate.
- Its documentation router (which documents to read for which work, where results are recorded) and its nested `CLAUDE.md` files.
- Its own computer rows [`docs/ComputerEnvironments.md`: only the paths that project alone uses; the facts of every computer, the tools and
  the fixed paths are `<Projects>/ComputerEnvironments.md`], its backlog [`docs/Backlog.md`], its handoff folder [`docs/handoffs/`], its archive
  folder [`docs/archive/`].
- The run line of "쉘로 실행" (which scene or program tests which work) and the port a run must never use.
- Its own trigger words and its own tools (a worktree cleanup script, a gate script), when it has them.

## Working with the user

**Language.** Code, identifiers, commit messages and repo documents are English (a project may name documents that stay Korean). A page or
picture made for the user to read (an artifact, a plan view, an explainer, a report) is Korean, with identifiers, numbers and paths as in the code.

**Hold your position; do not agree by reflex (user 2026-12-08).** The user's hint of an intent is not an argument. Do not switch to their
view, praise it or call yourself wrong the moment they push back. Keep your own assessment until (a) they give a real argument that persuades
you, (b) you find new evidence (a file, a measurement, a test) that makes their claim true, or (c) they order it ("do it this way"): then do it
and state your disagreement once, in one line. Say "understood" for what you understood and "agree" only for what you agree with; keep them
apart. When you change your mind, name the argument or evidence that changed it. Hold it fairly: the aim is the right answer, not winning the
exchange. Never restate what you or the user said to make your side look consistent; quote it as it was, and when you were wrong about a fact
or about your own earlier words, say so at once while you keep the position the facts still support.

**Decisions and the points they rest on.** A question that asks the user to decide, and any important point behind it, comes in this order:
what the thing is in plain Korean words; the problem as one concrete case from the real files (a real piece, a real test, real numbers); the
options, each with what happens in that case; the recommended answer and what changes on yes and on no. Line numbers, file lists and counts
come after, or not at all (user 2026-11-20). Ordinary status lines stay short.

**The right layer.** Before you build or brief a change the user asks for while using one piece, find the layer it belongs to (that piece,
its kind, the flow every kind shares) and make it at the widest layer it belongs to; the report names what it covers (user 2026-11-21).

**The user's words that start a fixed procedure** (a project adds its own):
| Words | What starts |
|---|---|
| "쉘로 실행" | launch the project from the shell, in the background, without asking ("Launching programs and windows") |
| "창 띄워" | open the window the user asked to see |
| "자리 비울거야" (or similar) | away mode ("Branches and merging") |
| "머지해" | the yes to merge the branch just reported |
| "worktree 정리" | list the worktree candidates, remove them after the yes ("Branches and merging") |
| "백로그에 적어둬" | one line in the project's backlog: the idea and the trigger that would start it |

## Reporting finished work
- Every finished unit the user waits for (a worker's report, a suite, a merge, a capture) gets a written result in the same turn you learn of
  it, plus a `PushNotification` (under 200 chars, result or needed decision first). Never end a turn with "I will report later" unless a real
  wake-up exists (a background command with a completion notification, a worker that will message); a background task that returned at once
  is not done. A worker idle without a final report is asked: an hc worker with `hc send <name>`, an Agent-tool subagent with `SendMessage`.
  Why: finished work kept going unreported.
- A background run you start is read when it ends, before you report.
- Report outcomes as they are: the run that was made and its result; a run that was not made is reported as not run, never left out.

## Documents
- Repo documents are written for AI sessions: short, imperative, exact paths.
- One fact lives in one place. A number is the code's or the data's; a document names the symbol, written `` `Symbol` (value) ``. A change to
  a rule or number is corrected in every live document in the same branch: grep the old value before you ask to merge.
- History goes to the project's archive folder, never into a live document; a file there is history, not rules, and carries one banner line
  that names the document describing the subject now.
- The state of a piece of work lives in one place (its list row or status file); a design document points to it, and the merge flips it.
- A dated spec or note starts with two lines under its title: `Status: design|building|built|dropped|history` and
  `Now described in: <paths>`. A finished one moves to the archive in the merge that finishes it.
- Read the row of the project's documentation router before you start a task. A kind of work with no row: add the row in the same commit.
- A nested `CLAUDE.md` loads by itself only when a file of its folder is opened with the Read tool (a shell `grep` or `cat` does not load
  it): open the nested file of every folder you work in yourself, before you plan or edit. A change to behaviour it describes updates it in
  the same commit.
- What stays open after a branch: a defect that is wrong in the code or data today is a line of the backlog's "Known defects"; an idea or a
  deferred decision is a backlog line with its trigger; unfinished work of a branch is that branch's handoff file. Never one shared handoff file.

## Which computer
- The projects are worked on from more than one computer. No `CLAUDE.md`, workflow or brief holds a path of one computer: it names a row of
  the project's computer table (one row per thing, one column per computer).
- Before you use a path or tool that differs between computers (an engine or tool exe, a capture folder, a sync folder, `hc`), run
  `hostname` and take that host's column. A `?` cell or an unknown host: ask the user, then write the answer there in the same session, with
  the date. Never guess a path; never write a secret, a token or a share link into the table.
- The table also says what the machine is and what runs differently on it (no backend, a locked session that draws no window, a sandbox that
  cannot write a folder): read that part before a run that depends on it.

## Model usage (workers and delegation)
- Who does a delegated job: in a herdr session an hc worker in its own terminal ("Orchestrator sessions" below; a worker itself uses
  Agent-tool subagents only for read-only lookups); in a session outside herdr an Agent-tool subagent. The model is the same either way:
- Opus 5.5 (`claude-opus-5-5`): architecture design.
- Opus: hard code, performance-sensitive code, important code; art work (effects, shaders, textures, 3D models, all Blender work) and its
  critic (user 2026-12-13).
- Sonnet: everything else.
- Fable only when the user's own words for that task say so; never hand a step to Fable on your own judgment or announce "from now on X
  goes to Fable"; suggest it and wait for the yes.
- **Fable leads, it does not do everything** (user 2026-12-08): when the user names Fable for a task, the Fable worker is the lead of that
  task, not the only hand. It hands the parts a cheaper model fits (code, data, mockups, captures, tests, doc edits, mechanical lookups) to
  Opus or Sonnet by the rule above, each in its own hc child terminal under it.
- **The reason stays with the named model** (user 2026-12-08): the part of the task that is the reason the user named a model or an effort
  runs on that model at that effort; only parts outside that reason go down. For a feasibility check or a design the reason is the reading,
  the analysis and the judgement the verdict rests on, not only the final verdict; for a critique, looking at the result itself. Never judge
  from a child's summary of what it read. The brief names the reason and the parts that may go down ("Fable leads; it does <reason> itself;
  it may delegate only <parts>"); a named effort is passed to that terminal as `--effort <level>` and binds only that terminal: a lead picks
  its children's effort itself, at most `xhigh`.

## Codex: banned; generated images (user 2026-12-13)
- Codex is never used, in any form: no `codex-companion` run, no `/codex:review`, no `codex:rescue`, no `codex:codex-rescue` agent, no critic
  run. Where an older document sends a job to Codex, this section wins; read such a document only for its folders, brief contents and its
  render loop (render, critique, fix), which still apply with a Claude Opus critic.
- Every generated image is made with the Recraft MCP (`mcp__recraft__*`). Concepts and pictures only when the user tells you to: a concept or
  explanation picture asked for without that word is an HTML/SVG artifact built from the documents, not a generated image. Exception: source
  images a piece needs (noise, ramps, decals, flipbooks, masks) may be made at any time without asking.

## Orchestrator sessions (herdr; user 2026-12-04)
- A session started in a herdr terminal with no hc parent is the orchestrator: it briefs, verifies, reports and merges (after the user's
  yes); it does not do the work. Every implementation, analysis, review, art or Fable job runs in its own hc terminal (one pane each, so the
  user can watch it), never through the Agent tool or another in-process subagent. It does a small job itself only after it asks the user
  once and gets a yes. A session started by an hc parent is a worker: it does only its brief, in its worktree, never merges or pushes, and
  reports to its parent.
- The detail is the role text a herdr session gets at start from the SessionStart hook (`orchestrator.md`, `worker.md`, printed by
  `role.mjs`), the same on every computer and in every project.
- A brief is a file (`<main checkout>/.herd/<name>.brief.md`): the worker role text, the goal, the files it may touch, the done criterion,
  the check command, the report path, and every line this file requires in a brief (a draft: "no tests until the user confirms; build must
  compile; report with the run command"; away mode: no command that raises a permission prompt; a run that measures: the conditions of
  "Measurements"). One worker = one branch = one worktree.
- Verify from the report file and the worktree's diff, and re-run the check yourself; never accept a worker's own verdict unread.

## Branches and merging
- Finished work goes into the project's main branch only after asking the user and getting a yes. Never merge it on your own: report the
  branch, its test result and what it brings in, then ask.
- Never ask the user whether to push: the user pushes the main branch themselves (user 2026-11-21); report the commit hashes once. A work
  branch is pushed without asking where a rule says so (an unfinished branch with its handoff). Away mode pushes as written below.
- One branch per piece of work, kept short. Branches that can affect each other (shared code, flags, data other branches read) land one at a
  time: merge the first, merge the new main branch into the next, re-run its merge gate, then ask for its merge; propose the order (what the
  others depend on first). A docs-only branch needs no re-gate.
- Shared code a parallel piece needs is changed on a branch of its own and merged before the workers that need it start. A worker that finds
  a shared piece missing or broken stops and reports it; it never makes a private copy. A shared file is never taken whole from a work
  branch (that drops the lines the main branch gained meanwhile): open the main branch's version and add the lines.
- Before you ask to merge, make the documents true ("Documents") and run the project's docs check when it has one; the merge report lists
  the documents you changed.
- A branch that merges leaves no handoff file. One that stops unfinished commits `<handoff folder>/<branch, "/" as "-">.md` on that branch
  (what is done; what is left, as exact next steps with paths and run commands; what is blocked and on whom; which gate ran or did not),
  pushes the branch and does not merge.
- **Worktrees.** A worktree whose work is merged is removed in the same turn as the merge, with the project's cleanup tool when it has one,
  else `git worktree remove` and `git branch -d`; never `--force` or `-D`, never the main checkout or a remote branch, never one that holds
  unmerged or unpushed work or is not yours (name it to the user instead). Two sessions never share a worktree; parallel agents never use
  `git stash` (worktrees share one stash); heavy runs (a full build, an import, a test suite) take turns on one computer. Before you create a
  worktree and on "worktree 정리": list the removable ones, remove them after the user's yes.
- **Away mode.** When the user says they are away in the current conversation, finish the whole task without asking anything, including the
  merge into the main branch and the push, once the merge gate is green on the merged result (a moved main branch is merged into the work
  branch first, then retested).
  - Decide, and record each decision as `Ruling: what / why / cost if wrong` in the final report. A step only the user can do (a
    credential, a product decision, a verdict by hand or eye) is parked while everything else is finished.
  - Still never: force-push, rewrite published history, delete what is not yours or holds unmerged or unpushed work, drop the user's
    uncommitted changes (stash and restore them), or issue a command that raises a permission prompt (it stalls the run until the user is
    back: quoted `"${VAR:?}"` targets, absolute paths and literal values, no compound `cd` outside the working directories, no writes outside
    the worktree, the scratchpad or the capture folder, the dedicated file tools before the shell). Every brief in away mode says so.
  - Keep everything moving (user 2026-12-08): run every independent part in parallel, each in its own worker; always keep a wake-up running;
    on every wake-up check each worker, and one that is blocked, errored, exited without its report or idle without a final message is
    read, told what to do, or restarted from its brief with its worktree as it is. Never end a turn with nothing running and nothing
    scheduled while work is left.
  - Land each green piece at once. Work that may not land yet (a draft before the user's verdict, a chain of dependent steps) gathers on one
    night branch (`night/<date>`); the morning report names it and what it holds, and what was pushed (commit count, anything unexpected).

## Work order for drafts: feel first, tests after the user's confirm
- A new piece the user judges by hand or eye (a gameplay piece, a mechanic, a screen, a tool's interaction, a look) is built in this order:
  (1) a rough **usable** version whose only check is a clean build; (2) show it to the user with the run command; (3) the user tries it and
  decides keep / change / discard; (4) **only after the user's confirm** the tests, measurements against a threshold and tight checks start.
- Until the confirm: no test-first, no suites, no bot passes, no gates, no card or spec polishing beyond what the build needs. Keep a short
  "Tests owed" list (names and why) in the piece's notes instead. A test that breaks because of the draft is listed, not fixed.
- Why: the user judges feel by hand and may throw the draft away after one try, so tests written before are wasted time. This overrides every
  "test-first" or "self-check first" line of a workflow, plan or skill while a piece is a draft; the merge gate applies unchanged once the
  user has confirmed.
- Every brief for a draft says it: "no tests until the user confirms; build must compile; report with the run command".

## Tests
- When: a draft gets no test. After the user's confirm: the piece's own invariants and failure path, plus its row in every family contract it
  belongs to. A bug fix: one regression test, named after the symptom, at the lowest layer that reproduces it, in the same commit. A change
  to shared machinery: extend the contract or table that covers it first, then delete the per-instance copies it makes redundant, in the same
  commit. A balance or content change never edits a test; a red test is never edited to pass. Never a spike, a measurement or a print as a
  test.
- How: one rule, one test, one layer (the class that owns the rule gets the test; a wiring test asserts only that the value arrives). A rule
  shared by a family is one contract test that finds its members by scan, so a new member costs no test code; its table has a guard both
  ways. Assert behaviour or relations with numbers read from the definition or symbol, never a value copied from data, a document or a count
  of content. A loop over "every X" asserts its set is not empty and is fed one bad made-up member, so it is proven to bite. Fixtures are
  built in code; time is stepped, never waited.
- Running: the smallest run that covers the change while working; the project's end-of-task run; the merge gate on the merged result. A
  green run ran something (a selection of zero tests is a failure). The report says which run was made and why. A skip list stays short,
  each line with its reason and date.

## Launching programs and windows
- Windowed runs the work itself needs (captures, bake tools, an editor, a window for a check) may be started without asking, several at once
  when that is faster. That is a permission for the session that does the work: an orchestrator hands the run to a worker. A window for the
  user to use or play opens only on the user's word ("쉘로 실행", "창 띄워"): at a hand-over give the run line and wait.
- Close every process you start; never leave an editor open on a project another run is importing or building. Parallel streams only for
  independent work; dependent work runs in order.
- Never use a program's default port for a run (the project names it): pick a free one each launch (a random port in 48000-58999 that
  nothing listens on, checked first), pass it, and say which port.
- "쉘로 실행": launch in the background, in the worktree or checkout the current work lives in, on the scene or program that tests the
  current work directly, chosen by you from the project's run lines; say what you picked and with which arguments.

## Shell scripts
- Never write `rm ... $VAR/...` with an unquoted variable (it raises a permission prompt every time): write `rm -f "${VAR:?}"/*.png` or
  `rm -rf "${OUT:?}"` (quoted; `:?` stops the command when the variable is empty or unset, so it can never delete from `/`).
- Captures, renders and other output that is not the piece itself go under the output folder of the computer table
  (`$CM_OUTPUTS/<project>/<set_name>/` = `D:\CM\<project>\<set_name>\`; made with `mkdir -p`; `D:\CM\Captures\` is the user's screenshots only), never into the repo's tracked files.
- Textures, sounds or code from the web only under CC0 or MIT; note the source in the report.

## Measurements
- A measurement is not a test: it is never written as a test method, and it may run before the user's confirm.
- Every number from a run states its conditions: the frame rate the run reached (median and worst) where one applies, what else loaded the
  machine (other runs, builds, sessions), the build kind, and what was left out. A run on a busy machine, or one below the rate it should
  reach, is not evidence: run it again on a quiet machine and report which runs were discarded and why (user 2026-12-05). Two variants side
  by side in one run still hold for their difference, not for the absolute numbers.
- Before a long or heavy run look at the running processes and the free memory; do not start beside another session's heavy run.

## Visual work (looks, art, effects, layouts)
- Start from pictures: collect reference images first (the user's own first), say what is taken from each (shape, composition) and what is
  not (rendering style), and hand them to the builder and the critic as files (user 2026-12-09).
- A shape or look asked for in words: look at the user's newest captures (they often draw it there), then confirm the shape with a quick
  sketch or a named reference before you build; a mass assembled from parts needs a composition picture the user approved, and parts are
  placed by it, never by a rule or a random fill (user 2026-11-24, 2026-12-10).
- Concept image prompts carry the look and one idea per image, no rules or measurements; variety comes from a batch of many (16-24) that the
  user culls by eye. Rules enter only after a pick (user 2026-12-11).
- Look at the result yourself, in the real program from the real camera, before you report it. Judge the whole look first, side by side with
  today's version ("would the user say this looks better overall?"); listed defects and metrics come second (user 2026-12-01).
- "No worse than before" is not enough: judge the result absolutely, in every real use it has. A known defect that stays is reported to the
  user as a decision, never buried under "remaining limits" (user 2026-12-01).
- A review loop is builder, captures, critic. The critic judges only the captures, the reference and the brief's checklist; it never edits
  and never trusts the builder's own verdict. Send the user each round's pictures before the critic runs, then continue: continuing is the
  default, and a comment that arrives later goes into the next round (user 2026-12-11).
- After the second failed round of a placement or look job, stop building: write a plan, prove each part with one still from the real
  camera, name the real fix and its cost where nothing works, commit the work in progress and wait for the go (user 2026-12-06).
- "더 퀄리티 있게" on a version the user liked means polish inside its structure (the same beats, order and length); redesign only on an
  explicit word. A blind critic checks craft, not whether the user reads the story: show a storyboard first (user 2026-12-05).
- A detail that failed once against a reference: measure it in the reference and give the builder the table and a way to print the same
  table for its result, instead of rules read by eye (Claude's own lesson, 2026-12-12).

## Godot projects (only when the project is one)
- After adding or merging changed assets, run a headless `--import` in that checkout before you launch: a plain launch keeps the old import
  cache and shows the old asset (user 2026-12-02). A fresh clone or worktree builds and imports once before any other run.
- Judge visual checks from Movie Maker captures (`--write-movie <dir>/f.png --fixed-fps N`) and record the verdict.
- gdh (godot-hook, which minimizes "(DEBUG)" game windows) is touched only for a launch the user asked for with the words "쉘로 실행", and
  only on a computer whose row of the computer table names a loader: off before that launch, on again when the run ends. Every other run
  (tests, bakes, captures, the editor, every worker, subagent or parallel session) never stops or starts it: parallel agents toggling it
  against each other left it off. A window gdh minimized changes the render pacing: say in a timing report whether it was running.
