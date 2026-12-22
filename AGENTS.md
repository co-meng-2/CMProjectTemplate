# Projects: the rules every project in this folder shares

Every Claude or Codex session under `C:\CM\Projects` reads this before the project's own rules; it names no path of one computer and nothing
of one project. A line stays only if its absence once caused a real mistake (reason and date follow) or it is the user's choice ("user
<date>"). Rules that only some work needs live in the documents of "Before you start"; a section below that only names a
document keeps the name other files cite (2026-12-22).

## How the rule files load
- Order: the global file (`~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`, both from `global/AGENTS.md`), this file, the project's
  `AGENTS.md`, its nested ones. A project's file wins where it states a different rule for that project; the user's word in the conversation
  wins over all (user 2026-12-14).
- Open the nested `AGENTS.md` of every folder you work in yourself, before you plan or edit: Claude loads a nested file only when its Read
  tool opens a file there (a shell `grep` or `cat` does not), Codex never does (tested 2026-12-14). A change to behaviour it describes
  updates it in the same commit.
- Your role in a herdr terminal: no hc parent, read `C:\CM\Projects\harness\plugin\herdr\orchestrator.md`; an hc parent, read `worker.md`
  beside it. The SessionStart hook prints it, but Codex skips an untrusted hook without a word (tested 2026-12-14).
- `harness/plugin/scripts/block.mjs` denies the calls forbidden without exception (`git stash`, `codex exec`, `hc server
  start|stop|restart`, built-in worktrees, `hc run` of an agent without a model, unguarded `rm`); a denial is a rule: change the call, do
  not work around it (2026-12-22).
- Editing a rule file, the import and trust dialogs, how Codex finds this file, what a project's own `AGENTS.md` names, a new computer:
  `C:\CM\Projects\docs\rule-files.md`.

## Before you start: what to read (2026-12-22)
- Read the row of the project's documentation router before you start a task. A kind of work with no row: add the row in the same commit.
- Then open every document below whose work your job includes, before you plan or edit. A brief names the ones its job needs.

| Work | Read first |
|---|---|
| Delegating a job (an hc worker, a subagent, a review or critique); picking a model or an effort | `C:\CM\Projects\docs\model-usage.md` |
| Asking to merge or merging; stopping a branch unfinished; making or removing worktrees; ending a topic and its outputs | `C:\CM\Projects\docs\merging.md` |
| Away mode ("자리 비울거야") | `C:\CM\Projects\docs\away-mode.md` |
| Writing or changing a repo document; laying out a family of members | `C:\CM\Projects\docs\documents.md` |
| Writing, changing or running tests; a run that measures | `C:\CM\Projects\docs\tests-and-measurements.md` |
| Visual work: looks, art, effects, layouts, models, rigs, animation, concepts, references | `C:\CM\Projects\docs\visual-work.md` |
| Using, noting or folding a project skill; "레퍼런스 점검" | `C:\CM\Projects\docs\skill-development.md` |
| A Godot project: import, launch, capture, runtime code | `C:\CM\Projects\docs\godot.md` |
| Editing a rule file (an `AGENTS.md`, a `CLAUDE.md`, `global/AGENTS.md`, a role text); a new computer | `C:\CM\Projects\docs\rule-files.md` |
| Launching another Claude session, Telegram, the Stop hook, gdh | `C:\CM\Projects\docs\global-tools.md` |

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
| "자리 비울거야" (or similar) | away mode (`C:\CM\Projects\docs\away-mode.md`) |
| "머지해" | the yes to merge the branch just reported |
| "worktree 정리" | list the removable worktrees, remove them after the yes (`C:\CM\Projects\docs\merging.md` "Worktrees") |
| "백로그에 적어둬" | one line in the project's backlog: the idea and the trigger that would start it |
| "레퍼런스 점검" | list the skill reference pictures whose recorded source no longer matches the current piece (`C:\CM\Projects\docs\skill-development.md`) |

## Tool calls and large output (user 2026-12-22)
- Send independent tool calls together in one message. Take only what you need from large output: search first and read the range, or
  write one script that filters and prints the result, with the full log saved to a file. A document or source that a judgement rests on
  is still read whole. Why: in 60 Projects sessions 3,881 of 4,187 tool-using replies held a single call and 91 of 534 Reads returned over
  20,000 characters (2026-12-22).

## Reporting finished work
- Every finished unit the user waits for (a worker's report, a suite, a merge, a capture) gets a written result in the same turn you learn
  of it; a background run you start is read when it ends, before you report. Never end a turn with "I will report later" unless a real
  wake-up exists (a background command with a completion notification, a worker that will message); a background task that returned at once
  is not done. (Finished work kept going unreported; a finished run sat unread 15 minutes, 2026-11-18.)
- A check passed only when its own summary line (the counts) and its own exit code say so; the exit code of a pipe (`| tail`, `| grep`) is
  no evidence. Save the full output to a file and read the summary from it. (A `| tail -1` exit 0 nearly passed a merge, 2026-12-14.)

## Documents (user 2026-12-14)
- Before you write or change a repo document: `C:\CM\Projects\docs\documents.md` (one fact in one place, history and the archive,
  `Status:` lines, `docs/` as the charter, families of members, the folder layout, the docs check).

## Which computer (user 2026-12-14)
- The projects are worked on from more than one computer. No `AGENTS.md`, workflow or brief holds a path of one computer: it names a row of
  the computer table, `C:\CM\Projects\ComputerEnvironments.md` (one row per thing, one column per computer); a project's own rows live in
  the project's table.
- Fixed paths, the same everywhere, come first: projects `C:\CM\Projects\<project>` (worktrees
  `C:\CM\Projects\.worktrees\<project>\<name>`), tools `C:\CM\Tools\`, your outputs `D:\CM\<project>\<topic>\<set>\` (`CM_OUTPUTS`;
  "Outputs"), the user's captures `D:\CM\Captures\` (`CM_CAPTURES`).
- Before you use a path or tool that differs between computers, run `hostname` and take that host's column. A `?` cell or an unknown host:
  ask the user, then write the answer there in the same session, with the date. Never guess a path; never write a secret, a token or a share
  link into the table.
- The table also says what the machine is and what runs differently on it (no backend, a locked session that draws no window): read that
  part before a run that depends on it.

## Model usage (user 2026-12-14)
- Before you delegate a job or pick a model or an effort: `C:\CM\Projects\docs\model-usage.md`.
- A worker's model is always named at launch, never left to the default.
- Fable (`claude-fable-5-2`) and the Codex efforts `max`, `ultra` and `persistent` only when the user's own words for that task say so;
  never on your own judgment, never "from now on X goes to Fable": suggest it and wait for the yes.

## Orchestrator sessions (herdr; user 2026-12-04)
- In a herdr terminal the session with no hc parent is the orchestrator: it briefs, verifies, reports and merges, and does not do the
  work; a session an hc parent started is a worker. Their rules are the role texts `C:\CM\Projects\harness\plugin\herdr\orchestrator.md`
  and `worker.md`.

## Branches and merging (user 2026-12-14)
- Finished work goes into the project's main branch only after asking the user and getting a yes. How to ask, a standing permission, the
  order of branches that affect each other, the docs check, the handoff of an unfinished branch: `C:\CM\Projects\docs\merging.md`.
- Never ask the user whether to push: the user pushes the main branch themselves (user 2026-11-21); report the commit hashes once. A work
  branch is pushed without asking where a rule says so (an unfinished branch with its handoff); away mode pushes as
  `C:\CM\Projects\docs\away-mode.md` says.
- A worker that finds a shared piece missing or broken stops and reports it; it never makes a private copy.
- **Where worktrees live** (user 2026-12-14). Every worktree of every project is `C:\CM\Projects\.worktrees\<project>\<name>` (the
  Projects repo's own: `<project>` = `projects`), made with `git worktree add` or the project's worktree tool; never inside a checkout,
  never with Claude's built-in worktree feature (`claude --worktree`, EnterWorktree, Agent `isolation: "worktree"`). The command and the
  why: `C:\CM\Projects\docs\merging.md` "Worktrees".
- **Worktrees.** Never `--force` or `-D`, never the main checkout or a remote branch, never one that holds unmerged work or is not yours
  (name it to the user instead); the one exception is an orchestrator's rejected worker (`orchestrator.md`). When to remove:
  `C:\CM\Projects\docs\merging.md` "Worktrees" (user 2026-12-16).
- Two sessions never share a worktree. Parallel agents never use `git stash`: all worktrees share one stash (Codex gets no warning of it).
  Heavy runs (a full build, an import, a test suite) take turns on one computer: look at the running processes and the free memory first,
  and do not start beside another session's heavy run.
- **Away mode** ("자리 비울거야"): finish the whole task without asking, including the merge and the push, by
  `C:\CM\Projects\docs\away-mode.md`, which also holds what stays forbidden in it.

## Work order for drafts: feel first, tests after the user's confirm (user 2026-12-14)
- A new piece the user judges by hand or eye (a gameplay piece, a mechanic, a screen, a tool's interaction, a look) is built in this order:
  (1) a rough **usable** version whose only check is a clean build; (2) show it to the user with the run command; (3) the user tries it and
  decides keep / change / discard; (4) **only after the user's confirm** the tests, measurements against a threshold and tight checks start.
- Until the confirm: no test-first, no suites, no bot passes, no gates, no card or spec polishing beyond what the build needs. Keep a short
  "Tests owed" list (names and why) in the piece's notes instead. A test that breaks because of the draft is listed, not fixed.
- Why: the user judges feel by hand and may throw the draft away after one try. This overrides every "test-first" or "self-check first" line
  of a workflow, plan or skill while a piece is a draft; the merge gate applies unchanged once the user has confirmed.

## Tests (user 2026-12-14)
- A red test is never edited to pass; a balance or content change never edits a test; a selection of zero tests is a failure. When a test
  is owed, how it is written and which run to make: `C:\CM\Projects\docs\tests-and-measurements.md`.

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
  time; user 2026-12-14.) A quoted variable without `:?` used as a folder (`"$S"/x`, `"$S/x"`) is blocked too (2026-12-22).
- **Outputs** (user 2026-12-14, lifecycle 2026-12-17). Captures, renders and other output that is not the piece itself go under
  `D:\CM\<project>\<topic>\<set>\`, made with `mkdir -p`, never into the repo's tracked files. `<project>` is the repo folder's name
  (never a game title or a worktree prefix); `<topic>` is the orchestrator's topic branch without `orch/` (outside herdr: the work
  branch, `/` as `-`); `<set>` starts with the date (`<yyyy-mm-dd>-<what>`). The topic folder lives as long as the topic; what
  happens to it at the topic's merge: `C:\CM\Projects\docs\merging.md` "Outputs at the merge".
- Material from the web (user 2026-12-14): what is committed or shipped (a texture, sound or code copied in) only under CC0 or MIT, with its
  source in the report; material only looked at or learned from (references, examples, sounds for analysis) has no limit and is never
  committed.

## Measurements (user 2026-12-05)
- Every number from a run states its conditions: `C:\CM\Projects\docs\tests-and-measurements.md` "Measurements".

## Visual work
- Before any look, art, effect or layout job (Codex art workers too): `C:\CM\Projects\docs\visual-work.md`.

## Skill development (user 2026-12-17)
- An agent that used a project skill never edits it; it ends its report with a "Skill notes" section. What goes in the notes, the fold,
  the prune and the references: `C:\CM\Projects\docs\skill-development.md`.
