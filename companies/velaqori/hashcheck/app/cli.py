"""Command-line interface for hashing and manifest verification."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys
from typing import Sequence

from .hashing import HashCheckError, hash_file
from .manifest import ManifestError, build_manifest, load_manifest, verify_manifest, write_manifest


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="hashcheck", description="Hash files and verify local integrity manifests.")
    commands = parser.add_subparsers(dest="command", required=True)

    hashing = commands.add_parser("hash", help="calculate SHA-256 for one or more files")
    hashing.add_argument("paths", nargs="+", type=Path)
    hashing.add_argument("--json", action="store_true", dest="as_json")

    manifest = commands.add_parser("manifest", help="create or verify a directory manifest")
    actions = manifest.add_subparsers(dest="action", required=True)
    create = actions.add_parser("create", help="create a baseline JSON manifest")
    create.add_argument("root", type=Path)
    create.add_argument("destination", type=Path)
    verify = actions.add_parser("verify", help="compare a directory with a baseline")
    verify.add_argument("root", type=Path)
    verify.add_argument("manifest", type=Path)
    verify.add_argument("--json", action="store_true", dest="as_json")
    return parser


def _print_json(value: object) -> None:
    print(json.dumps(value, indent=2, sort_keys=True))


def main(argv: Sequence[str] | None = None) -> int:
    args = _parser().parse_args(argv)
    try:
        if args.command == "hash":
            results = []
            for path in args.paths:
                digest = hash_file(path)
                results.append({"path": str(digest.path), "size": digest.size, "sha256": digest.sha256})
            if args.as_json:
                _print_json(results)
            else:
                for item in results:
                    print(f'{item["sha256"]}  {item["path"]} ({item["size"]} bytes)')
            return 0

        if args.action == "create":
            manifest = build_manifest(args.root, exclude_paths=[args.destination])
            destination = write_manifest(manifest, args.destination)
            print(f"Created SHA-256 manifest for {len(manifest['files'])} file(s): {destination}")
            return 0

        manifest = load_manifest(args.manifest)
        report = verify_manifest(args.root, manifest, exclude_paths=[args.manifest])
        if args.as_json:
            _print_json(report)
        else:
            for item in report["files"]:
                print(f'{item["status"]:12} {item["path"]}')
            print("Summary: " + ", ".join(f"{key}={value}" for key, value in report["summary"].items()))
        differences = sum(report["summary"][key] for key in ("changed", "missing", "new", "inaccessible"))
        return 1 if differences else 0
    except (HashCheckError, ManifestError) as exc:
        print(f"hashcheck: error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
