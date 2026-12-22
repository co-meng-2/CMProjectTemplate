# Visual work (looks, art, effects, layouts; binding for Codex art workers too)

Read before any visual job: a look, art, an effect, a layout, a model, rig or animation, a concept, a reference sheet.

- Start from pictures: collect reference images first (the user's own first), say what is taken from each (shape, composition) and what is
  not (rendering style), and hand them to the builder and the critic as files (user 2026-12-09).
- **The project holds the editable source** (user 2026-12-17). Every shipped model, rig or animation has its editable source in the
  project beside it (a member's `source/`, `.blend` through LFS), committed in the same commit as the export it produced, with external
  files packed or in the repo so it opens on any computer. Output folders hold only snapshots and captures; a source that lives only
  there is lost when the topic's outputs are deleted. A record names its source and what it reproduces. Why: five machines' only
  `.blend` files sat in 100 GB of output sets due for deletion, and a GLB re-imported into Blender is triangulated, with modifiers
  applied and rig controls gone (2026-12-17).
- **A model file holds no texture** (user 2026-12-17). A shipped model (`.glb`, `.fbx`) holds shape, UVs, rig and material
  slot names only: no embedded image, no image path, no clip (next line). Which textures a slot uses lives in the engine's own small text files (Godot: a
  material `.tres` per slot, bound in the model's `.import`); a texture moved, renamed, shared or deduplicated changes only those files.
  The model file changes only when its shape or rig changes. Why: image paths written inside the GLBs made every texture move
  rewrite six models, 262 MB of LFS in one push (2026-12-17).
- **Animation lives outside the model** (user 2026-12-23). Each clip is a file of its own beside the model (`clips/<clip>.glb`: the node tree
  and one animation, no mesh), with its editable source apart from the model's; the engine attaches the clips when it loads the model, and a
  check fails when a clip names a node the model lacks. A model that still holds its clips is converted when it is next worked on. Why: 0.46 MB
  of clips sat in an 11.7 MB model, so a new look had to carry 23 clips over and one changed clip stored the whole model again.
- **Only an accepted version is committed** (user 2026-12-23). While a model, rig or clip goes through rounds, its `.blend`, exports and maps
  stay in the output folder (`D:\CM\<project>\<topic>\<set>\`); the version the user accepts is committed once, source and export in one
  commit. A round that must be reachable later is kept as a file there, not as a commit. Why: LFS stores every version whole; 35 versions of
  one 230 MB study `.blend` made two look branches 11 GB.
- **Art skills carry their references** (user 2026-12-17). Art is modeling, rigging and animation, images and concepts, effects and shaders,
  UI art. A project skill for a kind of art work has a `references/` folder holding the reference pictures every job of that kind shares,
  and an index file (one row per picture: what it shows, its status, what to take from it and what not). Pictures in the repo are curated:
  one combined sheet, or only the pictures really needed, all made under the same conditions where they are compared; never a loose pile.
  `references/` is split by the phase that reads it (one subfolder per phase of the skill's flow, e.g. concept, seat, model), one sheet per
  phase and condition; motion is never a picture: a motion reference names the approved clips and the command that plays them (user
  2026-12-17); the index says which phase reads which sheet, and a picture two phases need lives in one of them and is linked from the
  other, never copied. Only approved or current pieces go in; an unapproved member is labelled as a candidate. The index records each
  picture's source (member, model hash, clip and time) and the command that captures that one picture again under the sheet's conditions. A
  member's own reference belongs to that member's folder (`C:\CM\Projects\docs\documents.md` "A family of members"). An agent that uses such
  a skill says so in its first reply or report: the skill's name and that it opened its `references/` (which pictures). Why: an art skill
  was made without its references and the user had to direct it by hand (2026-12-17). Keeping references current:
  `C:\CM\Projects\docs\skill-development.md`.
- A shape or look asked for in words: look at the user's newest captures (the root of `D:\CM\Captures\`; they often draw it there), then
  confirm the shape with a quick sketch or a named reference before you build; a mass assembled from parts needs a composition picture the
  user approved, and parts are placed by it, never by a rule or a random fill (user 2026-11-24, 2026-12-10).
- A concept or a picture is always a generated image (Codex `imagegen`), whether or not the user says the word; source images a piece needs
  (textures, noise, decals, masks) may be made at any time (user 2026-12-14).
- Concept prompts carry the look and one idea per image, no rules or measurements; variety comes from a batch of 16-24 that the user culls
  by eye. Rules enter only after a pick (user 2026-12-11).
- The builder looks at the result itself, in the real program from the real camera, before it reports it. Judge the whole look first, side
  by side with today's version and the reference, at the close-ups as well as the wide view ("would the user say this looks like the
  reference?"); listed defects and metrics come second: matching averages is no evidence of a matching look (user 2026-12-01,
  2026-12-21). A Claude orchestrator shows the pictures and the Codex critic's verdict, never its own look verdict
  (`C:\CM\Projects\docs\model-usage.md`).
- "No worse than before" is not enough: judge the result absolutely, in every real use it has. A known defect that stays is reported to the
  user as a decision, never buried under "remaining limits" (user 2026-12-01).
- A review loop is builder, captures, critic; the critic is a Codex `gpt-6.3-astra` `high` worker (`C:\CM\Projects\docs\model-usage.md`). The
  critic judges only the captures, the reference and the brief's checklist; it never edits and never trusts the builder's own verdict. Send
  the user each round's pictures before the critic runs, then continue: continuing is the default, and a comment that arrives later goes
  into the next round (user 2026-12-11).
- After the second failed round of a placement or look job, stop building: write a plan, prove each part with one still from the real
  camera, name the real fix and its cost where nothing works, commit the work in progress and wait for the go (user 2026-12-06).
- "더 퀄리티 있게" on a version the user liked means polish inside its structure (the same beats, order and length); redesign only on an explicit
  word. A blind critic checks craft, not whether the user reads the story: show a storyboard first (user 2026-12-05).
- A detail that failed once against a reference: measure it in the reference and give the builder the table and a way to print the same
  table for its result, instead of rules read by eye (rules read by eye failed against a reference, 2026-12-12).
