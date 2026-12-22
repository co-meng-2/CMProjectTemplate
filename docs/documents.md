# Repo documents

Read before you write or change a repo document or lay out a family of members. Which language a document is in: `C:\CM\Projects\AGENTS.md`
"Language". Read the project's router row first (`C:\CM\Projects\AGENTS.md` "Before you start").

## Documents (user 2026-12-14)
- Repo documents are written for AI sessions: short, imperative, exact paths.
- One fact lives in one place. A number is the code's or the data's; a document names the symbol, written `` `Symbol` (value) ``. A change
  to a rule or number is corrected in every live document in the same branch: grep the old value before you ask to merge.
- History goes to the project's archive folder, never into a live document; a file there is history, not rules, and carries one banner line
  that names the document describing the subject now. Routine searches leave the archive out. A file there that no live document has pointed
  at for 90 days is deleted, leaving one index line with the commit hash; a restore guide is never deleted.
- The state of a piece of work lives in one place (its list row or status file); a design document points to it, and the merge flips it.
- A dated spec or note starts with two lines under its title: `Status: design|building|built|dropped|history` and
  `Now described in: <paths>`. A finished one moves to the archive in the merge that finishes it.
- **`docs/` is the charter** (user 2026-12-17): the rules, intents and specs of the whole project. A subject's own material lives with the
  subject, not in `docs/`.
- **A family of members** (user 2026-12-17). A subject with several members of one kind (a game's machines) gets its own folder at the
  project root, subject first, never under a folder of one kind (`machines/`, not `art/machines/`): `<family>/README.md` holds only the
  rules every member follows and a routing table, one row per member; each member is one folder `<family>/<id>/` holding everything of
  that member (`README.md` with its record and decisions, its models, textures, animations and sources). Anything true of only one member
  (its mechanism, its approved figures, an example taken from it) lives in that member's folder; the shared README only links to it.
  Shared runtime code stays where the project keeps code; a subject with one member stays where its kind lives. Why: one machine was
  spread over four places (model, record, Blender source, briefs) and the machine guide put the Jester's own actions in its common event
  table (2026-12-17).
- **A member's README is its current state** (user 2026-12-17): what is approved, what is missing, its own answers and decisions. How it
  was made (history, old measurements, the concepts, captures and videos used while making it) is not in it: once the member is approved,
  the approved piece is the reference for any rework and those inputs leave the README (history worth a record goes to the archive). Only
  an unapproved member links its live inputs.
- Folder layout of a project: `docs/Backlog.md`, `docs/intent/`, `docs/specs/`, `docs/notes/`, `docs/plans/`, `docs/archive/`,
  `docs/handoffs/`; ignored: `.claude/worktrees/` (old worktrees), `.herd/`.
- The docs check (the project's command, or by hand with grep before a merge when it has none) finds: a dead path, a number in a document
  that disagrees with the code, a missing or wrong `Status:` line, a handoff file left in the tree, the state of a piece inside a rule
  document.
