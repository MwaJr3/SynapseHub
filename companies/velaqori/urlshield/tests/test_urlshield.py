"""Tests: offline lexical features, real-world CC-BY-4.0 benchmark evaluation, split hygiene, local explanations, and integrity guards."""
from __future__ import annotations

import json

import numpy as np
import pytest

from app.cli import main as cli_main
from app.dataset import generate, load_csv
from app.features import FEATURE_NAMES as FEAT_NAMES, extract, registered_domain
from app.model import ModelError, load, save, train


def test_features_are_structural_and_offline():
    f = extract("https://secure-1234.verify-account.tk/login?id=99")
    d = f.as_dict()
    assert d["has_suspicious_tld"] == 1.0
    assert d["has_ip_host"] == 0.0
    assert d["suspicious_token_count"] >= 2.0
    f2 = extract("http://192.168.0.1/admin")
    assert f2.as_dict()["has_ip_host"] == 1.0
    assert registered_domain("https://sub.portal.example.co.uk/login") == "example.co.uk"


def test_empty_url_rejected():
    with pytest.raises(ValueError):
        extract("   ")


def test_dataset_is_deterministic_and_labelled():
    u1, l1 = generate(60, seed=7)
    u2, l2 = generate(60, seed=7)
    assert u1 == u2 and l1 == l2
    assert set(l1) == {0, 1}


def test_real_benchmark_csv_domain_disjoint_split_and_model_comparison():
    ds = load_csv()
    assert len(ds.urls) >= 900
    assert set(ds.labels) == {0, 1}

    feats = np.array([extract(u).values for u in ds.urls])
    model = train(
        feats,
        np.array(ds.labels),
        threshold=0.55,
        urls=ds.urls,
        domains=ds.domains,
        dataset_note=ds.source_note,
    )
    ev = model.evaluation
    assert ev.domain_overlap_count == 0
    assert ev.split_strategy == "domain-disjoint-group-holdout-25pct"
    assert set(ev.model_comparison.keys()) == {"rule_baseline", "logistic_regression", "random_forest"}
    assert ev.pr_auc > 0.90
    assert "pr_auc" in ev.https_ablated_metrics
    assert "false_negative_count" in ev.error_analysis


def test_local_prediction_explanations_and_honesty():
    urls, labels = generate(300)
    feats = np.array([extract(u).values for u in urls])
    model = train(feats, np.array(labels), threshold=0.5)
    assert model.evaluation.f1 > 0.8
    assert "SYNTHETIC" in model.dataset_note

    result = model.predict("http://verify-9999.bank-confirm.ga/login")
    assert result["label"] in ("flagged-suspicious", "not-flagged")
    assert len(result["top_contributions"]) == 5
    assert "NOT proof" in result["disclaimer"] and "NOT a safety guarantee" in result["disclaimer"]


def test_csv_deduplication_and_tampered_model_rejection(tmp_path):
    csv_file = tmp_path / "custom.csv"
    rows = ["url,label"]
    for i in range(25):
        rows.append(f"https://clean-{i}.example.org/docs,0")
        rows.append(f"http://login-{i}.bad-verify.tk/signin,1")
    # Duplicate row should be removed cleanly
    rows.append("https://clean-0.example.org/docs/,0")
    csv_file.write_text("\n".join(rows) + "\n", encoding="utf-8")

    loaded = load_csv(csv_file)
    assert loaded.duplicates_removed == 1
    assert len(loaded.urls) == 50

    model_path = tmp_path / "test.model"
    assert cli_main(["train", "--csv", str(csv_file), "--model", str(model_path), "--json"]) == 0
    assert cli_main(["check", "http://login-1.bad-verify.tk/signin", "--model", str(model_path), "--json"]) == 0

    # Tamper with pickled bytes -> SHA-256 guard must refuse to unpickle
    model_path.write_bytes(model_path.read_bytes() + b"tamper")
    with pytest.raises(ValueError, match="integrity check"):
        load(str(model_path))


def test_small_dataset_rejected():
    with pytest.raises(ModelError):
        train(np.zeros((5, len(FEAT_NAMES))), np.zeros(5))
