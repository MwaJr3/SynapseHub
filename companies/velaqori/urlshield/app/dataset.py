"""URL dataset loaders: real-world CC-BY-4.0 PhiUSIIL benchmark CSV + deterministic synthetic generator.

All URLs are handled strictly as inert strings and are NEVER fetched over the network.
"""
from __future__ import annotations

import csv
from dataclasses import dataclass
from pathlib import Path
import random

from .features import registered_domain

DEFAULT_BENCHMARK_CSV = Path(__file__).resolve().parent.parent / "data" / "phiusiil_benchmark.csv"


@dataclass(frozen=True)
class LoadedDataset:
    urls: list[str]
    labels: list[int]
    domains: list[str]
    duplicates_removed: int
    invalid_rows_skipped: int
    source_note: str


def load_csv(path: str | Path | None = None) -> LoadedDataset:
    """Load, validate, and deduplicate a labelled URL CSV (url, label[, registered_domain])."""
    csv_path = Path(path) if path is not None else DEFAULT_BENCHMARK_CSV
    if not csv_path.is_file():
        raise ValueError(f"Dataset CSV not found: {csv_path}")

    urls: list[str] = []
    labels: list[int] = []
    domains: list[str] = []
    seen_canonical: set[str] = set()
    duplicates_removed = 0
    invalid_skipped = 0

    with csv_path.open("r", encoding="utf-8-sig", errors="replace", newline="") as fh:
        reader = csv.DictReader(fh)
        if not reader.fieldnames or "url" not in {f.lower() for f in reader.fieldnames}:
            raise ValueError("CSV must include 'url' and 'label' columns.")
        field_map = {f.lower(): f for f in reader.fieldnames}
        url_col = field_map["url"]
        label_col = field_map.get("label")
        dom_col = field_map.get("registered_domain")
        if label_col is None:
            raise ValueError("CSV must include a 'label' column (0=legitimate, 1=phishing).")

        for row in reader:
            raw_url = (row.get(url_col) or "").strip()
            raw_lbl = (row.get(label_col) or "").strip()
            if not raw_url or raw_lbl not in {"0", "1"}:
                invalid_skipped += 1
                continue
            canon = raw_url.lower().rstrip("/")
            if canon in seen_canonical:
                duplicates_removed += 1
                continue
            seen_canonical.add(canon)
            dom = (row.get(dom_col) or "").strip().lower() if dom_col else ""
            if not dom:
                dom = registered_domain(raw_url) or canon
            urls.append(raw_url)
            labels.append(int(raw_lbl))
            domains.append(dom)

    return LoadedDataset(
        urls=urls,
        labels=labels,
        domains=domains,
        duplicates_removed=duplicates_removed,
        invalid_rows_skipped=invalid_skipped,
        source_note=(
            f"Loaded {len(urls)} deduplicated URLs from {csv_path.name} "
            "(UCI PhiUSIIL CC-BY-4.0 benchmark slice; inert strings, never fetched)."
        ),
    )


def generate(n: int = 400, seed: int = 7) -> tuple[list[str], list[int]]:
    """Deterministic synthetic dataset: structural phishing-like patterns vs
    ordinary-looking URLs. FICTIONAL demo data — not sampled from real traffic."""
    rng = random.Random(seed)
    legit_hosts = [
        "example.org", "docs.python.org", "github.com", "news.example.net",
        "shop.example.com", "learn.example.edu", "gov.example.gov", "blog.example.io",
    ]
    bad_hosts = [
        "secure-login-update.tk", "verify-account-now.ml", "bank-confirm.ga",
        "free-prize.click", "account-suspended.xyz", "login-verify.top",
    ]
    urls: list[str] = []
    labels: list[int] = []
    for _ in range(n // 2):
        host = rng.choice(legit_hosts)
        if rng.random() < 0.3:
            host = f"www.{host}"
        if rng.random() < 0.2:
            host = f"docs.{host}"
        path = "/" + "/".join(
            rng.choice(["docs", "products", "blog", "about", "help", "index.html"])
            for _ in range(rng.randint(0, 2))
        )
        scheme = "https" if rng.random() < 0.8 else "http"
        urls.append(f"{scheme}://{host}{path}")
        labels.append(0)
    for _ in range(n // 2):
        host = rng.choice(bad_hosts)
        if rng.random() < 0.5:
            host = f"{rng.choice(['secure', 'verify', 'account', 'login'])}-{rng.randint(1000, 9999)}.{host}"
        if rng.random() < 0.25:
            host = f"{host}@{rng.choice(legit_hosts)}"
        path = "/" + rng.choice(["login", "verify", "update", "confirm", "secure/index.html"])
        if rng.random() < 0.3:
            path += f"?id={rng.randint(100000, 999999)}"
        scheme = "http" if rng.random() < 0.6 else "https"
        urls.append(f"{scheme}://{host}{path}")
        labels.append(1)
    combined = list(zip(urls, labels))
    rng.shuffle(combined)
    return [u for u, _ in combined], [lbl for _, lbl in combined]
