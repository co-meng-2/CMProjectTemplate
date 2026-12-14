# Projects repo

Small git repo for `C:\CM\Projects`, the folder that holds every project (`party-runner`, `full-hand`, ...).
It tracks only the files shared across projects; it never contains a project.

## Whitelist rule
`.gitignore` ignores everything at the top level (`/*`) and un-ignores only `/.gitignore`, `/README.md`,
`/CLAUDE.draft.md` and `/tools/`. Every project folder (also a future one) stays ignored; each has its own repo.
`CLAUDE.draft.md` is a draft of the shared Claude instructions; its name keeps Claude Code from loading it.

## Fixed paths (same on every computer)
- Projects: `C:\CM\Projects\<project>`
- Claude's captures: `D:\CM\Captures\<project>\<set_name>\`
- The user's own screenshots (Snipping Tool): `D:\CM\Captures\` (root)
- Old captures are not moved.

## Capture folders
```
python tools/setup_captures.py           # create the folders, set CM_CAPTURES (user variable)
python tools/setup_captures.py --check   # print the state, change nothing (exit 0 = all set, 2 = not)
```
Python 3.10+, stdlib only, Windows. Needs a `D:` drive (otherwise it changes nothing and exits 1). It refuses
to create anything inside a Google Drive sync folder. Each step prints `done` or `already`, so it can be re-run.
Whether the Snipping Tool save folder is set is not detectable; set it once per computer.
