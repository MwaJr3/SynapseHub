"""Offline directory integrity CLI: `python -m app.dirscan baseline DIR out.json` / `check DIR baseline.json`.

Safety: never follows symlinks (they are recorded, not read), stays under the given root, bounded file count and
per-file size, unreadable files are reported as `unreadable` (never silently treated as unchanged), and the exit
code distinguishes drift (1) from a scan that could not complete (2) from a clean match (0)."""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

from .integrity import sha256_stream

MAX_FILES = 50_000
MAX_FILE_BYTES = 512 * 1024 * 1024


class ScanError(Exception):
    pass


def snapshot(root: str | Path, exclude: tuple[str, ...] = (), max_files: int = MAX_FILES) -> dict:
    base = Path(root)
    if not base.is_dir():
        raise ScanError(f"{root!r} is not a directory")
    base = base.resolve()
    entries: dict[str, dict] = {}
    for dirpath, dirnames, filenames in os.walk(base, followlinks=False):
        dirnames[:] = sorted(d for d in dirnames if d not in exclude)
        for name in sorted(filenames):
            if name in exclude:
                continue
            path = Path(dirpath) / name
            rel = path.relative_to(base).as_posix()
            if len(entries) >= max_files:
                raise ScanError(f"more than {max_files} files; refusing a partial scan")
            if path.is_symlink():
                entries[rel] = {"type": "symlink", "target": os.readlink(path)}
                continue
            try:
                size = path.stat().st_size
                if size > MAX_FILE_BYTES:
                    entries[rel] = {"type": "skipped", "reason": "too large", "size": size}
                    continue
                with path.open("rb") as fh:
                    entries[rel] = {"type": "file", "sha256": sha256_stream(fh), "size": size}
            except OSError as exc:
                entries[rel] = {"type": "unreadable", "reason": exc.__class__.__name__}
    return {"version": 1, "root_name": base.name, "files": entries}


def compare(baseline: dict, current: dict) -> dict:
    old, new = baseline["files"], current["files"]
    out = {"added": sorted(set(new) - set(old)), "removed": sorted(set(old) - set(new)),
           "modified": [], "unverifiable": []}
    for rel in sorted(set(old) & set(new)):
        a, b = old[rel], new[rel]
        if b["type"] in ("unreadable", "skipped") or a["type"] in ("unreadable", "skipped"):
            out["unverifiable"].append(rel)
        elif a != b:
            out["modified"].append(rel)
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="fileguard-dirscan")
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("baseline"); b.add_argument("directory"); b.add_argument("output"); b.add_argument("--exclude", action="append", default=[])
    c = sub.add_parser("check"); c.add_argument("directory"); c.add_argument("baseline"); c.add_argument("--exclude", action="append", default=[]); c.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    try:
        snap = snapshot(args.directory, tuple(args.exclude))
        if args.cmd == "baseline":
            Path(args.output).write_text(json.dumps(snap, indent=2, sort_keys=True))
            print(f"baseline written: {len(snap['files'])} entries")
            return 0
        diff = compare(json.loads(Path(args.baseline).read_text()), snap)
    except (ScanError, OSError, json.JSONDecodeError, KeyError) as exc:
        print(f"error: scan could not complete: {exc}", file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps(diff, indent=2))
    else:
        for k in ("added", "removed", "modified", "unverifiable"):
            for rel in diff[k]:
                print(f"{k:12} {rel}")
    if diff["unverifiable"]:
        print("warning: some files could not be verified; this is NOT a clean result", file=sys.stderr)
        return 2
    return 1 if (diff["added"] or diff["removed"] or diff["modified"]) else 0


if __name__ == "__main__":
    raise SystemExit(main())
