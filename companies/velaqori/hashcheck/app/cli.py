"""Command-line interface for hashing, expected-digest comparison, and manifest verification."""
from __future__ import annotations

import argparse
import os
from pathlib import Path
import sys
from typing import Sequence

from .hashing import HashCheckError, compare_file_hash, hash_file
from .manifest import ManifestError, build_manifest, load_manifest, verify_manifest, write_manifest
from .reporting import (
    format_comparison_payload,
    format_comparison_text,
    format_digests_text,
    format_verification_text,
    to_json,
)


def _load_hmac_key(env_var: str | None) -> bytes | None:
    if not env_var:
        return None
    raw = os.environ.get(env_var, "")
    if not raw:
        raise ManifestError(f"environment variable {env_var} is not set or empty")
    key = raw.encode("utf-8")
    if len(key) < 16:
        raise ManifestError(f"HMAC key in {env_var} must be at least 16 bytes")
    return key


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="hashcheck",
        description="Calculate SHA-256 digests, compare expected hashes, and verify JSON manifests.",
    )
    commands = parser.add_subparsers(dest="command", required=True)

    hashing = commands.add_parser("hash", help="calculate SHA-256 for one or more files")
    hashing.add_argument("paths", nargs="+", type=Path)
    hashing.add_argument("--json", action="store_true", dest="as_json")

    compare = commands.add_parser("compare", help="compare a file's SHA-256 against an expected digest")
    compare.add_argument("path", type=Path)
    compare.add_argument("expected_sha256", help="expected 64-character hexadecimal SHA-256 digest")
    compare.add_argument("--json", action="store_true", dest="as_json")

    manifest = commands.add_parser("manifest", help="create or verify a directory manifest")
    actions = manifest.add_subparsers(dest="action", required=True)
    create = actions.add_parser("create", help="create a baseline JSON manifest")
    create.add_argument("root", type=Path)
    create.add_argument("destination", type=Path)
    create.add_argument(
        "--hmac-key-env",
        default="",
        help="optional environment variable holding >=16-byte secret key for HMAC baseline authentication",
    )

    verify = actions.add_parser("verify", help="compare a directory with a baseline")
    verify.add_argument("root", type=Path)
    verify.add_argument("manifest", type=Path)
    verify.add_argument(
        "--hmac-key-env",
        default="",
        help="optional environment variable holding >=16-byte secret key to verify baseline authenticity",
    )
    verify.add_argument("--json", action="store_true", dest="as_json")
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    args = _parser().parse_args(argv)
    try:
        if args.command == "hash":
            digests = [hash_file(path) for path in args.paths]
            if args.as_json:
                payload = [{"path": str(d.path), "size": d.size, "sha256": d.sha256} for d in digests]
                print(to_json(payload))
            else:
                print(format_digests_text(digests))
            return 0

        if args.command == "compare":
            comparison = compare_file_hash(args.path, args.expected_sha256)
            if args.as_json:
                print(to_json(format_comparison_payload(comparison)))
            else:
                print(format_comparison_text(comparison))
            return 0 if comparison.matched else 1

        hmac_key = _load_hmac_key(args.hmac_key_env)
        if args.action == "create":
            manifest_doc = build_manifest(
                args.root,
                exclude_paths=[args.destination],
                hmac_key=hmac_key,
            )
            destination = write_manifest(manifest_doc, args.destination)
            auth_note = " (HMAC-authenticated)" if hmac_key is not None else ""
            print(f"Created SHA-256 manifest{auth_note} for {len(manifest_doc['files'])} file(s): {destination}")
            return 0

        manifest_doc = load_manifest(args.manifest, hmac_key=hmac_key)
        report = verify_manifest(
            args.root,
            manifest_doc,
            exclude_paths=[args.manifest],
            hmac_key=hmac_key,
        )
        if args.as_json:
            print(to_json(report))
        else:
            print(format_verification_text(report))
        differences = sum(
            report["summary"][key] for key in ("changed", "missing", "new", "inaccessible")
        )
        return 1 if differences else 0
    except (HashCheckError, ManifestError) as exc:
        print(f"hashcheck: error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
