# Backlog

One line per idea or deferred decision, with the trigger that would start it ("백로그에 적어둬" in `C:\CM\Projects\AGENTS.md`). A
defect that is wrong in the code or data today goes under "Known defects".

## Ideas and deferred decisions
- Take read tool output out of the context after one showing: replace it with a stub that names the path and the line numbers. Deferred
  by the user 2026-12-22 until the context diet is in use. Trigger: long sessions still compact often after the context diet (baseline:
  32 compactions in 60 sessions, median peak context 236k tokens).
- Let the model choose when to compact: show the turn number and the context size each turn. Deferred by the user 2026-12-22 until the
  context diet is in use. Trigger: long sessions still compact often after the context diet (baseline: 32 compactions in 60 sessions,
  median peak context 236k tokens).
- Install the context diet on each computer: `python tools/setup.py` from `C:\CM\Projects`, then run `codex` once outside herdr and choose
  "Trust all and continue"; `--check` must no longer list `pre_tool_use:0:0` (the key name is inferred: if it stays, read the real key in
  `~/.codex/config.toml` and fix `snake()` in `tools/setup.py`), and a herdr Codex session must still print its role text. On `JM` the
  setup ran 2026-12-22; its Codex trust is still owed. Trigger: the user's next session on each computer.
- `orchestrator.md` is just under the size where Codex shows only a preview of hook output. Trigger: the next addition to it (put it in a
  document it names).

## Known defects
- `harness/plugin/scripts/block.mjs` does not see `timeout 5 codex exec ...`, `xargs git stash` or git aliases (it allows in doubt).
- The `codexExec` reason in `block.mjs` cites `AGENTS.md` "Model usage"; the text now sits in "How the rule files load".
