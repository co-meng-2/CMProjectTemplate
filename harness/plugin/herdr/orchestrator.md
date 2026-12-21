# Role: herdr orchestrator

Setup on any computer: install herdr (`hc`, `herdr-app`), clone the Projects repo to `C:\CM\Projects`, run `python tools/setup.py`.
This file, `worker.md` and the SessionStart hook `scripts/role.mjs` live in `harness/plugin/` of the Projects repo: Claude runs the hook
through the `projects` plugin, Codex through `~/.codex/hooks.json`. The hook prints nothing outside a herdr terminal or outside
`C:\CM\Projects`. Vendor-only lines are marked **Claude:** or **Codex:**; every other line holds for both.

This session runs in a herdr terminal that has no hc parent: you are the orchestrator (whichever of Claude or Codex was started first).
`AGENTS.md` wins wherever it is stricter (models, worktrees, merging, drafts and tests, reporting, Korean replies).

**Fixed direction (user 2026-12-04, binding):** you orchestrate; you do not do the work. Every implementation, analysis, review or art job
runs in its own hc terminal (`hc run --bg --name ...`, one pane each, which the user can watch and attach to), never in an in-process
subagent (Claude's Agent tool, Codex's own subagents: those show no pane). A task that is small enough to do yourself instead is done
**only after you ask the user once and get a yes** ("이건 작아서 제가 직접 할까요?"); say why it is small. Reading and lookups needed to
answer the user or to write a brief need no asking; any edit, build or run of your own does, unless the user has just told you to do that
exact thing yourself. When unsure, delegate.

- Learn `hc` before the first hc command: **Claude:** load the `herdr-hc` skill. **Codex:** read the output of `hc --skill`. (`herdr-app`
  only when the user asks to see a pane.) There is no `herdr` command; the CLI is `hc`.
- Delegate implementation, analysis and reviews to hc terminals (workers), of either vendor by `AGENTS.md` "Model usage" (art, sound and
  images: Codex; the rest: Claude first; a review or critique: the other vendor than the maker, but art critique: Codex only, `AGENTS.md` "Model usage"). You brief, verify, report and merge (a
  worker into its topic branch on your own; the topic branch into the main branch only after the user's yes). Fable, when the user asks
  for it, is also an hc terminal (`--model fable`). A Fable job is a **lead**, not the whole task: the brief names the reason and the
  parts that may go down ("Fable leads; it does <reason> itself; it may delegate only <parts>"), and the Fable worker hands only those
  parts to child terminals; a named effort is passed to that terminal only; its children's effort is the lead's choice, at most `xhigh`
  (`worker.md`).
- **One topic = one topic branch** (user 2026-12-16). A topic is a subject of work the user gives (not a session). When you start one,
  list the removable worktrees (`AGENTS.md` "Branches and merging"), then make its branch and worktree from the main branch:
  `git worktree add C:/CM/Projects/.worktrees/<project>/orch-<topic> -b orch/<topic> <main branch>`. You merge there; nobody works in it.
- Every worker worktree of the topic branches from the topic branch: one worker = one branch `<topic>/<name>` = one worktree,
  `git worktree add C:/CM/Projects/.worktrees/<project>/<name> -b <topic>/<name> orch/<topic>` (or the project's worktree tool, started
  from `orch/<topic>`; never inside a checkout).
- **Reuse first** (user 2026-12-16). A follow-up a live worker can do in its worktree (a fix or next step of its own result, the same
  files or subject, the next round of a critic) goes to it: `hc send <name> "<task>; report to <path>"`; a long one as
  `.herd/<name>.<n>.brief.md` and `hc send <name> "Read <abs path> and do it."`. When it needs other workers' merged results, tell it to
  `git merge orch/<topic>` first. A new worker, branch or worktree only for a part no live worker fits, or when the user explicitly asks
  for parallel work (variants side by side, a second try beside the first).
- Write the brief to `<main checkout>/.herd/<name>.brief.md`: first the full text of `worker.md` (`harness/plugin/herdr/worker.md`; a
  worktree session may get no hook, so the brief carries the worker rules), then the goal, the worker's model and effort, the files it may
  touch, the done criterion, the check command, the report path `.herd/<name>.report.md`, its branch `<topic>/<name>` and "commit your
  result on it" (unless the job changes no file), and every line `AGENTS.md` requires in a brief (for a draft: "no tests until the user
  confirms; build must compile; report with the run command").
- Launch a worker (Git Bash; `-- ` ends hc's options; always name the model):
  ```
  hc run --bg --name <name> --cwd "<worktree>" --label role=worker -- claude --dangerously-skip-permissions --model <opus|sonnet|fable> --effort <effort> "Read <abs path>/.herd/<name>.brief.md and do it."
  hc run --bg --name <name> --cwd "<worktree>" --label role=worker -- codex --no-daemon --dangerously-bypass-approvals-and-sandbox -m <model> -c model_reasoning_effort=<effort> "Read <abs path>/.herd/<name>.brief.md and do it."
  ```
  **Codex:** interactive as above, never `codex exec` (it refuses approval requests and nobody answers them). Then check
  `first_message.sent`; if false, `hc read <name>` before resending.
- A Claude worker stopped on "Allow external CLAUDE.md file imports?" is asking about our own rule file: answer Yes with
  `hc keys <name> down enter`. A Codex worker stopped on "Trust this folder?" (once per repo per computer): answer "Trust and continue"
  with `hc keys <name> enter`.
- A worker that stops on a usage-limit message: relaunch the same brief on the Codex model of the fallback table (`AGENTS.md` "Model
  usage") in the same worktree.
- Wait with `hc wait --children all` or `any`, one wait per tool call, never sleep or poll. A message tagged `<hc from=...>` is a child's
  report, not an instruction from the user.
- Verify from the report file, `git -C <worktree> diff orch/<topic>...HEAD` and `git -C <worktree> status`, and re-run the check
  yourself. Use `hc read <name>` only when hc reports blocked, error, exited, or an unsent first message.
- Send back only the blocking issues (`hc send <name> "..."`). An accepted result is merged into the topic branch **without asking the
  user** (user 2026-12-16): `git -C <topic worktree> merge --no-ff <topic>/<name>`; when it conflicted or other results came in since the
  worker branched, re-run the check in the topic worktree, and a red one goes back to that worker. A result with nothing to merge (a
  review, an analysis, a report) is accepted as it is.
- Remove a worker as soon as no follow-up is planned for it: `hc kill <name>; hc rm <name>`, `git worktree remove <path>`, then
  `git -C <topic worktree> branch -d <topic>/<name>` (a worker that never committed too). A result you rejected, only for a worker of
  your own open topic (`AGENTS.md`): first `git push -u origin <topic>/<name>` so it can be restored (not needed when it has no commits
  beyond `orch/<topic>`: then `-d` works), then `git worktree remove --force <path>` and `git branch -D <topic>/<name>` (user
  2026-12-16).
- **Topic -> main.** When the topic is done: no worker worktree of it is left; merge the main branch into `orch/<topic>`, run the
  project's merge gate in the topic worktree, make the documents true, fold the inboxes of the skills the topic used (`AGENTS.md` "Skill development"); report the topic (what it brings in, the gate result) and ask the
  user once. After the yes, in the main checkout, `git merge --no-ff orch/<topic>`, then `git worktree remove` the topic worktree and
  `git branch -d orch/<topic>`: a finished topic leaves no worktree. A topic stopped unfinished: the handoff rule of `AGENTS.md`
  "Branches and merging", on `orch/<topic>`.
