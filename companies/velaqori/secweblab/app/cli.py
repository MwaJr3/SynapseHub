"""CLI: scan lab samples and emit findings with evidence and fixes."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from app.extract import scan_markup, scan_python
from app.findings import SEVERITY_NOTE
from app.training import run_lab


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="secweblab",
                                     description="Security code-review lab (in-repo samples only; passive analysis).")
    parser.add_argument("path", nargs="?", help="Lab sample file or directory (in-repo).")
    parser.add_argument("--lab", choices=("vulnerable", "hardened", "both"),
                        help="run the isolated in-process web security lab; no network listener is started")
    parser.add_argument("--json", action="store_true", help="Emit JSON output.")
    args = parser.parse_args(argv)
    try:
        if args.lab:
            fixtures = ("vulnerable", "hardened") if args.lab == "both" else (args.lab,)
            runs = [run_lab(fixture) for fixture in fixtures]
            result = {"runs": runs, "limitations": runs[0]["limitations"]}
            if args.json:
                print(json.dumps(result, indent=2))
            else:
                for run in runs:
                    print(f"{run['fixture']}: {run['status']}")
                    for check in run["checks"]:
                        state = "PASS" if check["passed"] else "FAIL"
                        print(f"  [{state}] {check['test_case']}: {check['observed']}")
                    for finding in run["findings"]:
                        print(f"  [{finding['severity']}] {finding['title']} — {finding['remediation']}")
            return 1 if any(run["findings"] for run in runs) else 0

        if not args.path:
            parser.error("provide a sample path or select --lab")
        if "://" in args.path or args.path.lower().startswith(("http:", "https:")):
            print(
                "error: secweblab refuses external or remote URLs; use --lab or a local sample path.",
                file=sys.stderr,
            )
            return 2
        root = Path(args.path)
        if root.is_symlink():
            print("error: symbolic links are not followed.", file=sys.stderr)
            return 2
        if not root.exists():
            print(f"error: path does not exist: {root}", file=sys.stderr)
            return 2
        files = sorted(p for p in root.rglob("*") if not p.is_symlink()) if root.is_dir() else [root]
        all_findings = []
        for f in files:
            if not f.is_file() or f.suffix not in (".html", ".py", ".md", ".txt"):
                continue
            text = f.read_text()
            fs = scan_markup(text, str(f)) + scan_python(text, str(f))
            all_findings.extend(fs)
        if args.json:
            print(json.dumps({"findings": [f.to_dict() for f in all_findings],
                              "count": len(all_findings),
                              "limitations": ("Passive analysis only; no execution/exploitation. "
                                              "Findings are discussion starting points, NOT proof. " + SEVERITY_NOTE)}, indent=2))
        else:
            for f in all_findings:
                print(f"[{f.severity}] {f.vulnerability_class}\n  location: {f.location}\n  evidence: {f.evidence[:120]}...\n  fix: {f.candidate_fix}\n")
            print(f"{len(all_findings)} finding(s).")
            print("Passive analysis only — findings are starting points, NOT proof of exploitability.")
            print("Absence of findings is NOT proof of safety.")
        return 0
    except OSError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
