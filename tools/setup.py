"""Set up this computer from the Projects repo (Windows, Python 3.10+, stdlib only).

Steps (each prints `done`, `already` or `skipped: <why>`; with --check `not set: <why>` instead of `done`):
  a. folders: D:\\CM\\Captures\\ (the user's screenshots, user variable CM_CAPTURES) and D:\\CM\\<project>\\ per project
     (Claude's outputs, user variable CM_OUTPUTS = D:\\CM); a project named Captures or GoogleDrive is refused
  b. ~/.claude/CLAUDE.md, ~/.codex/AGENTS.md <- global/AGENTS.md
  c. ~/.local/bin/claude-tg.cmd, claude-fresh.cmd <- global/bin/*.cmd.in, with this computer's claude.exe
  d. ~/.claude/telegram-on.json, ~/.claude/notify.ps1 <- global/
  e. ~/.claude/settings.json: set/delete only the keys of global/settings.merge.json and add its "add" values to their
     lists (permissions.deny) when missing; every other key and list entry stays
  f. ~/.claude/skills/projects: a directory junction to harness/plugin (the `projects` plugin, loaded as
     projects@skills-dir); the old junction ~/.claude/skills/interview-me into the repo is removed (the link only)
  g. fixed tool paths (ComputerEnvironments.md "Fixed paths"): checked only, never installed; `missing` with the
     row name when one is not there
  h. ~/.codex/hooks.json <- global/codex/hooks.json.in ({SCRIPTS} = harness/plugin/scripts): the SessionStart hooks
     role.mjs and check_remote.mjs and the PreToolUse hook block.mjs for Codex
  i. ~/.codex/config.toml: set only the top-level keys model, model_reasoning_effort, project_root_markers,
     project_doc_max_bytes, disable_paste_burst, and move the
     party-runner marketplace source from C:\CM\Godot\party-runner to C:\CM\Projects\party-runner; every other byte stays
  j. Codex hook trust (check only): config.toml must hold a [hooks.state.'<~/.codex/hooks.json>:<event>:N:M'] entry
     (event in snake case: session_start, pre_tool_use) for every hook of h; the user gives it once per computer and
     whenever h changes (run `codex` outside herdr, choose "Trust all and continue")
  k. PowerShell profile (Windows PowerShell, and PowerShell 7 when present): a marked block that dot-sources
     global/powershell/launchers.ps1 from the repo (`claude`/`codex` with --tg and --yolo); the CurrentUser execution
     policy is set to RemoteSigned when it is Undefined or Restricted (left alone under --home)
  l. Codex Telegram bridge (`codex --tg`, harness/codex-telegram): `npm ci` there when node_modules is missing or older
     than package-lock.json; checks the Claude Telegram pairing whose bot it uses; removes the earlier
     ~/.local/bin/codex-tg.cmd. Step i also points [mcp_servers.telegram] in config.toml at the repo's mcp-server.js
Before a file or folder in ~/.claude, ~/.codex or ~/.local/bin is replaced, the old one is copied to
~/.claude/backups/setup-<yyyymmdd-HHMMSS>/. Idempotent.

  python tools/setup.py               apply
  python tools/setup.py --check       report only; exit 0 if all set, 2 if not
  python tools/setup.py --home <dir>  use <dir> in place of the user home (~/.claude, ~/.codex, ~/.local/bin) and leave
                                      step a alone: a test run that touches nothing of the real home
Exit 1: the capture step was refused (no D: drive, or the target lies in a Google Drive sync folder);
the other steps still run.
"""
from __future__ import annotations

import argparse
import ctypes
import filecmp
import json
import os
import re
import shutil
import sys
import time
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
GLOBAL = REPO / "global"
HARNESS = REPO / "harness"

HOME = Path.home()
CLAUDE_DIR = HOME / ".claude"
CODEX_DIR = HOME / ".codex"
LOCAL_BIN = HOME / ".local" / "bin"


def set_home(home: Path) -> None:
    """Point every home path at `home` (--home: a test run)."""
    global HOME, CLAUDE_DIR, CODEX_DIR, LOCAL_BIN, PLUGIN_LINK
    HOME = home
    CLAUDE_DIR = HOME / ".claude"
    CODEX_DIR = HOME / ".codex"
    LOCAL_BIN = HOME / ".local" / "bin"
    PLUGIN_LINK = CLAUDE_DIR / "skills" / "projects"

PROJECTS = Path(r"C:\CM\Projects")
OUTPUTS = Path(r"D:\CM")
CAPTURES = OUTPUTS / "Captures"
VARS = {"CM_OUTPUTS": OUTPUTS, "CM_CAPTURES": CAPTURES}
# D:\CM holds only these and the project output folders.
RESERVED = {"captures", "googledrive"}
# Made by an earlier version of this script under Captures; removed only when empty.
OLD_CAPTURE_SUBFOLDERS = ("party-runner", "full-hand")
NOT_PROJECTS = {"tools", "global", "harness", "docs"}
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


# ---------------------------------------------------------------- b. global AGENTS.md

def step_claude_md(run: Run) -> None:
    print("== b. global AGENTS.md (Claude and Codex)")
    install_file(run, GLOBAL / "AGENTS.md", CLAUDE_DIR / "CLAUDE.md")
    install_file(run, GLOBAL / "AGENTS.md", CODEX_DIR / "AGENTS.md")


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
    for item in spec.get("add", []):  # list entries the repo needs; the user's own entries and their order stay
        *parents, leaf = item["path"]
        node = result
        for key in parents:
            if not isinstance(node.get(key), dict):
                node[key] = {}
            node = node[key]
        if not isinstance(node.get(leaf), list):
            node[leaf] = []
        for value in fill(item["values"], subst):
            if value not in node[leaf]:
                node[leaf].append(value)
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


# ---------------------------------------------------------------- h. Codex hooks.json

def codex_hooks_bytes() -> bytes:
    text = (GLOBAL / "codex" / "hooks.json.in").read_text(encoding="utf-8")
    text = text.replace("{SCRIPTS}", (HARNESS / "plugin" / "scripts").resolve().as_posix())
    json.loads(text)  # the template must stay valid JSON
    # LF on every computer: Codex trusts the hook definition, so the bytes must not depend on git's line endings.
    return ("\n".join(text.splitlines()) + "\n").encode("utf-8")


def step_codex_hooks(run: Run) -> None:
    print("== h. ~/.codex/hooks.json")
    dest = CODEX_DIR / "hooks.json"
    before = dest.read_bytes() if dest.is_file() else None
    install_bytes(run, codex_hooks_bytes(), dest)
    if not run.check and before is not None and dest.read_bytes() != before:
        print("NOTE: the Codex hooks changed: Codex skips them until you trust them again (step j).")


# ---------------------------------------------------------------- i. Codex config.toml

CODEX_KEYS = (  # (top-level key, TOML value); every other byte of config.toml is kept
    ("model", '"gpt-6.2-sol"'),
    ("model_reasoning_effort", '"high"'),
    ("project_root_markers", '[".cmroot"]'),
    # Codex cuts the project instructions (global + Projects + project AGENTS.md together) at this many bytes; its default
    # 32768 loaded only 5203 of party-runner's 10827 bytes on 2026-12-14.
    ("project_doc_max_bytes", "131072"),
    # Without it Codex reads hc's fast typed text as a paste and turns the Enter that ends it into a newline: a child's
    # `hc send` report stayed in the orchestrator's input box unsent (2026-12-14).
    ("disable_paste_burst", "true"),
)
MARKETPLACE_TABLE = "[marketplaces.party-runner]"
OLD_MARKETPLACE = Path(r"C:\CM\Godot\party-runner")
NEW_MARKETPLACE = PROJECTS / "party-runner"
KEY_RE = re.compile(r"""\s*([A-Za-z0-9_-]+|"[^"]*"|'[^']*')\s*=""")
TRIPLE = ('"' * 3, "'" * 3)


def toml_depth(text: str, depth: int) -> int:
    """Bracket depth after `text`, skipping strings and comments (enough for config.toml's one-line strings)."""
    i, n = 0, len(text)
    while i < n:
        c = text[i]
        if c == "#":
            break
        if c in "\"'":
            q = text[i:i + 3] if text[i:i + 3] in TRIPLE else c
            j = i + len(q)
            while True:
                j = text.find(q, j)
                if j < 0:
                    return depth
                if q == '"' and text[j - 1] == "\\":
                    j += 1
                    continue
                break
            i = j + len(q)
            continue
        if c in "[{":
            depth += 1
        elif c in "]}":
            depth -= 1
        i += 1
    return depth


def top_level_keys(lines: list[str]) -> tuple[dict[str, tuple[int, int]], int]:
    """{key: (first line, last line)} of the statements before the first table, and the index of that table's header."""
    keys: dict[str, tuple[int, int]] = {}
    i = 0
    while i < len(lines):
        if lines[i].lstrip().startswith("["):
            return keys, i
        m = KEY_RE.match(lines[i])
        if m:
            depth, j = toml_depth(lines[i][m.end():], 0), i
            while depth > 0 and j + 1 < len(lines):
                j += 1
                depth = toml_depth(lines[j], depth)
            keys[m.group(1).strip("\"'")] = (i, j)
            i = j + 1
            continue
        i += 1
    return keys, len(lines)


def toml_string(raw: str) -> str | None:
    raw = raw.strip()
    if len(raw) >= 2 and raw[0] == raw[-1] == "'":
        return raw[1:-1]
    if len(raw) >= 2 and raw[0] == raw[-1] == '"':
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return None
    return None


def norm_win(p: str) -> str:
    if p.startswith("\\\\?\\"):
        p = p[4:]
    return os.path.normcase(os.path.normpath(p))


TELEGRAM_DIR = HARNESS / "codex-telegram"
TELEGRAM_MCP_TABLE = "[mcp_servers.telegram]"


def telegram_mcp_values() -> dict[str, str] | None:
    """The keys of [mcp_servers.telegram]: node running the repo's mcp-server.js (None when node is not found)."""
    node = shutil.which("node")
    if not node:
        return None
    script = TELEGRAM_DIR / "src" / "mcp-server.js"
    # approve: Codex runs the tools without asking; a phone conversation has nobody at the terminal to answer.
    return {"command": f"'{Path(node)}'", "args": f"['{script}']", "default_tools_approval_mode": '"approve"'}


def edit_telegram_mcp(lines: list[str], eol: str, changes: list[str], notes: list[str]) -> None:
    """Point [mcp_servers.telegram] at the repo's bridge (command, args); every other key of the table stays."""
    values = telegram_mcp_values()
    if values is None:
        notes.append(f"{TELEGRAM_MCP_TABLE}: node is not on PATH; left alone")
        return
    header = next((i for i, l in enumerate(lines) if l.strip() == TELEGRAM_MCP_TABLE), None)
    if header is None:
        if lines and lines[-1].strip():
            lines.append(eol)
        lines.append(TELEGRAM_MCP_TABLE + eol)
        lines.extend(f"{k} = {v}{eol}" for k, v in values.items())
        changes.append(f"added {TELEGRAM_MCP_TABLE} ({values['args']})")
        return
    for key, value in values.items():
        end = next((i for i in range(header + 1, len(lines)) if lines[i].lstrip().startswith("[")), len(lines))
        found = None
        i = header + 1
        while i < end:
            m = KEY_RE.match(lines[i])
            if m:
                depth, j = toml_depth(lines[i][m.end():], 0), i
                while depth > 0 and j + 1 < end:
                    j += 1
                    depth = toml_depth(lines[j], depth)
                if m.group(1).strip("\"'") == key:
                    found = (i, j)
                    break
                i = j + 1
                continue
            i += 1
        new_line = f"{key} = {value}{eol}"
        if found is None:
            lines.insert(header + 1, new_line)
            changes.append(f"{TELEGRAM_MCP_TABLE} added {new_line.strip()}")
            continue
        a, b = found
        old = " ".join(l.strip() for l in lines[a:b + 1])
        if old.split("=", 1)[1].strip() == value:
            continue
        lines[a:b + 1] = [new_line]
        changes.append(f"{TELEGRAM_MCP_TABLE} {old} -> {new_line.strip()}")
    if not any(c.startswith(TELEGRAM_MCP_TABLE) or TELEGRAM_MCP_TABLE in c for c in changes):
        notes.append(f"{TELEGRAM_MCP_TABLE}: already")


def edit_codex_config(text: str) -> tuple[str, list[str], list[str]]:
    """The new text, the changes made, and notes (states that need no change or that this script will not change)."""
    eol = "\r\n" if "\r\n" in text else "\n"
    lines = text.splitlines(keepends=True)
    if lines and not lines[-1].endswith(("\n", "\r")):
        lines[-1] += eol
    changes: list[str] = []
    notes: list[str] = []
    for key, value in CODEX_KEYS:
        keys, first_table = top_level_keys(lines)
        new_line = f"{key} = {value}{eol}"
        if key in keys:
            a, b = keys[key]
            if "".join(lines[a:b + 1]).split("=", 1)[1].split("#", 1)[0].strip() == value:
                notes.append(f"{key} = {value}: already")
                continue
            old = " ".join(l.strip() for l in lines[a:b + 1])
            lines[a:b + 1] = [new_line]
            changes.append(f"{old} -> {new_line.strip()}")
        else:
            at = min(max((b for _, b in keys.values()), default=-1) + 1, first_table)
            lines.insert(at, new_line)
            changes.append(f"added {new_line.strip()}")

    edit_telegram_mcp(lines, eol, changes, notes)

    header = next((i for i, l in enumerate(lines) if l.strip() == MARKETPLACE_TABLE), None)
    if header is None:
        notes.append(f"{MARKETPLACE_TABLE}: not present, nothing to fix")
        return "".join(lines), changes, notes
    end = next((i for i in range(header + 1, len(lines)) if lines[i].lstrip().startswith("[")), len(lines))
    src = next((i for i in range(header + 1, end) if (m := KEY_RE.match(lines[i])) and m.group(1) == "source"), None)
    current = toml_string(lines[src].split("=", 1)[1]) if src is not None else None
    if current is None:
        notes.append(f"{MARKETPLACE_TABLE}: no readable source line; left alone")
    elif norm_win(current) == norm_win(str(NEW_MARKETPLACE)):
        notes.append(f"{MARKETPLACE_TABLE} source {current}: already")
    elif norm_win(current) != norm_win(str(OLD_MARKETPLACE)):
        notes.append(f"{MARKETPLACE_TABLE} source {current}: not the old path; left alone")
    elif not (NEW_MARKETPLACE / ".agents" / "plugins" / "marketplace.json").is_file():
        notes.append(f"{MARKETPLACE_TABLE}: {NEW_MARKETPLACE} has no .agents/plugins/marketplace.json; left at {current}")
    else:
        indent = lines[src][:len(lines[src]) - len(lines[src].lstrip())]
        new_line = f"{indent}source = '\\\\?\\{NEW_MARKETPLACE}'{eol}"
        changes.append(f"{MARKETPLACE_TABLE} {lines[src].strip()} -> {new_line.strip()}")
        lines[src] = new_line
    return "".join(lines), changes, notes


def step_codex_config(run: Run) -> None:
    print("== i. ~/.codex/config.toml")
    dest = CODEX_DIR / "config.toml"
    label = str(dest)
    raw = dest.read_bytes() if dest.is_file() else b""
    bom = b"\xef\xbb\xbf" if raw.startswith(b"\xef\xbb\xbf") else b""
    try:
        text = raw[len(bom):].decode("utf-8")
    except UnicodeDecodeError as e:
        run.skipped(label, f"not UTF-8 ({e}); fix it by hand first")
        return
    new, changes, notes = edit_codex_config(text)
    for n in notes:
        print(f"  {n}")
        if "left at" in n:
            run.all_set = False
    if not changes:
        run.report(label, "already")
        return
    if run.check:
        run.not_set(label, "missing" if not dest.is_file() else "; ".join(changes))
        return
    run.backup(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(bom + new.encode("utf-8"))
    for c in changes:
        print(f"  {c}")
    run.report(label, "done")


# ---------------------------------------------------------------- j. Codex hook trust (check only)

TRUST_STEP = ("one-time step: run `codex` outside herdr, choose \"Trust all and continue\" on \"Hooks need review\" "
              "(or /hooks), then run this script with --check again")
STATE_HEADER_RE = re.compile(r"^\s*\[\s*hooks\.state\.(.+?)\s*\]\s*$")
STATE_TABLE_RE = re.compile(r"^\s*\[\s*hooks\.state\s*\]\s*$")


def trusted_hook_keys(text: str) -> set[tuple[str, str, str, str]]:
    """(normalized hooks.json path, event, group, hook) of every hooks.state entry of config.toml."""
    found = set()
    in_state_table = False
    for line in text.splitlines():
        raw = None
        m = STATE_HEADER_RE.match(line)
        if m:
            raw, in_state_table = m.group(1), False
        elif STATE_TABLE_RE.match(line):
            in_state_table = True
            continue
        elif line.lstrip().startswith("["):
            in_state_table = False
            continue
        elif in_state_table and (k := KEY_RE.match(line)):
            raw = k.group(1)
        if raw is None:
            continue
        key = toml_string(raw)
        if key is None or key.count(":") < 3:
            continue
        path, event, group, hook = key.rsplit(":", 3)
        found.add((norm_win(path), event, group, hook))
    return found


def snake(event: str) -> str:
    """SessionStart -> session_start, PreToolUse -> pre_tool_use (the event part of a hooks.state key)."""
    return re.sub(r"(?<!^)(?=[A-Z])", "_", event).lower()


def step_codex_trust(run: Run) -> None:
    print("== j. Codex hook trust (check only)")
    events = json.loads(codex_hooks_bytes())["hooks"]
    path = norm_win(str(CODEX_DIR / "hooks.json"))
    config = CODEX_DIR / "config.toml"
    have = trusted_hook_keys(config.read_text(encoding="utf-8-sig")) if config.is_file() else set()
    missing = [f"{snake(event)}:{g}:{h}" for event, groups in events.items() for g, group in enumerate(groups)
               for h in range(len(group["hooks"])) if (path, snake(event), str(g), str(h)) not in have]
    label = f"trust of {CODEX_DIR / 'hooks.json'}"
    if missing:
        run.not_set(label, f"no hooks.state entry for {', '.join(missing)}")
        print(TRUST_STEP)
    else:
        run.report(label, "already (an entry exists; whether its hash still matches is not checked)")

# ---------------------------------------------------------------- k. PowerShell launchers

LAUNCHERS = GLOBAL / "powershell" / "launchers.ps1"
PROFILE_BEGIN = "# >>> CM Projects launchers (tools/setup.py step k; edit the repo file, not this block) >>>"
PROFILE_END = "# <<< CM Projects launchers <<<"
POLICY_KEY = r"Software\Microsoft\PowerShell\1\ShellIds\Microsoft.PowerShell"
POLICY_OK = {"remotesigned", "unrestricted", "bypass"}


def documents_dir() -> Path:
    """The user's Documents folder (often moved into OneDrive); under --home, <home>/Documents."""
    if HOME != Path.home():
        return HOME / "Documents"
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER,
                            r"Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") as k:
            value, _ = winreg.QueryValueEx(k, "Personal")
            return Path(os.path.expandvars(str(value)))
    except OSError:
        return HOME / "Documents"


def profile_paths() -> list[Path]:
    """Windows PowerShell 5.1's profile, and PowerShell 7's when pwsh is installed or its folder exists."""
    docs = documents_dir()
    paths = [docs / "WindowsPowerShell" / "Microsoft.PowerShell_profile.ps1"]
    ps7 = docs / "PowerShell"
    if shutil.which("pwsh") or ps7.is_dir():
        paths.append(ps7 / "Microsoft.PowerShell_profile.ps1")
    return paths


def profile_block() -> str:
    return "\r\n".join([
        PROFILE_BEGIN,
        f"$cmLaunchers = '{LAUNCHERS}'",
        "if (Test-Path -LiteralPath $cmLaunchers) { . $cmLaunchers }",
        PROFILE_END,
    ]) + "\r\n"


def with_profile_block(text: str) -> str:
    """`text` with the managed block replaced, or appended when it is not there."""
    block = profile_block()
    start = text.find(PROFILE_BEGIN)
    if start != -1:
        end = text.find(PROFILE_END, start)
        if end != -1:
            end += len(PROFILE_END)
            if text[end:end + 2] == "\r\n":
                end += 2
            elif text[end:end + 1] == "\n":
                end += 1
            return text[:start] + block + text[end:]
    if text and not text.endswith("\n"):
        text += "\r\n"
    return text + block


def step_powershell(run: Run) -> None:
    print("== k. PowerShell launchers (claude/codex --tg --yolo)")
    for path in profile_paths():
        raw = path.read_bytes() if path.is_file() else b""
        bom = raw.startswith(b"\xef\xbb\xbf")
        current = raw[3:].decode("utf-8") if bom else raw.decode("utf-8", errors="surrogateescape")
        new = with_profile_block(current)
        data = (b"\xef\xbb\xbf" if bom else b"") + new.encode("utf-8", errors="surrogateescape")
        install_bytes(run, data, path)

    label = "PowerShell execution policy (CurrentUser)"
    if HOME != Path.home():
        run.report(label, "not touched (--home)")
        return
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, POLICY_KEY) as k:
            current, _ = winreg.QueryValueEx(k, "ExecutionPolicy")
    except OSError:
        current = None
    if current is not None and str(current).lower() in POLICY_OK:
        run.report(f"{label} = {current}", "already")
    elif run.check:
        run.not_set(label, f"is {current or 'Undefined'}: the profile and npm's codex.ps1 do not run")
    else:
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, POLICY_KEY) as k:
            winreg.SetValueEx(k, "ExecutionPolicy", 0, winreg.REG_SZ, "RemoteSigned")
        run.report(f"{label} = RemoteSigned", "done")


# ---------------------------------------------------------------- l. Codex Telegram bridge

OLD_CODEX_TG = "codex-tg.cmd"  # the 2026-12-14 launcher of ~/.codex/telegram-bridge-cm, replaced by `codex --tg`


def step_codex_telegram(run: Run) -> None:
    print("== l. Codex Telegram bridge (codex --tg)")
    # Packages of harness/codex-telegram (node_modules is not in git).
    lock = TELEGRAM_DIR / "package-lock.json"
    marker = TELEGRAM_DIR / "node_modules" / ".package-lock.json"
    label = f"{TELEGRAM_DIR / 'node_modules'}"
    if marker.is_file() and marker.stat().st_mtime >= lock.stat().st_mtime:
        run.report(label, "already")
    elif run.check:
        run.not_set(label, "missing" if not marker.is_file() else "older than package-lock.json")
    else:
        npm = shutil.which("npm")
        if not npm:
            run.skipped(label, "npm is not on PATH")
        else:
            import subprocess
            r = subprocess.run([npm, "ci", "--no-audit", "--no-fund"], cwd=TELEGRAM_DIR, capture_output=True, text=True)
            if r.returncode == 0:
                run.report(label, "done (npm ci)")
            else:
                run.skipped(label, f"npm ci failed: {(r.stderr or r.stdout).strip()[-300:]}")

    # The bot and the user come from the Claude Telegram plugin (harness/codex-telegram/src/common.js).
    tg = CLAUDE_DIR / "channels" / "telegram"
    label = f"Claude Telegram pairing ({tg})"
    token_ok = (tg / ".env").is_file() and "TELEGRAM_BOT_TOKEN=" in (tg / ".env").read_text(encoding="utf-8", errors="ignore")
    try:
        paired = bool(json.loads((tg / "access.json").read_text(encoding="utf-8")).get("allowFrom"))
    except (OSError, ValueError):
        paired = False
    if token_ok and paired:
        run.report(label, "already")
    else:
        run.all_set = False
        run.report(label, "missing: set up and pair the Claude Telegram plugin (claude --tg) first; codex --tg uses its bot")

    # The old launcher of the earlier bridge.
    old = LOCAL_BIN / OLD_CODEX_TG
    if old.is_file() and "telegram-bridge-cm" in old.read_text(encoding="utf-8", errors="ignore"):
        if run.check:
            run.not_set(str(old), "old launcher (use codex --tg)")
        else:
            run.backup(old)
            old.unlink()
            run.report(str(old), "removed (use codex --tg)")
    old_dir = CODEX_DIR / "telegram-bridge-cm"
    if old_dir.is_dir():
        print(f"  {old_dir}: the earlier bridge, no longer used; delete it by hand when you like")


# ---------------------------------------------------------------- main

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="print the state, change nothing")
    ap.add_argument("--home", metavar="DIR", help="use DIR as the user home and leave step a alone (a test run)")
    args = ap.parse_args()
    run = Run(args.check)
    if args.home:
        set_home(Path(args.home).resolve())
        print(f"home: {HOME} (test run)")
        print("== a. output and capture folders")
        run.report("folders and user variables", "not touched (--home)")
    else:
        step_captures(run)
    step_claude_md(run)
    step_wrappers(run)
    step_support_files(run)
    step_settings(run)
    step_plugin(run)
    step_tools(run)
    step_codex_hooks(run)
    step_codex_config(run)
    step_codex_trust(run)
    step_powershell(run)
    step_codex_telegram(run)

    print(SNIPPING_NOTE)
    if run.failed:
        return 1
    return 0 if (run.all_set or not run.check) else 2


if __name__ == "__main__":
    sys.exit(main())
