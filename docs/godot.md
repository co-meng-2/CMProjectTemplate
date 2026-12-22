# Godot projects (only when the project is one)

Read before you import, launch, capture or judge a Godot project, or write or review its runtime code.

- After adding or merging changed assets, run a headless `--import` in that checkout before you launch: a plain launch keeps the old import
  cache and shows the old asset (user 2026-12-02). A fresh clone or worktree builds and imports once before any other run.
- Judge visual checks from Movie Maker captures (`--write-movie <dir>/f.png --fixed-fps N`) and record the verdict (user 2026-12-14).
- Before you write or review runtime code of a Godot .NET project, read `C:\CM\Projects\docs\godot-dotnet-performance.md` (user 2026-12-14).
