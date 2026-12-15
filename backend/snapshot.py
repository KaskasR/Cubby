"""Snapshot or restore the Cognee storage folders (used by POST /reset).

    python backend/snapshot.py save     # after loading the pre-demo memory
    python backend/snapshot.py restore
"""
import shutil
import sys

from cognee_setup import REPO_ROOT

FOLDERS = [".cognee_system", ".data_storage"]
SNAP = REPO_ROOT / ".snapshots"


def save() -> None:
    shutil.rmtree(SNAP, ignore_errors=True)
    SNAP.mkdir()
    for f in FOLDERS:
        shutil.copytree(REPO_ROOT / f, SNAP / f)


def restore() -> None:
    (REPO_ROOT / ".suggestions.json").unlink(missing_ok=True)
    for f in FOLDERS:
        shutil.rmtree(REPO_ROOT / f, ignore_errors=True)
        shutil.copytree(SNAP / f, REPO_ROOT / f)


if __name__ == "__main__":
    {"save": save, "restore": restore}[sys.argv[1]]()
    print("ok")
