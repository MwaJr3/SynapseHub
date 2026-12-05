"""CLI: import indicators, look up, cache, export consolidated reports."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import sys

from app.cache import cached_lookup, save as cache_save
from app.indicators import IndicatorError, parse_indicator
from app.providers import HttpReputationProvider, LocalDatasetProvider, ProviderError
from app.report import consolidate, to_json


def _read_indicator_file(path: Path) -> list[str]:
    if path.is_symlink() or not path.is_file():
        raise IndicatorError(f"indicator file is unavailable: {path}")
    raw_lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
    items = [
        line.strip()
        for line in raw_lines
        if line.strip() and not line.strip().startswith("#")
    ]
    if not items:
        raise IndicatorError("indicator file contains no indicators")
    return items


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="threatintel-desk",
        description="Look up indicators (local dataset by default; external lookups are opt-in).",
    )
    parser.add_argument("indicator", nargs="*", help="IP, domain, URL or file hash values.")
    parser.add_argument("--file", type=Path, default=None, help="Read newline-delimited indicators from file.")
    parser.add_argument("--dataset", default="data/synthetic_intel.json")
    parser.add_argument("--cache", default="cache.json")
    parser.add_argument("--no-cache", action="store_true", help="Disable cache reads/writes (read-only mode).")
    parser.add_argument(
        "--external",
        action="store_true",
        help="Explicitly allow configured external lookups (off by default).",
    )
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    try:
        targets = list(args.indicator)
        if args.file is not None:
            targets.extend(_read_indicator_file(args.file))
        if not targets:
            raise IndicatorError("provide at least one indicator or --file <path>")

        providers = [LocalDatasetProvider(args.dataset)]
        if args.external:
            base = os.environ.get("TI_PROVIDER_URL", "").strip()
            if not base:
                raise ProviderError("--external requires TI_PROVIDER_URL to be configured.")
            providers.insert(0, HttpReputationProvider(base, os.environ.get("TI_PROVIDER_KEY", "")))

        reports = []
        for raw in targets:
            indicator = parse_indicator(raw)
            verdicts = []
            for provider in providers:
                if not args.no_cache:
                    cached = cached_lookup(args.cache, provider.name, indicator.value)
                    if cached:
                        verdicts.append(cached)
                        continue
                verdict = provider.lookup(indicator)
                if not args.no_cache:
                    cache_save(args.cache, verdict)
                verdicts.append(verdict)
            reports.append(consolidate(indicator.value, verdicts))

        if args.json:
            if args.file is not None or len(reports) > 1:
                print(json.dumps({"indicators": reports, "count": len(reports)}, indent=2))
            else:
                print(to_json(reports[0]))
        else:
            for payload in reports:
                print(f"indicator: {payload['indicator']}  consensus: {payload['consensus']}")
                for v in payload["results"]:
                    tag = " (cached)" if v["cached"] else ""
                    print(f"  [{v['provider']}] {v['result']}{tag} @ {v['retrieved_at']}")
                    if v["detail"]:
                        print(f"    {v['detail']}")
                print(payload["disclaimer"])
        return 0
    except (IndicatorError, ProviderError, OSError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
