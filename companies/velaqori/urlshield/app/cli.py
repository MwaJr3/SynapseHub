"""CLI: train on real-world benchmark or synthetic data, compare baselines, and score URLs locally."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys

import numpy as np

from app.dataset import DEFAULT_BENCHMARK_CSV, generate, load_csv
from app.features import extract
from app.model import ModelError, load, save, train


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="urlshield",
        description="Explainable phishing-URL detection (100% offline; predictions are estimates).",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("train", help="train and evaluate baseline vs candidate classifiers")
    p.add_argument(
        "--dataset",
        choices=("benchmark", "synthetic"),
        default="benchmark",
        help="use bundled UCI PhiUSIIL CC-BY-4.0 benchmark slice (default) or synthetic generator",
    )
    p.add_argument("--csv", type=Path, default=None, help="optional custom CSV path (url,label)")
    p.add_argument("--samples", type=int, default=400, help="sample count when --dataset synthetic")
    p.add_argument("--threshold", type=float, default=0.55, help="operational decision threshold")
    p.add_argument("--model", default="urlshield.model")
    p.add_argument("--json", action="store_true", dest="as_json")

    p = sub.add_parser("check", help="score one or more URLs offline with local feature explanations")
    p.add_argument("urls", nargs="+")
    p.add_argument("--model", default="urlshield.model")
    p.add_argument("--threshold", type=float, default=None)
    p.add_argument("--json", action="store_true", dest="as_json")

    args = parser.parse_args(argv)
    try:
        if args.command == "train":
            if args.csv is not None or args.dataset == "benchmark":
                ds = load_csv(args.csv or DEFAULT_BENCHMARK_CSV)
                feats = np.array([extract(u).values for u in ds.urls])
                model = train(
                    feats,
                    np.array(ds.labels),
                    threshold=args.threshold,
                    urls=ds.urls,
                    domains=ds.domains,
                    dataset_note=ds.source_note,
                )
            else:
                urls, labels = generate(args.samples)
                feats = np.array([extract(u).values for u in urls])
                model = train(feats, np.array(labels), threshold=args.threshold, urls=urls)
            save(args.model, model)
            if args.as_json:
                print(
                    json.dumps(
                        {
                            "trained_at": model.trained_at,
                            "dataset_note": model.dataset_note,
                            "evaluation": model.evaluation.__dict__,
                        },
                        indent=2,
                    )
                )
            else:
                ev = model.evaluation
                print(f"Dataset: {model.dataset_note}")
                print(
                    f"Split: {ev.split_strategy} (domain_overlap={ev.domain_overlap_count}) | "
                    f"Precision={ev.precision} Recall={ev.recall} F1={ev.f1} PR-AUC={ev.pr_auc}"
                )
                print("Model comparison:", json.dumps(ev.model_comparison))
                print("HTTPS-ablated sensitivity:", json.dumps(ev.https_ablated_metrics))
        else:
            model = load(args.model)
            results = [model.predict(url, threshold=args.threshold) for url in args.urls]
            if args.as_json:
                print(json.dumps({"results": results}, indent=2))
            else:
                for res in results:
                    top = ", ".join(
                        f"{c['feature']}={c['value']}({c['log_odds_contribution']:+.2f})"
                        for c in res["top_contributions"][:3]
                    )
                    print(
                        f"{res['label']:18} p≈{res['phishing_probability_estimate']:.3f}  "
                        f"{res['url']}  [{top}]"
                    )
                print(results[0]["disclaimer"])
        return 0
    except (ModelError, ValueError, OSError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
