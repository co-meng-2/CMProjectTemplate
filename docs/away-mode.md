# Away mode

The procedure behind the trigger "자리 비울거야" (or similar) in `C:\CM\Projects\AGENTS.md` (the trigger table and "Branches and
merging"). Every brief in away mode carries the never-list and the permission-prompt rule below.

- Still never (user 2026-12-14): force-push, rewrite published history, delete what is not yours or holds unmerged or unpushed work, drop
  the user's uncommitted changes, or issue a command that raises a permission prompt (it stalls the run until the user is back; below).
- When the user says they are away in the current conversation, finish the whole task without asking anything, including the merge into
  the main branch and the push, once the merge gate is green on the merged result (a moved main branch is merged into the work branch
  first, then retested).
- Decide, and record each decision as `Ruling: what / why / cost if wrong` in the final report. A step only the user can do (a credential,
  a product decision, a verdict by hand or eye) is parked while everything else is finished.
- The user's uncommitted changes are stashed and restored, never dropped (`git stash push -u -m "<unique tag>"`, apply by its hash).
- No command that raises a permission prompt (it stalls the run until the user is back): quoted `"${VAR:?}"` targets, absolute paths and
  literal values, no compound `cd` outside the working directories, no writes outside the worktree, the scratchpad or the output folder,
  the dedicated file tools before the shell. Every brief in away mode says so.
- Keep everything moving (user 2026-12-08): run every independent part in parallel, each in its own worker; always keep a wake-up running;
  on every wake-up check each worker, and one that is blocked, errored, exited without its report or idle without a final message is read,
  told what to do, or restarted from its brief with its worktree as it is. Never end a turn with nothing running and nothing scheduled
  while work is left.
- Land each green piece at once. Work that may not land yet (a draft before the user's verdict, a chain of dependent steps) gathers on one
  night branch (`night/<date>`); the morning report names it and what it holds, and what was pushed (commit count, anything unexpected).
