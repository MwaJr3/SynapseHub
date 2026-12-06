"""Training/evaluation pipeline and a model registry with metadata.

Honesty rules (in-product):
- Training data is SYNTHETIC and labelled demo data generated in this repo.
- A prediction is a MODEL ESTIMATE, not proof that a URL is malicious or safe.
- The operational threshold is chosen for the stated use (fewer false alarms on
  legitimate URLs), never for a headline accuracy figure.
"""
from __future__ import annotations

import json
import math
from dataclasses import dataclass, field

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from .features import FEATURE_NAMES, domain_group, extract


class ModelError(ValueError):
    pass


@dataclass
class Evaluation:
    precision: float
    recall: float
    f1: float
    threshold: float
    confusion: dict
    notes: list[str] = field(default_factory=list)
    leakage: dict = field(default_factory=dict)


FORMAT = "urlshield-model"
FORMAT_VERSION = 1


@dataclass
class LinearParams:
    """Everything inference needs: standardise, dot, sigmoid. Plain numbers, no code, no pickle."""
    mean: list[float]
    scale: list[float]
    coef: list[float]
    intercept: float

    def validate(self) -> None:
        n = len(FEATURE_NAMES)
        for name in ("mean", "scale", "coef"):
            v = getattr(self, name)
            if len(v) != n or not all(isinstance(x, (int, float)) and math.isfinite(x) for x in v):
                raise ModelError(f"model field {name!r} must be {n} finite numbers")
        if not math.isfinite(self.intercept):
            raise ModelError("model intercept must be finite")
        if any(x == 0 for x in self.scale):
            raise ModelError("model scale contains zero")

    def proba(self, values) -> float:
        x = (np.asarray(values, dtype=float) - np.asarray(self.mean)) / np.asarray(self.scale)
        z = float(x @ np.asarray(self.coef) + self.intercept)
        return float(1.0 / (1.0 + math.exp(-max(-60.0, min(60.0, z)))))


@dataclass
class TrainedModel:
    params: LinearParams
    evaluation: Evaluation
    trained_at: str
    dataset_note: str

    def predict(self, url: str, threshold: float | None = None) -> dict:
        feats = extract(url)
        proba = self.params.proba(feats.values)
        thr = self.evaluation.threshold if threshold is None else threshold
        return {
            "url": url,
            "phishing_probability_estimate": round(proba, 3),
            "threshold": thr,
            "label": "flagged-suspicious" if proba >= thr else "not-flagged",
            "features": feats.as_dict(),
            "disclaimer": ("A model estimate is NOT proof. 'not-flagged' is NOT a safety guarantee. "
                           "URLs are never visited; features are structural only."),
        }


def _grouped_split(groups: list[str], labels: np.ndarray, seed: int, test_frac: float = 0.25):
    """Hold out whole domains, per class, so no site appears on both sides. Deterministic."""
    rng = np.random.default_rng(seed)
    test_groups: set[str] = set()
    for cls in (0, 1):
        gs = sorted({g for g, l in zip(groups, labels) if l == cls})
        if len(gs) < 2:
            return None
        rng.shuffle(gs)
        test_groups.update(gs[:max(1, round(len(gs) * test_frac))])
    test_idx = np.array([i for i, g in enumerate(groups) if g in test_groups])
    train_idx = np.array([i for i, g in enumerate(groups) if g not in test_groups])
    if len(set(labels[train_idx])) < 2 or len(set(labels[test_idx])) < 2:
        return None
    return train_idx, test_idx


def train(features: np.ndarray, labels: np.ndarray, threshold: float = 0.5,
          seed: int = 42, urls: list[str] | None = None) -> TrainedModel:
    if len(features) < 30:
        raise ModelError("Need at least 30 labelled samples to train.")
    if not set(np.unique(labels)) <= {0, 1}:
        raise ModelError("Labels must be 0 (legitimate) or 1 (phishing).")
    notes = ["SYNTHETIC dataset (fictional, generated in-repo); real-world performance is unverified."]
    split = _grouped_split([domain_group(u) for u in urls], labels, seed) if urls is not None else None
    if split is not None:
        train_idx, test_idx = split
        X_train, X_test, y_train, y_test = features[train_idx], features[test_idx], labels[train_idx], labels[test_idx]
        notes.append("Held-out ~25% of DOMAINS per class: no site appears in both train and test.")
        leak = {"split": "grouped-by-domain"}
    else:
        X_train, X_test, y_train, y_test = train_test_split(
            features, labels, test_size=0.25, random_state=seed, stratify=labels)
        notes.append("Random stratified split: near-duplicate URLs from one site can sit on both sides, "
                     "which inflates the metrics.")
        leak = {"split": "random"}
    if urls is not None and split is not None:
        tr = {urls[i] for i in train_idx}; te = {urls[i] for i in test_idx}
        leak["train_test_duplicate_urls"] = len(tr & te)
        leak["shared_domains"] = len({domain_group(u) for u in tr} & {domain_group(u) for u in te})
    pipeline = Pipeline([("scale", StandardScaler()),
                         ("clf", LogisticRegression(max_iter=500, random_state=seed))])
    pipeline.fit(X_train, y_train)
    sc, clf = pipeline.named_steps["scale"], pipeline.named_steps["clf"]
    params = LinearParams([float(x) for x in sc.mean_],
                          [float(x) if x else 1.0 for x in sc.scale_],     # zero-variance feature: unit scale
                          [float(x) for x in clf.coef_[0]], float(clf.intercept_[0]))
    params.validate()
    proba = np.array([params.proba(r) for r in X_test])
    preds = (proba >= threshold).astype(int)
    confusion = {"tp": int(((preds == 1) & (y_test == 1)).sum()),
                 "fp": int(((preds == 1) & (y_test == 0)).sum()),
                 "tn": int(((preds == 0) & (y_test == 0)).sum()),
                 "fn": int(((preds == 0) & (y_test == 1)).sum())}
    from datetime import datetime, timezone
    return TrainedModel(
        params,
        Evaluation(
            precision=round(float(precision_score(y_test, preds, zero_division=0)), 3),
            recall=round(float(recall_score(y_test, preds, zero_division=0)), 3),
            f1=round(float(f1_score(y_test, preds, zero_division=0)), 3),
            threshold=threshold, confusion=confusion, notes=notes, leakage=leak),
        datetime.now(timezone.utc).isoformat(),
        "SYNTHETIC labelled dataset generated in this repository (fictional demo data).")


def save(path: str, model: TrainedModel) -> None:
    """Plain JSON, written atomically. Loading it can never execute code."""
    import os
    doc = {"format": FORMAT, "version": FORMAT_VERSION, "feature_names": list(FEATURE_NAMES),
           "params": model.params.__dict__, "evaluation": model.evaluation.__dict__,
           "trained_at": model.trained_at, "dataset_note": model.dataset_note}
    tmp = f"{path}.tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, indent=2)
    os.replace(tmp, path)


def load(path: str) -> TrainedModel:
    with open(path, "rb") as fh:
        head = fh.read(4096)
    if head[:1] == b"\x80" or head[:2] in (b"PK",):
        raise ModelError("This looks like a legacy pickle/binary model. urlshield never unpickles files; "
                         "retrain with `urlshield train` to produce the JSON format.")
    try:
        with open(path, encoding="utf-8") as fh:
            doc = json.load(fh)
        if doc.get("format") != FORMAT or doc.get("version") != FORMAT_VERSION:
            raise ModelError(f"not a {FORMAT} v{FORMAT_VERSION} file")
        if doc.get("feature_names") != list(FEATURE_NAMES):
            raise ModelError("model was trained on a different feature set; retrain")
        params = LinearParams(**doc["params"])
        params.validate()
        ev = doc["evaluation"]
        evaluation = Evaluation(**ev)
        return TrainedModel(params, evaluation, str(doc["trained_at"]), str(doc["dataset_note"]))
    except ModelError:
        raise
    except (ValueError, KeyError, TypeError) as exc:
        raise ModelError(f"invalid model file: {exc}") from exc


