"""The backend's vendored engine must equal the CLI engine (single source of truth)."""
import importlib.util
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "sync_engine.py"


def _load():
    spec = importlib.util.spec_from_file_location("sync_engine", SCRIPT)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


def test_backend_engine_matches_cli_engine():
    mod = _load()
    if not mod.DST.is_dir():
        pytest.skip("backend engine directory not present in this checkout")
    assert mod.main(["--check"]) == 0, "run phishlens-cli/scripts/sync_engine.py"
