# Intent: the orchestrator works on one topic branch (user 2026-12-16)

Status: built
Now described in: `harness/plugin/herdr/orchestrator.md`, `harness/plugin/herdr/worker.md`, `AGENTS.md` ("Orchestrator sessions",
"Branches and merging")

Confirmed with the user on 2026-12-16 (interview in the Hands Full orchestrator session t19j).

## Goal
- An orchestrator starts each **topic** on its own branch and worktree (example: `orch/relic-overhaul`). One topic = one orchestrator
  branch (not one session).
- Every worker worktree of that topic branches from the topic branch. A worker's result is either merged back into the topic branch or
  removed. Only the topic branch is merged into the project's main branch.
- **Reuse first**: unless the user explicitly asks for parallel work, a follow-up that an existing worker or worktree can do goes to that
  live worker (`hc send`) in its worktree. No new worker, branch or worktree for it.
- **Merges**
  - Worker -> topic branch: the orchestrator verifies (re-runs the check itself) and merges without asking the user.
  - Topic branch -> main: when the topic is done, report and merge only after the user's yes (one question per topic).

## Why
On 2026-12-16 Hands Full had about 143 worktrees: one per worker (variants a/b/c, critics), many never committed anything and so never
reached the "remove on merge" trigger. The user was also asked to approve every worker's merge, and workers were killed and relaunched
for follow-ups, paying the rule-reading cost again each time.

## Done when
- The next orchestrator session follows these rules.
- When a topic ends, no worktree of that topic is left.

## Where
Edit `harness/plugin/herdr/orchestrator.md` (the orchestrator-only document; no new document). In the same change fix the lines that
conflict with it:
- `AGENTS.md`: "One worker = one branch = one worktree", the ask-before-merge rule for workers, the worktree cleanup rules.
- `harness/plugin/herdr/worker.md`: where a worker's branch comes from.

## Out of scope
- Non-herdr sessions (Claude Agent-tool subagents).
- Cleaning the existing ~76 animation/machine worktrees of Hands Full now.
- Moving today's relic work onto an `orch/` branch after the fact.
- Other rules of the projects' own `AGENTS.md` files.
