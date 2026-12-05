# URLShield dataset provenance

## Source and generation

The training dataset is generated locally by **app/dataset.py:generate()**. It uses Python's deterministic pseudo-random generator with default seed 7 and creates fictional URL strings from hard-coded example domains and suspicious-looking structural patterns. No real traffic, user data, scraped URLs or external dataset is used.

- Dataset identifier: synthetic-url-structure-v1
- Default size: 400 rows (balanced labels)
- Labels: 0 = ordinary-looking synthetic URL; 1 = phishing-like synthetic URL
- Generation date for this documented version: 2026-12-05
- Collection period: not applicable; no external collection took place
- Reproducibility: deterministic for a given sample count and seed
- License: no third-party dataset license applies. The generated samples are project-created synthetic content; redistribution follows the repository's applicable license, if one is supplied. This file does not grant rights to any third-party data.

## Limitations

The examples encode patterns chosen by the project author and do not represent the prevalence, diversity or current tactics of real phishing campaigns. The balanced labels are artificial. Metrics are valid only for the generated held-out split and must not be presented as real-world detection performance. The classifier extracts URL structure offline and never visits URLs.
