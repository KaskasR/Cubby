"""One place that prepares Cognee for every script and for the API server.

Import this module before using cognee. It:
- loads the repo-root .env (LLM_PROVIDER, LLM_API_KEY, ...) so it works from any folder,
- keeps Cognee's memory on disk inside the repo (.cognee_system/, .data_storage/),
  which is what lets memory survive a restart. Both folders are gitignored.
"""
from pathlib import Path

from dotenv import load_dotenv

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"

load_dotenv(REPO_ROOT / ".env")

import cognee  # noqa: E402  (must come after .env is loaded)

cognee.config.system_root_directory(str(REPO_ROOT / ".cognee_system"))
cognee.config.data_root_directory(str(REPO_ROOT / ".data_storage"))


def dataset_name_for(path: Path) -> str:
    """One dataset per source file: data/incident_note.md -> 'incident_note'."""
    return path.stem


def source_files() -> list[Path]:
    """Every sample source in data/, in a stable order. Checkpoint files go to build_history instead."""
    return sorted(p for p in DATA_DIR.glob("*.md") if p.is_file() and not p.name.startswith("checkpoint_"))


__all__ = ["cognee", "REPO_ROOT", "DATA_DIR", "dataset_name_for", "source_files"]
