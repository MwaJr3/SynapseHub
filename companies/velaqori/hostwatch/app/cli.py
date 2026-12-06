"""CLI: observe explicitly scoped paths and process metadata."""
from __future__ import annotations

import argparse
import json
import sys

from app.collectors import SystemCollector
from app import state
from app.rules import evaluate


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="hostwatch",
                                     description="Observe file locations and process metadata (read-only).")
    parser.add_argument("--watch", action="append", default=[], help="Explicit path to observe (repeatable).")
    parser.add_argument("--hash", action="store_true", help="Also compute SHA-256 for watched files.")
    parser.add_argument("--state", help="Baseline file: compare with the previous observation, then update it.")
    parser.add_argument("--no-update-state", action="store_true",
                        help="Compare against the baseline but keep it fixed (changes keep alerting).")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    try:
        report = SystemCollector().collect(args.watch)
        if args.hash:
            from app.files import scan_paths
            report.file_facts = scan_paths(args.watch, hash_files=True)
        previous = state.load(args.state) if args.state else None
        alerts = evaluate(report, previous_files=previous)
        if args.state:
            from app.rules import Alert
            if previous is None:
                alerts.alerts.append(Alert("baseline-created", "informational", "No previous observation",
                                           "First run for this state file; nothing to compare yet.", args.state))
            if not args.no_update_state or previous is None:
                state.save(args.state, report.file_facts, report.collected_at)
        payload = {"collected_at": report.collected_at,
                   "processes": len(report.processes), "file_facts": len(report.file_facts),
                   **alerts.to_dict()}
        if args.json:
            print(json.dumps(payload, indent=2))
        else:
            print(f"collected {len(report.processes)} process(es), {len(report.file_facts)} file fact(s)")
            for a in alerts.alerts:
                print(f"[{a.severity}] {a.title}: {a.explanation}")
            print(payload["disclaimer"])
        return 0
    except (ValueError, state.StateError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
