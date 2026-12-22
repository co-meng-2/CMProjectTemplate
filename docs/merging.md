# Branches, merging and worktrees

Read before you ask to merge or merge, stop a branch unfinished, make or remove worktrees, or end a topic. The prohibitions (ask before
the merge, never push the main branch, worktree location, what is never removed, no shared worktree, no `git stash`) are repeated short in `C:\CM\Projects\AGENTS.md`
"Branches and merging"; a herdr orchestrator's topic flow is `C:\CM\Projects\harness\plugin\herdr\orchestrator.md`.

## Merging (user 2026-12-14)
- Finished work goes into the project's main branch only after asking the user and getting a yes: report the branch, its test result and
  what it brings in, then ask. A merge permission the user gives in a conversation ("완료된건 바로바로 머지해도 돼") holds until that conversation ends:
  merge only what passed the merge gate on the merged result, and never push. In a herdr session the question is asked once per topic,
  for its topic branch; a worker's branch goes into the topic branch by the orchestrator alone, after it re-ran the check (user
  2026-12-16; `orchestrator.md`).
- One branch per piece of work, kept short. Branches that can affect each other (shared code, flags, data other branches read) land one at a
  time: merge the first, merge the new main branch into the next, re-run its merge gate, then ask for its merge; propose the order (what the
  others depend on first). A docs-only branch needs no re-gate.
- Shared code a parallel piece needs is changed on a branch of its own and merged before the workers that need it start. A worker that finds
  a shared piece missing or broken stops and reports it; it never makes a private copy. A shared file is never taken whole from a work
  branch (that drops the lines the main branch gained meanwhile): open the main branch's version and add the lines.
- Before you ask to merge, make the documents true (`C:\CM\Projects\docs\documents.md`) and run the docs check; the merge report lists the
  documents you changed.

## When a branch ends
- A branch that merges leaves no handoff file. One that stops unfinished commits `<handoff folder>/<branch, "/" as "-">.md` on that branch
  (what is done; what is left, as exact next steps with paths and run commands; what is blocked and on whom; which gate ran or did not),
  pushes the branch and does not merge.
- What stays open after a branch: a defect that is wrong in the code or data today is a line of the backlog's "Known defects"; an idea or a
  deferred decision is a backlog line with its trigger; unfinished work of a branch is that branch's handoff file. Never one shared handoff
  file.

## Worktrees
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

## Outputs at the merge (user 2026-12-17)
Where outputs go: `C:\CM\Projects\AGENTS.md` "Outputs".
- The topic folder lives as long as the topic: when the
  topic is merged into the main branch (or dropped), the orchestrator (1) commits into the project what the project really uses, (2) moves
  to `D:\CM\Archive\<project>\<topic>\` only what an unfinished piece still needs (an unapproved member's live input) with one
  `README.txt` line per set (why, which commit), fixing the links to it, and (3) deletes the topic folder without asking. A topic stopped
  with a handoff keeps its folder. What a command can make again is never archived: the command is written down. Why: 113 output sets,
  139 GB, piled up under three names for one game with no owner (2026-12-17).
