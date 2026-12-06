"""CLI: analyse a log file and print incident summaries."""
from __future__ import annotations

import argparse
import json
import sys

from app.detect import detect, summarise_findings
from datetime import datetime

from app.parse import parse_log_stats


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="loginsense",
                                     description="Detect suspicious login patterns in auth logs (synthetic/anonymised data).")
    parser.add_argument("logfile")
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--year", type=int, default=datetime.now().year,
                        help="Year for classic syslog timestamps, which carry none (default: current year).")
    args = parser.parse_args(argv)
    try:
        text = open(args.logfile, encoding="utf-8", errors="replace").read()
        events, stats = parse_log_stats(text, args.year)
        if stats.lines and not stats.recognised:
            print(f"error: none of {stats.lines} line(s) matched a supported format "
                  "(sshd ISO/syslog, sudo, JSON-lines); refusing to report this as clean.", file=sys.stderr)
            return 2
        findings = detect(events)
        payload = summarise_findings(findings, events)
        payload["parse"] = {"lines": stats.lines, "recognised": stats.recognised, "unrecognised": stats.unrecognised}
        if args.json:
            print(json.dumps(payload, indent=2))
        else:
            print(f"normalised events: {len(events)} ({stats.unrecognised} of {stats.lines} line(s) unrecognised)")
            for f in findings:
                print(f"[risk {f.risk}] {f.title}")
                for s in f.signals:
                    print(f"  signal: {s}")
            print(payload["disclaimer"])
        return 0
    except OSError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
