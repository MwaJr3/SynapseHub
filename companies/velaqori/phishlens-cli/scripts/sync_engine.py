"""Keep the PhishLens backend's engine identical to this CLI's engine (the single source of truth).

The backend deploys from its own root directory and cannot import across projects, so the engine is vendored.
  python scripts/sync_engine.py          # regenerate backend copies
  python scripts/sync_engine.py --check  # exit 1 if they differ (also enforced by tests/test_engine_sync.py)
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "app"
DST = ROOT.parent / "phishlens" / "backend" / "app" / "engine"
MODULES = ("parse", "rules", "report")
HEADER = ("# GENERATED from phishlens-cli/app/{m}.py by phishlens-cli/scripts/sync_engine.py.\n"
          "# Do not edit here: change the CLI engine, then run the sync script.\n")


def expected(module: str) -> str:
    return HEADER.format(m=module) + (SRC / f"{module}.py").read_text()


def main(argv: list[str] | None = None) -> int:
    check = "--check" in (argv if argv is not None else sys.argv[1:])
    if not DST.is_dir():
        print(f"error: backend engine directory not found: {DST}", file=sys.stderr)
        return 2
    drift = []
    for m in MODULES:
        target = DST / f"{m}.py"
        want = expected(m)
        if not target.exists() or target.read_text() != want:
            drift.append(m)
            if not check:
                target.write_text(want)
    if check and drift:
        print(f"engine drift in: {', '.join(drift)} — run scripts/sync_engine.py", file=sys.stderr)
        return 1
    print("in sync" if not drift or check else f"updated: {', '.join(drift)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
