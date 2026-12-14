"""Set up this computer from the Projects repo (Windows, Python 3.10+, stdlib only).

Steps (each prints `done`, `already` or `skipped: <why>`; with --check `not set: <why>` instead of `done`):
  a. folders: D:\\CM\\Captures\\ (the user's screenshots, user variable CM_CAPTURES) and D:\\CM\\<project>\\ per project
     (Claude's outputs, user variable CM_OUTPUTS = D:\\CM); a project named Captures or GoogleDrive is refused
  b. ~/.claude/CLAUDE.md                     <- global/CLAUDE.md
  c. ~/.local/bin/claude-tg.cmd, claude-fresh.cmd <- global/bin/*.cmd.in, with this computer's claude.exe
  d. ~/.claude/telegram-on.json, ~/.claude/notify.ps1 <- global/
  e. ~/.claude/settings.json: set/delete only the keys of global/settings.merge.json, keep every other key
  f. ~/.claude/skills/projects: a directory junction to harness/plugin (the `projects` plugin, loaded as
     projects@skills-dir); the old junction ~/.claude/skills/interview-me into the repo is removed (the link only)
  g. fixed tool paths (ComputerEnvironments.md "Fixed paths"): checked only, never installed; `missing` with the
     row name when one is not there
Before a file or folder in ~/.claude or ~/.local/bin is replaced, the old one is copied to
~/.claude/backups/setup-<yyyymmdd-HHMMSS>/. Idempotent.

  python tools/setup.py           apply
  python tools/setup.py --check   report only; exit 0 if all set, 2 if not
Exit 1: the capture step was refused (no D: drive, or the target lies in a Google Drive sync folder);
the other steps still run.
"""
from __future__ import annotations

import argparse
import ctypes
import filecmp
import json
import os
import shutil
import sys
import time
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
GLOBAL = REPO / "global"
HARNESS = REPO / "harness"

HOME = Path.home()
CLAUDE_DIR = HOME / ".claude"
LOCAL_BIN = HOME / ".local" / "bin"

PROJECTS = Path(r"C:\CM\Projects")
OUTPUTS = Path(r"D:\CM")
CAPTURES = OUTPUTS / "Captures"
VARS = {"CM_OUTPUTS": OUTPUTS, "CM_CAPTURES": CAPTURES}
# D:\CM holds only these and the project output folders.
RESERVED = {"captures", "googledrive"}
# Made by an earlier version of this script under Captures; removed only when empty.
OLD_CAPTURE_SUBFOLDERS = ("party-runner", "full-hand")
NOT_PROJECTS = {"tools", "global", "harness"}
SYNC_MARKERS = ("googledrive", "google drive", "my drive", "drivefs")

SNIPPING_NOTE = (
    "Snipping Tool save folder: set it once to D:\\CM\\Captures (Settings > Screenshot save location); "
    "a Claude session asks you once per computer and records the answer."
)


class Run:
    """Shared state of one run: check mode, whether everything is set, the backup folder."""

    def __init__(self, check: bool) -> None:
        self.check = check
        self.all_set = True
        self.failed = False
        self._backup_dir: Path | None = None
        self._stamp = time.strftime("%Y%m%d-%H%M%S")

    def report(self, label: str, state: str) -> None:
        print(f"{label}: {state}")

    def not_set(self, label: str, why: str) -> None:
        self.all_set = False
        self.report(label, f"not set: {why}")

    def skipped(self, label: str, why: str) -> None:
        self.all_set = False
        self.report(label, f"skipped: {why}")

    def backup(self, path: Path) -> None:
        """Copy an existing file or folder under ~ into this run's backup folder, keeping its path below ~."""
        if not path.exists() and not path.is_symlink():
            return
        if self._backup_dir is None:
            self._backup_dir = CLAUDE_DIR / "backups" / f"setup-{self._stamp}"
            print(f"backup folder: {self._backup_dir}")
        try:
            rel = path.relative_to(HOME)
        except ValueError:
            rel = Path(path.name)
        dest = self._backup_dir / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        if path.is_dir():
            shutil.copytree(path, dest)
        else:
            shutil.copy2(path, dest)


# ---------------------------------------------------------------- a. captures

def projects() -> list[str]:
    if not PROJECTS.is_dir():
        return []
    return sorted(
        p.name for p in PROJECTS.iterdir()
        if p.is_dir() and not p.name.startswith(".") and p.name.lower() not in NOT_PROJECTS
    )


def in_sync_folder(path: Path) -> bool:
    for candidate in (path, Path(os.path.realpath(path))):
        if any(m in part.lower() for part in candidate.parts for m in SYNC_MARKERS):
            return True
    return False


def read_user_env(name: str) -> str | None:
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
            value, _ = winreg.QueryValueEx(k, name)
            return str(value)
    except FileNotFoundError:
        return None


def write_var(name: str, value: str) -> None:
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_SET_VALUE) as k:
        winreg.SetValueEx(k, name, 0, winreg.REG_SZ, value)
    # Tell running programs (Explorer, new shells) the environment changed.
    result = ctypes.c_size_t()
    ctypes.windll.user32.SendMessageTimeoutW(
        0xFFFF, 0x001A, 0, "Environment", 0x0002, 5000, ctypes.byref(result))  # WM_SETTINGCHANGE


def step_captures(run: Run) -> None:
    print("== a. output and capture folders")
    if not Path("D:\\").exists():
        print("No D: drive on this computer: nothing changed. The folders live on D:\\CM.")
        run.skipped("folders", "no D: drive")
        run.failed = True
        return
    if in_sync_folder(OUTPUTS):
        print(f"{OUTPUTS} is inside a Google Drive sync folder: refusing to create anything there.")
        run.skipped("folders", "inside a Google Drive sync folder")
        run.failed = True
        return

    names = []
    for name in projects():
        if name.lower() in RESERVED:
            print(f"project {name!r} refused: D:\\CM\\{name} is reserved ({', '.join(sorted(RESERVED))}); "
                  "rename the project folder.")
            run.skipped(f"folder {OUTPUTS / name}", "reserved name")
        else:
            names.append(name)

    targets = [OUTPUTS, CAPTURES] + [OUTPUTS / name for name in names]
    for t in targets:
        if t.is_dir():
            run.report(f"folder {t}", "already")
        elif run.check:
            run.not_set(f"folder {t}", "missing")
        else:
            t.mkdir(parents=True, exist_ok=True)
            run.report(f"folder {t}", "done")

    # Old per-project folders under Captures: remove only an empty one, never anything else.
    for name in OLD_CAPTURE_SUBFOLDERS:
        old = CAPTURES / name
        if not old.is_dir():
            continue
        if any(old.iterdir()):
            run.report(f"old folder {old}", "kept (not empty)")
        elif run.check:
            run.not_set(f"old empty folder {old}", "to remove")
        else:
            old.rmdir()
            run.report(f"old empty folder {old}", "removed")

    for var, path in VARS.items():
        current = read_user_env(var)
        if current == str(path):
            run.report(f"user variable {var}={path}", "already")
        elif run.check:
            run.not_set(f"user variable {var}", "not set" if current is None else "is " + current)
        else:
            write_var(var, str(path))
            run.report(f"user variable {var}={path}", "done")


# ---------------------------------------------------------------- file install helper

def install_bytes(run: Run, data: bytes, dest: Path) -> None:
    label = str(dest)
    if dest.is_file() and dest.read_bytes() == data:
        run.report(label, "already")
        return
    if run.check:
        run.not_set(label, "missing" if not dest.exists() else "differs from the repo")
        return
    run.backup(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    run.report(label, "done")


def install_file(run: Run, src: Path, dest: Path) -> None:
    install_bytes(run, src.read_bytes(), dest)


# ---------------------------------------------------------------- b. CLAUDE.md

def step_claude_md(run: Run) -> None:
    print("== b. global CLAUDE.md")
    install_file(run, GLOBAL / "CLAUDE.md", CLAUDE_DIR / "CLAUDE.md")


# ---------------------------------------------------------------- c. launch wrappers

def find_claude_exe() -> Path | None:
    candidates = [LOCAL_BIN / "claude.exe"]
    appdata = os.environ.get("APPDATA")
    if appdata:
        candidates.append(Path(appdata) / "npm" / "node_modules" / "@anthropic-ai" / "claude-code" / "bin" / "claude.exe")
    for c in candidates:
        if c.is_file():
            return c
    found = shutil.which("claude")
    return Path(found) if found else None


def norm_dir(p: str) -> str:
    return os.path.normcase(os.path.normpath(os.path.expandvars(p.strip().strip('"'))))


def step_wrappers(run: Run) -> None:
    print("== c. claude-tg.cmd, claude-fresh.cmd")
    exe = find_claude_exe()
    names = ("claude-tg.cmd", "claude-fresh.cmd")
    if exe is None:
        for n in names:
            run.skipped(str(LOCAL_BIN / n), "no claude.exe found (~/.local/bin, the npm install, PATH)")
        return
    print(f"claude.exe: {exe}")
    for n in names:
        text = (GLOBAL / "bin" / f"{n}.in").read_text(encoding="utf-8")
        text = text.replace("{CLAUDE_EXE}", str(exe))
        text = "\r\n".join(text.splitlines()) + "\r\n"  # cmd.exe wants CRLF
        install_bytes(run, text.encode("utf-8"), LOCAL_BIN / n)

    user_path = read_user_env("Path") or ""
    if norm_dir(str(LOCAL_BIN)) not in {norm_dir(p) for p in user_path.split(";") if p.strip()}:
        print(f"WARNING: {LOCAL_BIN} is not on the user PATH: claude-tg and claude-fresh are not found by name. "
              "Add it under Settings > Environment variables > Path (user).")


# ---------------------------------------------------------------- d. telegram-on.json, notify.ps1

def step_support_files(run: Run) -> None:
    print("== d. telegram-on.json, notify.ps1")
    install_file(run, GLOBAL / "telegram-on.json", CLAUDE_DIR / "telegram-on.json")
    install_file(run, GLOBAL / "notify.ps1", CLAUDE_DIR / "notify.ps1")


# ---------------------------------------------------------------- e. settings.json merge

def fill(value: object, subst: dict[str, str]) -> object:
    if isinstance(value, str):
        for k, v in subst.items():
            value = value.replace(k, v)
        return value
    if isinstance(value, list):
        return [fill(v, subst) for v in value]
    if isinstance(value, dict):
        return {k: fill(v, subst) for k, v in value.items()}
    return value


def merged_settings(current: dict, spec: dict, subst: dict[str, str]) -> dict:
    result = json.loads(json.dumps(current))  # deep copy, order kept
    for item in spec.get("set", []):
        *parents, leaf = item["path"]
        node = result
        for key in parents:
            if not isinstance(node.get(key), dict):
                node[key] = {}
            node = node[key]
        node[leaf] = fill(item["value"], subst)
    for path in spec.get("delete", []):
        *parents, leaf = path
        node = result
        for key in parents:
            node = node.get(key) if isinstance(node, dict) else None
            if node is None:
                break
        if isinstance(node, dict):
            node.pop(leaf, None)
    return result


def step_settings(run: Run) -> None:
    print("== e. settings.json")
    dest = CLAUDE_DIR / "settings.json"
    label = str(dest)
    spec = json.loads((GLOBAL / "settings.merge.json").read_text(encoding="utf-8"))
    subst = {"{NOTIFY_PS1}": (CLAUDE_DIR / "notify.ps1").as_posix()}
    if dest.is_file():
        try:
            current = json.loads(dest.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            run.skipped(label, f"not valid JSON ({e}); fix it by hand first")
            return
    else:
        current = {}
    new = merged_settings(current, spec, subst)
    if dest.is_file() and new == current:
        run.report(label, "already")
        return
    if run.check:
        run.not_set(label, "missing" if not dest.is_file() else "owned keys differ from global/settings.merge.json")
        return
    run.backup(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(new, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    run.report(label, "done")


# ---------------------------------------------------------------- f. skill junctions

def junction_target(path: Path) -> Path | None:
    """The target of a junction or symlink, or None for anything else."""
    try:
        target = os.readlink(path)
    except (OSError, ValueError):
        return None
    if target.startswith("\\\\?\\"):
        target = target[4:]
    return Path(target)


def same_tree(a: Path, b: Path) -> bool:
    cmp = filecmp.dircmp(a, b)
    if cmp.left_only or cmp.right_only or cmp.funny_files:
        return False
    _, mismatch, errors = filecmp.cmpfiles(a, b, cmp.common_files, shallow=False)
    if mismatch or errors:
        return False
    return all(same_tree(a / d, b / d) for d in cmp.common_dirs)


def make_junction(link: Path, target: Path) -> None:
    import _winapi
    _winapi.CreateJunction(str(target), str(link))


PLUGIN_LINK = CLAUDE_DIR / "skills" / "projects"
OLD_LINKS = ("interview-me",)  # junctions of the time before the plugin; removed when they point into this repo


def points_into_repo(target: Path) -> bool:
    t = os.path.normcase(os.path.abspath(target))
    r = os.path.normcase(str(REPO.resolve()))
    return t == r or t.startswith(r + os.sep)


def remove_junction(link: Path) -> None:
    """Remove a junction or directory symlink itself, never its target."""
    os.rmdir(link)  # on a junction/dir symlink this unlinks; it never recurses into the target


def step_plugin(run: Run) -> None:
    print("== f. projects plugin")
    src = HARNESS / "plugin"
    link = PLUGIN_LINK
    label = f"{link} -> {src}"
    target = junction_target(link)
    if target is not None and os.path.normcase(str(target.resolve())) == os.path.normcase(str(src.resolve())):
        run.report(label, "already")
    elif target is not None:
        why = f"points to {target}, not the repo"
        if run.check:
            run.not_set(label, why)
        else:
            run.skipped(label, why + "; remove the link by hand")
    elif link.exists() and not link.is_dir():
        run.skipped(label, "a file stands there")
    elif link.is_dir() and not same_tree(link, src):
        run.skipped(label, "the existing folder differs from the repo copy; merge it into the repo first")
    elif run.check:
        run.not_set(label, "a plain folder (same content)" if link.is_dir() else "missing")
    else:
        if link.is_dir():
            run.backup(link)
            shutil.rmtree(link)
        link.parent.mkdir(parents=True, exist_ok=True)
        make_junction(link, src)
        run.report(label, "done")

    for name in OLD_LINKS:
        old = CLAUDE_DIR / "skills" / name
        olabel = f"old junction {old}"
        target = junction_target(old)
        if target is None:
            if old.exists():
                run.report(olabel, "skipped: a real folder, not a junction; left alone")
            else:
                run.report(olabel, "already (gone)")
        elif not points_into_repo(target):
            run.report(olabel, f"skipped: points to {target}, outside the repo; left alone")
        elif run.check:
            run.not_set(olabel, f"still there (-> {target})")
        else:
            remove_junction(old)
            run.report(olabel, "done (removed the link; the target stays)")


# ---------------------------------------------------------------- g. fixed tool paths (check only)

TOOLS = Path(r"C:\CM\Tools")
FIXED_TOOLS = (  # (row name of ComputerEnvironments.md, path)
    ("Godot 4.7.2 mono console exe",
     TOOLS / "Godot" / "Godot_v4.7.2-stable_mono_win64" / "Godot_v4.7.2-stable_mono_win64_console.exe"),
    ("Blender", TOOLS / "Blender" / "blender.exe"),
)


def step_tools(run: Run) -> None:
    print("== g. fixed tool paths (check only)")
    for row, path in FIXED_TOOLS:
        label = f"{row}: {path}"
        if path.is_file():
            run.report(label, "already")
        else:
            # Never installed by this script: the user copies the tool there (ComputerEnvironments.md).
            run.all_set = False
            run.report(label, "missing")


# ---------------------------------------------------------------- main

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="print the state, change nothing")
    run = Run(ap.parse_args().check)

    step_captures(run)
    step_claude_md(run)
    step_wrappers(run)
    step_support_files(run)
    step_settings(run)
    step_plugin(run)
    step_tools(run)

    print(SNIPPING_NOTE)
    if run.failed:
        return 1
    return 0 if (run.all_set or not run.check) else 2


if __name__ == "__main__":
    sys.exit(main())
