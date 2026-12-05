"""CLI. Exit codes: 0 all match, 1 any mismatch, 2 any error / nothing verified (never 0 on failure)."""
from __future__ import annotations

import argparse
import json
import sys

from .core import HashError, digest_file, verify, verify_manifest


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="hashcheck", description="Compute and verify file hashes.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    d = sub.add_parser("digest", help="print hashes of files")
    d.add_argument("files", nargs="+"); d.add_argument("--algo", default="sha256"); d.add_argument("--allow-weak", action="store_true")
    v = sub.add_parser("verify", help="verify one file against an expected hash")
    v.add_argument("file"); v.add_argument("expected"); v.add_argument("--algo"); v.add_argument("--allow-weak", action="store_true")
    m = sub.add_parser("manifest", help="verify a sha256sum-style manifest")
    m.add_argument("manifest"); m.add_argument("--base"); m.add_argument("--algo"); m.add_argument("--allow-weak", action="store_true")
    for p in (v, m):
        p.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)

    if a.cmd == "digest":
        rc = 0
        for f in a.files:
            try:
                print(f"{digest_file(f, a.algo, a.allow_weak)}  {f}")
            except (HashError, OSError) as exc:
                print(f"error: {f}: {exc}", file=sys.stderr); rc = 2
        return rc
    try:
        results = [verify(a.file, a.expected, a.algo, a.allow_weak)] if a.cmd == "verify" else \
            verify_manifest(a.manifest, a.base, a.algo, a.allow_weak)
    except (OSError, UnicodeDecodeError) as exc:
        print(f"error: {exc}", file=sys.stderr); return 2
    if a.json:
        print(json.dumps([r.__dict__ for r in results], indent=2))
    else:
        for r in results:
            print(f"{r.status.upper():8} {r.path}" + (f"  ({r.detail})" if r.detail else ""))
    if not results or any(r.status == "error" for r in results):
        return 2
    return 1 if any(r.status == "mismatch" for r in results) else 0


if __name__ == "__main__":
    raise SystemExit(main())
