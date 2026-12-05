"""Standalone scoped File Integrity Monitoring CLI for FileGuard."""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path, PurePosixPath
import stat
import sys
from typing import Sequence

from . import integrity


class FileGuardCliError(ValueError):
    """Raised when monitoring scope or baseline state is invalid."""


def _resolve_scope(directory: Path) -> Path:
    try:
        resolved = Path(directory).expanduser().resolve(strict=True)
    except OSError as exc:
        raise FileGuardCliError("monitored directory is unavailable") from exc
    if not resolved.is_dir():
        raise FileGuardCliError("monitored target must be an existing directory")
    return resolved


def _collect_entries(root: Path, *, exclude: set[Path] | None = None) -> tuple[list[integrity.ManifestEntry], list[str]]:
    excluded = exclude or set()
    entries: list[integrity.ManifestEntry] = []
    inaccessible: list[str] = []

    for current, dirs, files in os.walk(root, topdown=True, followlinks=False):
        cur_path = Path(current)
        dirs[:] = sorted(d for d in dirs if not (cur_path / d).is_symlink())
        for fname in sorted(files):
            candidate = cur_path / fname
            rel = candidate.relative_to(root).as_posix()
            if candidate.is_symlink():
                continue
            try:
                if candidate.resolve(strict=True) in excluded:
                    continue
                flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0)
                fd = os.open(candidate, flags)
                with os.fdopen(fd, "rb") as stream:
                    st = os.fstat(stream.fileno())
                    if not stat.S_ISREG(st.st_mode):
                        continue
                    digest = integrity.sha256_stream(stream)
                    entries.append(
                        integrity.ManifestEntry(
                            uid=rel,
                            file_id=len(entries) + 1,
                            display_name=rel,
                            sha256=digest,
                            size_bytes=st.st_size,
                        )
                    )
            except OSError:
                inaccessible.append(rel)
    return entries, inaccessible


def create_baseline_file(root: Path, destination: Path) -> dict:
    base = _resolve_scope(root)
    target = Path(destination).expanduser()
    if target.exists() or target.is_symlink():
        raise FileGuardCliError("refusing to overwrite existing baseline file")
    parent = target.parent.resolve(strict=True)
    final_path = parent / target.name
    entries, inaccessible = _collect_entries(base, exclude={final_path})
    if inaccessible:
        raise FileGuardCliError(f"cannot create trusted baseline with {len(inaccessible)} inaccessible file(s)")
    doc = {
        "schema": "fileguard-baseline-v1",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "root": str(base),
        "manifest": integrity.build_manifest(entries),
    }
    final_path.write_text(json.dumps(doc, indent=2), encoding="utf-8")
    return doc


def scan_against_baseline(baseline_path: Path, root: Path | None = None) -> dict:
    bpath = Path(baseline_path).expanduser().resolve(strict=True)
    try:
        doc = json.loads(bpath.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise FileGuardCliError("baseline file is unreadable or malformed JSON") from exc
    if not isinstance(doc, dict) or doc.get("schema") != "fileguard-baseline-v1":
        raise FileGuardCliError("unsupported FileGuard baseline schema")
    manifest = doc.get("manifest")
    if not isinstance(manifest, list):
        raise FileGuardCliError("baseline manifest must be a list")
    for item in manifest:
        if not isinstance(item, dict) or not isinstance(item.get("uid"), str) or not isinstance(item.get("sha256"), str):
            raise FileGuardCliError("baseline manifest entry is malformed")
        rel = PurePosixPath(item["uid"])
        if rel.is_absolute() or ".." in rel.parts:
            raise FileGuardCliError("baseline manifest contains unsafe path")

    target_root = _resolve_scope(root if root is not None else Path(str(doc.get("root", ""))))
    current_entries, inaccessible = _collect_entries(target_root, exclude={bpath})
    comparisons = integrity.compare_to_baseline(manifest, current_entries)
    findings = []
    for comp in comparisons:
        if comp.kind == "matched":
            continue
        findings.append({
            "kind": comp.kind,
            "severity": integrity.DEFAULT_SEVERITY.get(comp.kind, "medium"),
            "display_name": comp.display_name,
            "expected_sha256": comp.expected_sha256,
            "observed_sha256": comp.observed_sha256,
            "explanation": comp.explanation,
            "remediation": (
                "Verify whether the file modification, addition, or deletion was authorized; "
                "FileGuard never modifies, deletes, or repairs monitored files automatically."
            ),
        })
    for rel in inaccessible:
        findings.append({
            "kind": "inaccessible",
            "severity": "high",
            "display_name": rel,
            "expected_sha256": "",
            "observed_sha256": "",
            "explanation": f"'{rel}' could not be read during integrity scan.",
            "remediation": "Check file permissions and storage health; an unreadable file is not clean.",
        })
    counts = {
        "matched": sum(1 for c in comparisons if c.kind == "matched"),
        "changed": sum(1 for c in comparisons if c.kind == "changed"),
        "missing": sum(1 for c in comparisons if c.kind == "missing"),
        "new": sum(1 for c in comparisons if c.kind == "new"),
        "inaccessible": len(inaccessible),
    }
    return {
        "scanned_at": datetime.now(timezone.utc).isoformat(),
        "root": str(target_root),
        "baseline": str(bpath),
        "counts": counts,
        "findings": findings,
        "disclaimer": (
            "FileGuard monitors an explicit directory scope in read-only mode. "
            "An attacker with write access to both files and the baseline can evade detection "
            "unless the baseline is stored or authenticated separately."
        ),
    }


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="fileguard",
        description="Scoped file integrity baseline and change detection CLI.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    b = sub.add_parser("baseline", help="create an initial file-integrity baseline")
    b.add_argument("directory", type=Path)
    b.add_argument("output", type=Path)

    s = sub.add_parser("scan", help="rescan a directory against a FileGuard baseline")
    s.add_argument("baseline_file", type=Path)
    s.add_argument("--root", type=Path, default=None, help="override monitored directory")
    s.add_argument("--json", action="store_true", dest="as_json")

    args = parser.parse_args(argv)
    try:
        if args.command == "baseline":
            doc = create_baseline_file(args.directory, args.output)
            print(f"Created FileGuard baseline for {len(doc['manifest'])} file(s): {args.output}")
            return 0

        report = scan_against_baseline(args.baseline_file, root=args.root)
        if args.as_json:
            print(json.dumps(report, indent=2))
        else:
            c = report["counts"]
            print(
                f"Scan summary: matched={c['matched']} changed={c['changed']} "
                f"missing={c['missing']} new={c['new']} inaccessible={c['inaccessible']}"
            )
            for item in report["findings"]:
                print(f"[{item['severity']}] {item['kind']}: {item['display_name']}")
        return 1 if report["findings"] else 0
    except (OSError, FileGuardCliError) as exc:
        print(f"fileguard: error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
