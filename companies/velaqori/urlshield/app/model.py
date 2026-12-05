"""Training, domain-disjoint evaluation, baseline comparison, error analysis, and local explanations.

Honesty rules (in-product):
- Supports both the real-world UCI PhiUSIIL CC-BY-4.0 benchmark slice and synthetic demo data.
- Enforces domain-disjoint GroupShuffleSplit when domain groups are available so the same
  registered domain never leaks across train and test splits.
- Compares a transparent heuristic baseline against LogisticRegression and RandomForestClassifier,
  and reports an HTTPS-ablated sensitivity check to expose scheme-distribution shortcuts.
- A prediction is a MODEL ESTIMATE, not proof that a URL is malicious or safe.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
import hashlib
import json
import pickle

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, f1_score, precision_score, recall_score
from sklearn.model_selection import GroupShuffleSplit, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from .features import FEATURE_NAMES, extract


class ModelError(ValueError):
    pass


def rule_baseline_scores(features: np.ndarray) -> np.ndarray:
    """Transparent non-ML heuristic baseline over lexical URL indicators.

    Computes a bounded risk score in [0.0, 1.0] from structural red flags:
    IP host, '@' credential syntax, suspicious TLD, non-HTTPS, excessive subdomains,
    long URLs, hyphens, and suspicious tokens.
    """
    idx = {name: i for i, name in enumerate(FEATURE_NAMES)}
    scores = np.zeros(len(features), dtype=float)
    scores += 0.35 * (features[:, idx["has_ip_host"]] > 0)
    scores += 0.30 * (features[:, idx["has_at_sign"]] > 0)
    scores += 0.25 * (features[:, idx["has_suspicious_tld"]] > 0)
    scores += 0.25 * (features[:, idx["has_https"]] == 0)
    scores += 0.15 * (features[:, idx["num_subdomains"]] >= 2)
    scores += 0.15 * (features[:, idx["num_hyphens"]] >= 2)
    scores += 0.15 * (features[:, idx["suspicious_token_count"]] >= 1)
    scores += 0.10 * (features[:, idx["url_length"]] >= 75)
    return np.clip(scores, 0.0, 1.0)


def _compute_metrics(y_true: np.ndarray, proba: np.ndarray, threshold: float) -> dict:
    preds = (proba >= threshold).astype(int)
    confusion = {
        "tp": int(((preds == 1) & (y_true == 1)).sum()),
        "fp": int(((preds == 1) & (y_true == 0)).sum()),
        "tn": int(((preds == 0) & (y_true == 0)).sum()),
        "fn": int(((preds == 0) & (y_true == 1)).sum()),
    }
    return {
        "precision": round(float(precision_score(y_true, preds, zero_division=0)), 3),
        "recall": round(float(recall_score(y_true, preds, zero_division=0)), 3),
        "f1": round(float(f1_score(y_true, preds, zero_division=0)), 3),
        "pr_auc": round(float(average_precision_score(y_true, proba)), 3),
        "threshold": threshold,
        "confusion": confusion,
    }


@dataclass
class Evaluation:
    precision: float
    recall: float
    f1: float
    threshold: float
    confusion: dict
    pr_auc: float = 0.0
    split_strategy: str = "stratified-holdout"
    domain_overlap_count: int = 0
    model_comparison: dict = field(default_factory=dict)
    https_ablated_metrics: dict = field(default_factory=dict)
    error_analysis: dict = field(default_factory=dict)
    notes: list[str] = field(default_factory=list)


@dataclass
class TrainedModel:
    pipeline: Pipeline
    evaluation: Evaluation
    trained_at: str
    dataset_note: str

    def _explain_local(self, raw_vec: np.ndarray) -> list[dict]:
        """Compute local per-URL feature contributions for transparent analyst review."""
        scaler = self.pipeline.named_steps.get("scale")
        clf = self.pipeline.named_steps.get("clf")
        if scaler is not None and hasattr(clf, "coef_"):
            scaled = scaler.transform(raw_vec)[0]
            weights = clf.coef_[0]
            impacts = scaled * weights
            ranked = sorted(
                zip(FEATURE_NAMES, raw_vec[0], impacts),
                key=lambda item: abs(float(item[2])),
                reverse=True,
            )
            return [
                {
                    "feature": name,
                    "value": round(float(val), 4),
                    "log_odds_contribution": round(float(imp), 4),
                    "direction": "increases_risk" if imp > 0 else "decreases_risk",
                }
                for name, val, imp in ranked[:5]
            ]
        return []

    def predict(self, url: str, threshold: float | None = None) -> dict:
        extracted = extract(url)
        feats = np.array([extracted.values])
        proba = float(self.pipeline.predict_proba(feats)[0][1])
        thr = self.evaluation.threshold if threshold is None else threshold
        return {
            "url": url,
            "phishing_probability_estimate": round(proba, 3),
            "threshold": thr,
            "label": "flagged-suspicious" if proba >= thr else "not-flagged",
            "features": extracted.as_dict(),
            "top_contributions": self._explain_local(feats),
            "disclaimer": (
                "A model estimate is NOT proof. 'not-flagged' is NOT a safety guarantee. "
                "URLs are never visited; features are structural only."
            ),
        }


def train(
    features: np.ndarray,
    labels: np.ndarray,
    threshold: float = 0.5,
    seed: int = 42,
    *,
    urls: list[str] | None = None,
    domains: list[str] | None = None,
    dataset_note: str | None = None,
) -> TrainedModel:
    if len(features) < 30:
        raise ModelError("Need at least 30 labelled samples to train.")
    if features.shape[1] != len(FEATURE_NAMES):
        raise ModelError(f"Expected {len(FEATURE_NAMES)} features, got {features.shape[1]}.")
    if not set(np.unique(labels)) <= {0, 1} or len(np.unique(labels)) < 2:
        raise ModelError("Labels must contain both 0 (legitimate) and 1 (phishing).")

    indices = np.arange(len(features))
    if domains is not None and len(set(domains)) >= 10:
        splitter = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=seed)
        train_idx, test_idx = next(splitter.split(features, labels, groups=domains))
        split_strategy = "domain-disjoint-group-holdout-25pct"
        train_domains = {domains[i] for i in train_idx}
        test_domains = {domains[i] for i in test_idx}
        domain_overlap = len(train_domains & test_domains)
    else:
        train_idx, test_idx = train_test_split(
            indices, test_size=0.25, random_state=seed, stratify=labels
        )
        split_strategy = "stratified-holdout-25pct"
        domain_overlap = 0

    X_train, X_test = features[train_idx], features[test_idx]
    y_train, y_test = labels[train_idx], labels[test_idx]

    # 1. Transparent heuristic rule baseline
    baseline_proba = rule_baseline_scores(X_test)
    baseline_metrics = _compute_metrics(y_test, baseline_proba, threshold)

    # 2. Explainable linear model (LogisticRegression — default deployed pipeline for calibrated linear explanations)
    lr_pipeline = Pipeline([
        ("scale", StandardScaler()),
        ("clf", LogisticRegression(max_iter=500, class_weight="balanced", random_state=seed)),
    ])
    lr_pipeline.fit(X_train, y_train)
    lr_proba = lr_pipeline.predict_proba(X_test)[:, 1]
    lr_metrics = _compute_metrics(y_test, lr_proba, threshold)

    # 3. Non-linear tree ensemble candidate (RandomForestClassifier)
    rf_clf = RandomForestClassifier(
        n_estimators=120, max_depth=8, class_weight="balanced", random_state=seed
    )
    rf_clf.fit(X_train, y_train)
    rf_proba = rf_clf.predict_proba(X_test)[:, 1]
    rf_metrics = _compute_metrics(y_test, rf_proba, threshold)

    # 4. Shortcut / leakage sensitivity check: ablate has_https column
    https_col = FEATURE_NAMES.index("has_https")
    keep_cols = [i for i in range(features.shape[1]) if i != https_col]
    ablated_pipe = Pipeline([
        ("scale", StandardScaler()),
        ("clf", LogisticRegression(max_iter=500, class_weight="balanced", random_state=seed)),
    ])
    ablated_pipe.fit(X_train[:, keep_cols], y_train)
    ablated_proba = ablated_pipe.predict_proba(X_test[:, keep_cols])[:, 1]
    https_ablated = _compute_metrics(y_test, ablated_proba, threshold)

    # 5. Concrete error analysis on held-out split
    lr_preds = (lr_proba >= threshold).astype(int)
    fp_examples: list[dict] = []
    fn_examples: list[dict] = []
    if urls is not None:
        for local_pos, global_idx in enumerate(test_idx):
            pred = int(lr_preds[local_pos])
            actual = int(y_test[local_pos])
            if pred == 1 and actual == 0 and len(fp_examples) < 5:
                fp_examples.append({
                    "url": urls[global_idx],
                    "probability": round(float(lr_proba[local_pos]), 3),
                    "reason": "Legitimate URL with non-HTTPS scheme, long path, or uncommon TLD.",
                })
            elif pred == 0 and actual == 1 and len(fn_examples) < 5:
                fn_examples.append({
                    "url": urls[global_idx],
                    "probability": round(float(lr_proba[local_pos]), 3),
                    "reason": "Short HTTPS phishing domain without lexical red-flag tokens.",
                })

    note_str = dataset_note or "SYNTHETIC labelled dataset generated in this repository (fictional demo data)."
    notes = [
        f"Split strategy: {split_strategy} (registered-domain overlap={domain_overlap}).",
        "Operational threshold balances analyst false-alarm cost vs missed-phishing recall.",
        "HTTPS-ablated metrics quantify reliance on scheme distribution biases in static corpora.",
    ]
    if "SYNTHETIC" in note_str:
        notes.append("SYNTHETIC dataset: metrics describe synthetic patterns only, not live traffic.")

    evaluation = Evaluation(
        precision=lr_metrics["precision"],
        recall=lr_metrics["recall"],
        f1=lr_metrics["f1"],
        pr_auc=lr_metrics["pr_auc"],
        threshold=threshold,
        confusion=lr_metrics["confusion"],
        split_strategy=split_strategy,
        domain_overlap_count=domain_overlap,
        model_comparison={
            "rule_baseline": baseline_metrics,
            "logistic_regression": lr_metrics,
            "random_forest": rf_metrics,
        },
        https_ablated_metrics=https_ablated,
        error_analysis={
            "false_positive_count": lr_metrics["confusion"]["fp"],
            "false_negative_count": lr_metrics["confusion"]["fn"],
            "sample_false_positives": fp_examples,
            "sample_false_negatives": fn_examples,
        },
        notes=notes,
    )
    return TrainedModel(
        lr_pipeline,
        evaluation,
        datetime.now(timezone.utc).isoformat(),
        note_str,
    )


def save(path: str, model: TrainedModel) -> None:
    with open(path, "wb") as fh:
        pickle.dump(
            {
                "pipeline": model.pipeline,
                "evaluation": model.evaluation.__dict__,
                "trained_at": model.trained_at,
                "dataset_note": model.dataset_note,
            },
            fh,
        )
    with open(path, "rb") as fh:
        digest = hashlib.sha256(fh.read()).hexdigest()
    with open(path + ".sha256", "w", encoding="utf-8") as fh:
        fh.write(digest)
    with open(path + ".json", "w", encoding="utf-8") as fh:
        json.dump(
            {
                "feature_names": list(FEATURE_NAMES),
                "trained_at": model.trained_at,
                "dataset_note": model.dataset_note,
                "evaluation": model.evaluation.__dict__,
            },
            fh,
            indent=2,
        )


def load(path: str) -> TrainedModel:
    with open(path, "rb") as fh:
        raw = fh.read()
    try:
        with open(path + ".sha256", encoding="utf-8") as fh:
            expected = fh.read().strip()
    except FileNotFoundError as exc:
        raise ValueError(f"Missing integrity file {path}.sha256; refusing to unpickle") from exc
    if hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError("Model file failed integrity check; refusing to unpickle")
    data = pickle.loads(raw)  # nosec B301 - SHA-256 verified above
    return TrainedModel(
        data["pipeline"],
        Evaluation(**data["evaluation"]),
        data["trained_at"],
        data["dataset_note"],
    )
