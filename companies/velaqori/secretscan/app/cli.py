"""CLI: scoped scanning with redacted, machine-readable output.

Exit codes: 0 clean, 1 candidates found (with --fail-on-findings), 2 error (bad config, git failure,
bad path). An error is never reported as clean.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from app.config import CONFIG_NAME, ConfigError, load
from app.gitstaged import GitError, install_hook, scan_staged
from app.scanner import scan


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="secretscan",
                                     description="Scan an explicitly selected directory for secret candidates.")
    parser.add_argument("root", nargs="?", default=".", help="Directory to scan (default: current directory).")
    parser.add_argument("--json", help="Write a redacted JSON report to this path.")
    parser.add_argument("--fail-on-findings", action="store_true", help="Exit 1 when candidates are found.")
    parser.add_argument("--config", help=f"Config file (default: <root>/{CONFIG_NAME} if present).")
    parser.add_argument("--staged", action="store_true", help="Scan staged git content (for pre-commit).")
    parser.add_argument("--install-hook", action="store_true", help="Install a git pre-commit hook and exit.")
    args = parser.parse_args(argv)
    try:
        if args.install_hook:
            print(f"installed {install_hook(args.root)}")
            return 0
        cfg_path = args.config
        if cfg_path is None and (Path(args.root) / CONFIG_NAME).is_file():
            cfg_path = Path(args.root) / CONFIG_NAME
        config = load(cfg_path)
        report = scan_staged(args.root, config) if args.staged else scan(args.root, config=config)
        for f in report.findings:
            print(f"[{f.severity}] {f.file}:{f.line} {f.title}: {f.redacted}")
        for s in report.skipped:
            print(f"skipped: {s}")
        print(f"scanned {report.files_scanned} file(s); {len(report.findings)} candidate(s); "
              f"{report.suppressed} line(s) suppressed inline.")
        print("Candidates are not confirmed credentials; values are redacted.")
        if args.json:
            Path(args.json).write_text(report.to_json())
        return 1 if (args.fail_on_findings and report.findings) else 0
    except (ValueError, GitError) as exc:     # ConfigError is a ValueError
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
