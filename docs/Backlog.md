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

## Known defects
- None.
