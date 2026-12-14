"""Set up the capture folders on this computer (Windows, stdlib only).

Creates D:\\CM\\Captures\\ and one subfolder per project under C:\\CM\\Projects,
and sets the user environment variable CM_CAPTURES. Idempotent.

  python tools/setup_captures.py           apply
  python tools/setup_captures.py --check   report only; exit 0 if all set, 2 if not
Exit 1: no D: drive, or the target lies in a Google Drive sync folder.
"""
from __future__ import annotations

import argparse
import ctypes
import os
import sys
from pathlib import Path

PROJECTS = Path(r"C:\CM\Projects")
CAPTURES = Path(r"D:\CM\Captures")
VAR = "CM_CAPTURES"
NOT_PROJECTS = {"tools"}
SYNC_MARKERS = ("googledrive", "google drive", "my drive", "drivefs")

SNIPPING_NOTE = (
    "Snipping Tool save folder: set it once to D:\\CM\\Captures (Settings > Screenshot save location); "
    "a Claude session asks you once per computer and records the answer."
)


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


def read_var() -> str | None:
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
            value, _ = winreg.QueryValueEx(k, VAR)
            return str(value)
    except FileNotFoundError:
        return None


def write_var(value: str) -> None:
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_SET_VALUE) as k:
        winreg.SetValueEx(k, VAR, 0, winreg.REG_SZ, value)
    # Tell running programs (Explorer, new shells) the environment changed.
    result = ctypes.c_size_t()
    ctypes.windll.user32.SendMessageTimeoutW(
        0xFFFF, 0x001A, 0, "Environment", 0x0002, 5000, ctypes.byref(result))  # WM_SETTINGCHANGE


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="print the state, change nothing")
    check = ap.parse_args().check

    if not Path("D:\\").exists():
        print("No D: drive on this computer: nothing changed. The capture folders live on D:\\CM\\Captures.")
        return 1
    if in_sync_folder(CAPTURES):
        print(f"{CAPTURES} is inside a Google Drive sync folder: refusing to create anything there.")
        return 1

    all_set = True
    targets = [CAPTURES] + [CAPTURES / name for name in projects()]
    for t in targets:
        if t.is_dir():
            print(f"folder {t}: already")
        elif check:
            print(f"folder {t}: missing")
            all_set = False
        else:
            t.mkdir(parents=True, exist_ok=True)
            print(f"folder {t}: done")

    current = read_var()
    if current == str(CAPTURES):
        print(f"user variable {VAR}={CAPTURES}: already")
    elif check:
        print(f"user variable {VAR}: {'not set' if current is None else 'is ' + current}")
        all_set = False
    else:
        write_var(str(CAPTURES))
        print(f"user variable {VAR}={CAPTURES}: done")

    print(SNIPPING_NOTE)
    return 0 if (all_set or not check) else 2


if __name__ == "__main__":
    sys.exit(main())
