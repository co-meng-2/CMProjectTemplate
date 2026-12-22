# Model usage (user 2026-12-14)

Read before you delegate a job (an hc worker, a subagent, a review or critique) or pick a model or an effort. Two prohibitions are in
`C:\CM\Projects\AGENTS.md` "Model usage": a worker's model is named at launch; Fable and the efforts `max`, `ultra` and `persistent` only on the
user's own words.

- Plans: Claude $100, Codex $200 a month, both flat: a job costs weekly limit, not money.
- All art and sound (effects, shaders, textures, 3D and Blender, cosmetic modelling, sound) and every generated image: Codex, images with
  Codex `imagegen`; Recraft is no longer used. The effort follows the job (user 2026-12-16): a new model, a shape rework that must follow a
  concept and new looks: `gpt-6.3-astra` at `xhigh`; animation, and a small fix whose result is already decided (remove or cover a
  part, re-export, re-import, recapture): `gpt-6.3-astra` at `high`; a step that needs no eye at all (a comparison sheet, a resize, a
  file move): `gpt-6.2-sol` at `medium`. Why: a socket and gear removal ran at `xhigh` across nine models (2026-12-16); animation moved
  to `high` by the user's word the same day.
- Everything else goes to Claude first: Opus (`claude-opus-5-6`, user 2026-12-22) for design and for hard, performance-sensitive or important code; Sonnet
  (`claude-sonnet-5-5`) for the rest; Fable only on the user's word (below).
- When Claude's limit is hit, the same job goes to Codex by the table below. The signal is a worker that stops on a limit message: the
  orchestrator relaunches the same brief on the Codex model. When the Claude orchestrator itself hits the limit, the user starts Codex.
- Either vendor's orchestrator delegates to either vendor.
- Review and critique (code review, design review) go to the other vendor than the maker; the reviewer gets the diff or the captures,
  never the maker's verdict. **Art critique is Codex only** (`gpt-6.3-astra` at `high`), even when Codex built it: Claude never critiques
  art or gives a look verdict (user 2026-12-21: a Claude critic misread a target's warm iron as grey and a Claude orchestrator reported
  "close" from statistics while the close-ups were plainly unlike the target).
- Who does a delegated job: in a herdr session an hc worker in its own terminal ("Orchestrator sessions"); outside herdr an in-process
  subagent (Claude's Agent tool). Launch lines: `C:\CM\Projects\harness\plugin\herdr\orchestrator.md`.
- The orchestrator's model is the launch default: Claude `"model": "opus"` in `~/.claude/settings.json`; Codex `gpt-6.2-sol` at `high` in
  `~/.codex/config.toml` (set by `tools/setup.py`).
- **Fable leads, it does not do everything** (user 2026-12-08): when the user names Fable for a task, the Fable worker is the lead of that
  task, not the only hand. It hands the parts a cheaper model fits (code, data, mockups, captures, tests, doc edits, mechanical lookups) to
  the models above, each in its own hc child terminal under it.
- **The reason stays with the named model** (user 2026-12-08): the part of the task that is the reason the user named a model or an effort
  runs on that model at that effort; only parts outside that reason go down. For a feasibility check or a design the reason is the reading,
  the analysis and the judgement the verdict rests on, not only the final verdict; for a critique, looking at the result itself. Never judge
  from a child's summary of what it read. The brief names the reason and the parts that may go down ("Fable leads; it does <reason> itself;
  it may delegate only <parts>"); a named effort is passed to that terminal only (Claude `--effort <level>`, Codex
  `-c model_reasoning_effort=<level>`): a lead picks its children's effort itself, at most `xhigh`.
- Source: `docs/notes/2026-12-14-model-usage.md` (2026-12-14; a third-party index, not measured on these projects). Change a line when a
  real job shows otherwise, and write the date and the job beside it.

| Claude model | Codex fallback (effort) |
|---|---|
| Fable | `gpt-6.3-astra` (high) |
| Opus | `gpt-6.2-sol` (high) |
| Sonnet | `gpt-6.2-sol` (medium) |
| Haiku | `gpt-6.1-terra` (medium) |

Trial 2026-12-14 (party-runner Backlog C# fixes 1 and 2, same brief): Opus high 25 min and `gpt-6.2-sol` high 27 min; both correct,
both found the brief's wrong claim, both passed build, `FILTER=Net/` and `TIER=fast`; Sol's diff was the simpler one and was merged. Codex
weekly limit after it: 1%. The Opus -> Sol row holds.
