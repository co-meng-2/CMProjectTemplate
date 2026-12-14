# Superpowers skills in the `projects` plugin

- **Source:** `superpowers@claude-plugins-official`, version 7.0.2 (MIT; copyright notice in `SUPERPOWERS-LICENSE`).
- **Copied:** 2026-12-14. The plugin itself is switched off on every computer (`global/settings.merge.json`:
  `enabledPlugins.superpowers@claude-plugins-official = false`), so its SessionStart text ("1% chance a skill applies, you MUST invoke it") no
  longer loads. These six skills are kept and are used **on demand only**, as `projects:<name>`:
  `brainstorming`, `writing-plans`, `systematic-debugging`, `verification-before-completion`, `receiving-code-review`, `writing-skills`.
- **Why:** the plugin's other skills conflict with the user's rules (TDD vs "draft first, tests after the user's confirm";
  subagent-driven-development and dispatching-parallel-agents vs the herdr rule "no Agent-tool workers"; using-git-worktrees and
  finishing-a-development-branch vs each project's worktree and merge rules; mandatory brainstorming vs `interview-me`).

## What was changed (everything else is verbatim)
- Whole folders copied, supporting files included.
- Skills that are not kept are no longer named; the text says what the user's rules use instead: carrying out a plan = the orchestrator
  briefs hc workers (herdr) or the session does it itself; tests follow the project's test rules (a draft gets none until the user
  confirms); worktrees and merging follow the project's `CLAUDE.md`. Kept skills are named `projects:<name>`.
- Save locations: specs `docs/specs/YYYY-MM-DD-<topic>-design.md`, plans `docs/plans/YYYY-MM-DD-<feature>.md` (the project's `CLAUDE.md` wins).
- `brainstorming`: on demand (the user asks, or a new project / system design starts); no "MUST use before any creative work"; it does not
  replace `projects:interview-me`. The builder check is read by a separate read-only reviewer (hc worker in herdr), not an implementation subagent.
- `writing-plans`: no failing-test-first steps; a draft's plan carries a "Tests owed" list; the execution handoff names no skill.
- `systematic-debugging`: "Create Failing Test Case" became "Have a Reproduction"; the regression test follows the project's rules.
- `verification-before-completion`, `receiving-code-review`: wording only ("TDD Red-Green", "test each").
- `writing-skills`: the TDD framing and the `superpowers:test-driven-development` dependency were removed; the baseline-run discipline is kept but
  scoped to skill documents; example scenarios no longer use test-first as their subject; no push to a fork.
- `brainstorming` visual companion (2026-12-14): when `CM_CAPTURES` is set, `scripts/start-server.sh` puts the session in
  `$CM_CAPTURES/<project>/brainstorm/<session>/` (`<project>` = first folder under `C:/CM/Projects/` of `--project-dir` or the cwd, else `_other`)
  instead of `<project-dir>/.superpowers/` or `/tmp`; `scripts/stop-server.sh` never deletes under `CM_CAPTURES`; `visual-companion.md` and
  `SKILL.md` say so. Without `CM_CAPTURES` the behaviour is unchanged.
