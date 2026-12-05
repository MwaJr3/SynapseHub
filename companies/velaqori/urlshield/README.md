# URLShield — Explainable Phishing URL Detection Model

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 19 (Expert)**

URLShield is an offline, explainable machine-learning phishing URL detector (`scikit-learn`). It extracts **15 lexical/structural URL features** without ever visiting URLs, evaluates a **transparent heuristic rule baseline** against **Logistic Regression** and **Random Forest** candidates on a **domain-disjoint (`GroupShuffleSplit`)** split of a real-world **CC-BY-4.0 UCI PhiUSIIL Phishing URL benchmark slice** (`993` URLs across `892` registered domains), reports **HTTPS-ablated shortcut sensitivity** and **FP/FN error analysis**, verifies model pickle integrity via **SHA-256 sidecars**, and outputs **per-URL log-odds feature contributions**.

## 2. Real-World Security Problem
Phishing URL classifiers in student portfolios frequently evaluate on random row splits with duplicate domains, leak `http` vs `https` corpus artifacts as '99.9% accuracy', unpickle untrusted model files, or output opaque probabilities with zero explanation.

## 3. Learning Objectives
- Extract purely lexical URL features (`O(len(url))`) offline without DNS/HTTP network activity.
- Enforce split hygiene: canonical deduplication + registered-domain `GroupShuffleSplit` (`domain_overlap_count == 0`).
- Compare a non-ML `RuleBaseline` vs `LogisticRegression` vs `RandomForestClassifier` using Precision, Recall, F1, PR-AUC, confusion matrices, and HTTPS-feature ablation.
- Explain individual predictions via standardized log-odds feature contributions and verify `.model.sha256` before unpickling.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Suspicious URL strings, external CSV datasets, and serialized model artifacts on disk.
- **Mitigations:** URLs are never fetched or resolved; CSV loader strips invalid rows and canonical duplicates; `load()` verifies `model.sha256` before calling `pickle.loads`; every prediction states that model estimates are not proof or safety guarantees.

## 5. Architecture Overview
```text
data/phiusiil_benchmark.csv (CC BY 4.0, 993 URLs, 892 domains)
   -> app/dataset.py (CSV loader, deduplicator & synthetic fallback)
   -> app/features.py (15 offline lexical features + registered_domain grouper)
   -> app/model.py (GroupShuffleSplit, RuleBaseline vs LR vs RF, HTTPS ablation, FP/FN analysis, SHA-256 registry)
   -> app/cli.py (train & check with per-URL log-odds explanations)
```

## 6. Feature List
- **15 Offline Lexical Features:** URL/host/path/query lengths, dots, hyphens, digits, IP-literal host, `@` userinfo, HTTPS scheme, subdomain depth, suspicious TLD, digit-letter ratio, Shannon entropy, and suspicious token count.
- **Real-World Benchmark (`--dataset benchmark`):** Bundled `data/phiusiil_benchmark.csv` from UCI ML Repository ID 967 (*PhiUSIIL*, Prasad & Chandra 2024, CC BY 4.0) with full provenance in `data/metadata.json` and `data/README.md`.
- **Rigorous Evaluation (`threshold = 0.55`):** Domain-disjoint `GroupShuffleSplit` (`0` overlapping domains), `RuleBaseline` (`F1=0.093, PR-AUC=0.772`) vs `LogisticRegression` (`F1=0.914, PR-AUC=0.976`) vs `RandomForest` (`F1=0.988, PR-AUC=0.991`), plus **HTTPS-ablated sensitivity** (`LR F1=0.742, PR-AUC=0.858`) and concrete false-negative examples (`*.web.app` short HTTPS phishing URLs).
- **Per-URL Local Explanations:** Top 5 `log_odds_contribution` features (`increases_risk` / `decreases_risk`).

## 7. Safety and Ethical Use Notes
- All dataset URLs are stored and processed strictly as **inert text strings** and are never visited.
- Model probabilities are **statistical triage estimates, never proof**: `'not-flagged'` is not a guarantee that a link is safe to open.

## 8. Tech Stack
- **Runtime:** Python 3.11+, `scikit-learn`, `numpy`.
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/urlshield/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/ (cli.py, dataset.py, features.py, model.py)
├── data/ (phiusiil_benchmark.csv, metadata.json, README.md)
└── tests/test_urlshield.py
```

## 10. Installation and Setup
```bash
cd companies/velaqori/urlshield
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
CLI options `--dataset {benchmark,synthetic}`, `--csv <path>`, `--threshold <float>`, and `--model <path>`; `.model` files are gitignored.

## 12. Usage Examples
```bash
python3 -m app.cli train --dataset benchmark --threshold 0.55 --model /tmp/urlshield.model --json
python3 -m app.cli check "http://verify-9999.bank-confirm.ga/login" --model /tmp/urlshield.model --json
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "url": "http://verify-9999.bank-confirm.ga/login",
  "phishing_probability_estimate": 0.996,
  "threshold": 0.55,
  "label": "flagged-suspicious",
  "top_contributions": [
    {"feature": "has_https", "value": 0.0, "log_odds_contribution": 1.42, "direction": "increases_risk"},
    {"feature": "suspicious_token_count", "value": 3.0, "log_odds_contribution": 1.18, "direction": "increases_risk"}
  ]
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/urlshield
python -m pytest tests/ -v --cov=app
```
7 tests (91% total coverage, `model.py` 96%) verifying offline feature extraction, real CC-BY-4.0 benchmark loading, zero domain overlap across train/test splits, baseline vs LR vs RF comparison, local explanations, CSV deduplication, and SHA-256 tamper rejection.

## 15. Known Limitations
- Static historical benchmark (`993` URLs) does not reflect live adversarial domain rotation or real-world base-rate imbalance (`< 0.1%` phishing in enterprise proxy logs).
- Purely lexical features miss short HTTPS phishing pages hosted on reputable shared platforms (`*.web.app`, cloud storage) unless paired with content/brand/certificate telemetry.

## 16. Future Improvements
- Character n-gram TF-IDF + calibrated LightGBM/ONNX export without pickle.
- Temporal out-of-time evaluation across quarterly phishing feeds.
