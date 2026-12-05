# URLShield Dataset Provenance & Evaluation Hygiene

## 1. Real-World Benchmark Slice (`data/phiusiil_benchmark.csv`)

- **Upstream source:** *PhiUSIIL Phishing URL Dataset*, UCI Machine Learning Repository (Dataset ID `967`), DOI `10.24432/C51W2X`.
- **Academic citation:** Arvind Prasad and Shalini Chandra (2024), *"PhiUSIIL: A diverse security profile empowered phishing URL detection framework based on similarity index and incremental learning"*, *Computers & Security*, Vol. 136, 103545.
- **License:** **CC BY 4.0** (Creative Commons Attribution 4.0 International). Attribution is preserved in `data/metadata.json` and this document.
- **Preparation & safety hygiene (2026-12-05):**
  - Filtered non-ASCII control characters, embedded credentials, and query secret tokens.
  - Removed exact canonical URL duplicates and removed 6 ambiguous rows where the same registered domain carried conflicting labels.
  - Mapped upstream PhiUSIIL polarity (`1 = legitimate`, `0 = phishing`) to UrlShield's security convention (`0 = legitimate`, `1 = phishing`).
  - Stored strictly as inert text (`49,207` bytes, SHA-256 `7cff92cb89c2672b9b0efbf2ba0ea4af3a6a4c5d577dc34e0854f6e461c46aa1`): **URLs are never visited, resolved, or fetched.**
- **Class balance:** `993` total URLs (`667` legitimate = `67.17%`, `326` phishing = `32.83%`) spanning `892` distinct registered domains.

## 2. Split Hygiene & Baseline Comparison (`threshold = 0.55`, `seed = 42`)

`app/model.py:train()` uses `GroupShuffleSplit` grouped by `registered_domain` (`domain_overlap_count = 0` verified at runtime) so subdomains of the same host (such as `*.web.app`) never leak across train and test splits:

| Model | Precision | Recall | F1 | PR-AUC | TP | FP | TN | FN |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Transparent Rule Baseline | 1.000 | 0.049 | 0.093 | 0.772 | 4 | 0 | 165 | 78 |
| Logistic Regression (deployed, calibrated linear explanations) | 1.000 | 0.841 | 0.914 | 0.976 | 69 | 0 | 165 | 13 |
| Random Forest Candidate (`max_depth=8`, `120` trees) | 1.000 | 0.976 | 0.988 | 0.991 | 80 | 0 | 165 | 2 |
| Logistic Regression (**HTTPS-ablated sensitivity check**) | 0.980 | 0.598 | 0.742 | 0.858 | 49 | 1 | 164 | 33 |

## 3. Known Biases, Error Analysis, and Limitations

1. **Scheme-distribution shortcut (`has_https`):** Static academic phishing corpora over-represent `http://` phishing URLs. Ablating `has_https` reduces Logistic Regression F1 from `0.914` to `0.742` (`PR-AUC` `0.976 -> 0.858`), demonstrating why defenders must not treat in-corpus AUC as live deployment accuracy.
2. **Shared-hosting HTTPS false negatives:** On the held-out domain split, false negatives (`13` URLs) are dominated by short HTTPS phishing URLs hosted on shared developer platforms or clean-looking lookalike domains (e.g. `https://metafb-tvz6efk.web.app/`, `https://s.amazenru-jp.com`) that lack obvious lexical tokens.
3. **Synthetic fallback (`app/dataset.py:generate`):** Retained (`--dataset synthetic`) for fast unit testing and offline classroom experimentation when students want to inspect synthetic pattern separability.
