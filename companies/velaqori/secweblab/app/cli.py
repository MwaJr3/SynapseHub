"""CLI.

  secweblab <path> [--json]                      passive scan of lab samples (also: `secweblab scan <path>`)
  secweblab lab serve --mode vulnerable|fixed    run the isolated training app on 127.0.0.1
  secweblab lab test --target URL [--allow-target host:port] [--json]
  secweblab lab verify [--json]                  vulnerable build fails, fixed build passes the same checks

Exit codes (lab test/verify): 0 all pass, 1 any fail, 2 any error / refused target.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from app.extract import scan_markup, scan_python
from app.findings import SEVERITY_NOTE


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv and argv[0] == "lab":
        return lab_main(argv[1:])
    if argv and argv[0] == "scan":
        argv = argv[1:]
    parser = argparse.ArgumentParser(prog="secweblab",
                                     description="Security code-review lab (in-repo samples only; passive analysis).")
    parser.add_argument("path", help="Lab sample file or directory (in-repo).")
    parser.add_argument("--json", action="store_true", help="Emit JSON findings.")
    args = parser.parse_args(argv)
    try:
        root = Path(args.path)
        files = sorted(root.rglob("*")) if root.is_dir() else [root]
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


def lab_main(argv: list[str]) -> int:
    from app.lab.runner import dumps, exit_code, run_all, verify_remediation
    from app.lab.target import TargetError
    from app.lab.vulnapp import serve

    p = argparse.ArgumentParser(prog="secweblab lab", description="Isolated web-security training lab.")
    sub = p.add_subparsers(dest="cmd", required=True)
    sv = sub.add_parser("serve"); sv.add_argument("--mode", choices=["vulnerable", "fixed"], default="vulnerable")
    sv.add_argument("--port", type=int, default=8099)
    ts = sub.add_parser("test"); ts.add_argument("--target", default="http://127.0.0.1:8099")
    ts.add_argument("--allow-target", action="append", default=[], help="Explicit host:port for a non-loopback target.")
    ts.add_argument("--only", action="append", help="Run only this check id (repeatable).")
    ts.add_argument("--json", action="store_true")
    vf = sub.add_parser("verify"); vf.add_argument("--json", action="store_true")
    a = p.parse_args(argv)
    try:
        if a.cmd == "serve":
            httpd = serve(a.mode, port=a.port)
            print(f"{a.mode} training app on http://127.0.0.1:{a.port}  (Ctrl-C to stop; POST /_lab/reset to reset)")
            print("DELIBERATELY VULNERABLE when mode=vulnerable. Loopback only; never expose it publicly.")
            try:
                httpd.serve_forever()
            except KeyboardInterrupt:
                pass
            return 0
        if a.cmd == "test":
            report = run_all(a.target, tuple(a.allow_target), set(a.only) if a.only else None)
            if a.json:
                print(dumps(report))
            else:
                for r in report["results"]:
                    print(f"{r['status'].upper():8} {r['id']:20} {r['observed']}")
                print(f"{report['summary']}\n{report['disclaimer']}")
            return exit_code(report)
        result = verify_remediation()
        if a.json:
            print(dumps(result))
        else:
            for b, f in zip(result["vulnerable"]["results"], result["fixed"]["results"]):
                print(f"{b['id']:20} vulnerable={b['status']:5} fixed={f['status']}")
            print("remediation verified" if result["verified"] else "REMEDIATION NOT VERIFIED")
        return 0 if result["verified"] else 1
    except (TargetError, ValueError, OSError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
