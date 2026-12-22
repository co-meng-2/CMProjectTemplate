# Handoff: orch/context-diet (2026-12-22)

## Done
- `harness/plugin/scripts/block.mjs` (PreToolUse hook, Claude and Codex) with `block.test.mjs`: 140/140.
- `global/settings.merge.json`: nine unused plugins off, `mcp__recraft` denied. On the computer `DESKTOP-D8TG2KB` the same change is already live in
  `~/.claude/settings.json` (user's order).
- `AGENTS.md`, `global/AGENTS.md` and the role texts split by who needs them; routing table "Before you start"; the tool-call rule; `docs/Backlog.md`.

## Left, in this order
1. The user holds the merge: newer commits exist elsewhere and were not on `origin` on 2026-12-22. Once they are on `origin/main`, merge `main` into
   this branch. A conflict in `AGENTS.md` or a role text: put the NEW rule text of `main` where the move table below sends its section, never take
   the old whole file back.
2. `node harness/plugin/scripts/block.test.mjs` (exit 0) and `python tools/setup.py --check` (no traceback).
3. Ask the user for the merge; delete this file in it.
4. After the merge, on each computer: `python tools/setup.py` from `C:\CM\Projects`, then run `codex` once outside herdr and choose "Trust all and
   continue"; `--check` must no longer list `pre_tool_use:0:0` (that key name is inferred: if it stays listed, read the real key in
   `~/.codex/config.toml` and fix `snake()` in `tools/setup.py`). Check that a herdr Codex session still prints its role text.

## Open
- `block.mjs` does not see `timeout 5 codex exec ...`, `xargs git stash` or git aliases (it allows in doubt).
- The `codexExec` reason in `block.mjs` cites `AGENTS.md` "Model usage"; the text now sits in "How the rule files load".
- `orchestrator.md` is just under the size where Codex shows only a preview of hook output: put the next addition in a document it names.

## Move table (old `AGENTS.md`; Bnnn = the bullet starting on line nnn of the old file)
Final state; wherever I could, whole bullets moved verbatim (the parent's note). "Short duplicate" means the prohibition sentence is
repeated in `AGENTS.md` while the whole bullet sits in the document.

| Old section / bullet | Now | Why |
|---|---|---|
| Intro (L3) | stays, plus one sentence on the routing table and pointer headings | every session |
| B8, B10, B17, B19 (CLAUDE.md import, dialogs, one-project rule, `.cmroot`) | `docs/rule-files.md` verbatim | only when editing rule files |
| B14, B21, B24 (order, nested files, herdr role) | stay verbatim | every session |
| What a project's own AGENTS.md names (L27-35) | `docs/rule-files.md` verbatim (no pointer heading: only old `.herd` briefs cite it) | writing a project's AGENTS.md |
| Working with the user B38-B56, trigger table L60-71 | stay verbatim; 3 table targets point at the new documents | every session |
| Reporting finished work B74, B78 | stay verbatim | every session |
| Documents B82, B83, B85, B88, B89, B91, B93, B101, B109, B111 | `docs/documents.md` verbatim; pointer heading "Documents" | writing repo documents |
| Documents B105 (router row first) | stays verbatim, in "Before you start" | every session |
| Documents B106 (what stays open after a branch) | `docs/merging.md` "When a branch ends" verbatim | end of a branch |
| Which computer B116, B119, B122, B125 | stay verbatim | every job uses paths |
| Which computer B127 (a new computer) | `docs/rule-files.md` verbatim | setup only |
| Model usage B130-B142, B153, B157, B160, B166, table, trial | `docs/model-usage.md` verbatim; pointer heading "Model usage" | delegating only |
| B144 | first sentence -> `docs/model-usage.md`; "model always named at launch" stays in AGENTS.md; launch lines and the Codex-worker paragraph -> `orchestrator.md` (launch lines were already there: merged) | hc-only |
| B155 (Fable / max / ultra / persistent) | stays verbatim | damage at launch |
| Orchestrator sessions B181, B187, B189, B193, B196 | merged into `orchestrator.md` / `worker.md` (most was already there; added: brief lines for away mode and measurement, "never accept a worker's verdict unread"); a 3-line pointer heading stays | orchestrator only |
| B199 (merge after yes; standing permission) | `docs/merging.md` verbatim; first sentence as a short duplicate | procedure; the prohibition stays |
| B204 (never ask to push) | stays verbatim | prohibition |
| B207 | `docs/merging.md` verbatim | merge procedure |
| B210 | `docs/merging.md` verbatim; worker sentence as a short duplicate | that sentence binds every worker |
| B213 | `docs/merging.md` (only `("Documents")` changed to the path) | merge procedure |
| B214 | `docs/merging.md` verbatim | end of a branch |
| B217 (where worktrees live) | `docs/merging.md` verbatim; a short duplicate without the why | prohibition |
| B223 (worktree removal) | `docs/merging.md` verbatim; the never-list sentence as a short duplicate | prohibition |
| B228 (topic worktrees) | merged into `orchestrator.md` (already there; "without asking" and "the one exception" mark added) | orchestrator only |
| B233 (no shared worktree, no stash, heavy runs) | stays verbatim | prohibition |
| B236 (away mode) | never-list -> `docs/away-mode.md` (top bullet); the first sentence stays in AGENTS.md and points there | binds only in away mode |
| Work order for drafts B242, B245, B247 | stay verbatim | overrides skills' test-first lines before any document is opened |
| Tests B251, B256, B261 | `docs/tests-and-measurements.md` verbatim; 3 prohibitions as a short duplicate under "Tests" | details only when writing tests |
| Launching programs B266-B272 | stay verbatim | every run |
| B276 (`rm` quoting), B288 (web material) | stay verbatim | every session |
| B279 Outputs | where outputs go stays verbatim; from "The topic folder lives as long as the topic" on -> `docs/merging.md` "Outputs at the merge" verbatim | lifecycle runs at the merge only |
| Measurements B293 | `docs/tests-and-measurements.md` verbatim; pointer heading | measuring runs only |
| Visual work B299-B344 | `docs/visual-work.md` verbatim (3 quoted section names -> paths); pointer heading | visual work only |
| Skill development L348-B363 | `docs/skill-development.md` verbatim; pointer heading with "never edit a skill you use; end with Skill notes" | skill work only |
| Godot B367-B370 | `docs/godot.md` verbatim; routing row | Godot only |

`global/AGENTS.md`: L1-L5 and L12, L14, L24 stay; L9, L10, L11 and L23 are split at a sentence. Each rule stays in the global file; its
reason or procedure goes to `docs/global-tools.md` with a short lead-in ("...를 쓰는 이유:"). L8, L13, L15-L17 and L19-L20 move verbatim. In
L5, "Stop hook 절" now reads "그 세부(Stop hook 포함)", because that section moved.

### Duplicates merged (same meaning, now one place)
- AGENTS.md B144 launch lines = `orchestrator.md` launch lines (kept there).
- AGENTS.md "Orchestrator sessions" B181/B187/B189/B193/B196 = `orchestrator.md` "Fixed direction", brief, topic, reuse and verify
  bullets, and `worker.md` (kept there).
- B228 "Topic worktrees" = `orchestrator.md` removal and "Topic -> main" bullets (kept there).
- B236's first sentence = `docs/away-mode.md` first bullet; B236's "Every brief in away mode says so" = away-mode.md's permission-prompt
  bullet.
