"""CLI: observe explicitly scoped paths and process metadata, with optional SQLite history."""
from __future__ import annotations

import argparse
import json
import sys

from app.collectors import SystemCollector
from app.files import scan_paths
from app.rules import evaluate
from app.store import ObservationStore


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="hostwatch",
        description="Observe file locations and process metadata safely (read-only).",
    )
    parser.add_argument("--watch", action="append", default=[], help="Explicit path to observe (repeatable).")
    parser.add_argument("--hash", action="store_true", help="Also compute SHA-256 for watched files.")
    parser.add_argument("--db", default=None, help="Optional SQLite path to persist observation history.")
    parser.add_argument("--disable", action="store_true", help="Pause/disable monitoring in --db.")
    parser.add_argument("--enable", action="store_true", help="Re-enable monitoring in --db.")
    parser.add_argument("--purge", action="store_true", help="Delete stored observations from --db.")
    parser.add_argument("--timeline", action="store_true", help="Show stored alert timeline from --db.")
    parser.add_argument("--report", action="store_true", help="Export summary report from --db.")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    try:
        store = ObservationStore(args.db) if args.db else None
        if any((args.disable, args.enable, args.purge, args.timeline, args.report)) and store is None:
            print("error: --db is required for state/history operations", file=sys.stderr)
            return 2

        if store is not None:
            if args.disable:
                store.set_enabled(False)
                print(json.dumps({"enabled": False}) if args.json else "monitoring paused/disabled")
                return 0
            if args.enable:
                store.set_enabled(True)
                print(json.dumps({"enabled": True}) if args.json else "monitoring enabled")
                return 0
            if args.purge:
                res = store.purge()
                print(json.dumps(res) if args.json else f"purged {res['purged_observations']} observation(s)")
                return 0
            if args.timeline:
                tl = store.timeline()
                if args.json:
                    print(json.dumps(tl, indent=2))
                else:
                    for row in tl:
                        print(f"{row['collected_at']} [{row['severity']}] {row['title']} ({row['evidence']})")
                return 0
            if args.report:
                rep = store.summary_report()
                print(json.dumps(rep, indent=2) if args.json else f"observations={rep['observations_recorded']} alerts={rep['total_alerts']}")
                return 0
            if not store.is_enabled():
                msg = {"status": "paused", "note": "Monitoring is currently disabled; run --enable to resume."}
                print(json.dumps(msg, indent=2) if args.json else msg["note"])
                return 0

        report = SystemCollector().collect(args.watch)
        if args.hash:
            report.file_facts = scan_paths(args.watch, hash_files=True)
        prev = store.latest_files() if store is not None else None
        alerts = evaluate(report, previous_files=prev)
        obs_id = store.record(report, alerts) if store is not None else None
        payload = {
            "observation_id": obs_id,
            "collected_at": report.collected_at,
            "processes": len(report.processes),
            "file_facts": len(report.file_facts),
            **alerts.to_dict(),
        }
        if args.json:
            print(json.dumps(payload, indent=2))
        else:
            print(f"collected {len(report.processes)} process(es), {len(report.file_facts)} file fact(s)")
            for a in alerts.alerts:
                print(f"[{a.severity}] {a.title}: {a.explanation}")
            print(payload["disclaimer"])
        return 0
    except (OSError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
