# IncidentFlow CLI — Digital Forensics Evidence Analyzer

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 14 (Advanced)**

IncidentFlow CLI is a read-only digital evidence intake, chain-of-custody, bounded document text-extraction, search, and reporting utility backed by SQLite. It hashes evidence via streaming SHA-256 (`O_NOFOLLOW`), records provenance (`--source`, `--acquisition-method`), extracts text safely from `.txt`/`.log`/`.csv`/`.json`/`.html`/`.xml`/`.eml`/`.docx`/`.odt`/`.pdf` with zip-bomb and XXE guards, redacts leaked secrets, and optionally signs forensic reports with `HMAC-SHA256`.

## 2. Real-World Security Problem
Opening suspect documents in full office suites or email clients modifies file metadata and risks macro/exploit execution, while ad-hoc note-taking loses chain-of-custody records and fails to detect post-collection file tampering.

## 3. Learning Objectives
- Preserve source evidence strictly read-only while recording every collection, verification, extraction, and note action in an append-style custody log.
- Extract searchable text safely from structured documents (`.eml`, `.docx`, `.odt`, `.html`, `.xml`, `.pdf`) using bounded stdlib parsers.
- Defend forensic parsers against zip bombs (compression-ratio + uncompressed-byte caps), symlinks, and XML `DOCTYPE`/`ENTITY` expansion.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Source evidence immutability, custody log accuracy, and analyst workstation safety.
- **Untrusted input:** Collected evidence files (potentially malformed archives, zip bombs, XXE XMLs, HTML scripts, or files containing credentials).
- **Mitigations:** `O_RDONLY | O_NOFOLLOW` streaming reads, `MAX_COMPRESSION_RATIO = 25.0` and uncompressed byte caps on `.docx`/`.odt`/`FlateDecode`, `<!DOCTYPE`/`<!ENTITY` rejection, `<script>` stripping, credential redaction, and optional `--hmac-key-env` report signing.

## 5. Architecture Overview
```text
app/cli.py -> app/services.py (EvidenceStore: custody, verify, extract, search, HMAC report)
           -> app/intake.py   (O_NOFOLLOW streamed SHA-256, provenance metadata, timelines)
           -> app/extractors.py (bounded stdlib text extraction: txt/csv/json/html/xml/eml/docx/odt/pdf)
           -> app/db.py       (SQLite schema + lightweight column migration)
```

## 6. Feature List
- `collect <path> --actor <who> [--source <host>] [--acquisition-method <method>]` — Streamed SHA-256 intake + content-duplicate detection.
- `verify <id> --actor <who>` — Re-hashes source file and logs `match` or `MISMATCH` in custody history.
- `extract <id> --actor <who>` — Bounded, secret-redacted text extraction across 24+ extensions including `.eml`, `.docx`, `.odt`, `.html`, `.xml`, and `.pdf`.
- `search <query> [--max-bytes ...]` — Case-insensitive search across paths, notes, and extracted document line numbers.
- `report [--hmac-key-env VAR]` — Full JSON custody/timeline/limitations export with optional `HMAC-SHA256` authentication.

## 7. Safety and Ethical Use Notes
- **Honest forensics:** A hash match proves content integrity *since collection* only—never the authenticity of how the file was acquired.
- File `mtime` timelines are metadata-derived and can be forged prior to collection.
- General-purpose software does not establish legal chain-of-custody admissibility on its own.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library only (`sqlite3`, `hashlib`, `hmac`, `email`, `zipfile`, `xml.etree.ElementTree`, `html.parser`, `zlib`).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/incidentflow-cli/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/ (cli.py, db.py, extractors.py, intake.py, services.py)
└── tests/test_incidentflow.py
```

## 10. Installation and Setup
```bash
cd companies/velaqori/incidentflow-cli
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
python -m pip install -e .
```

## 11. Configuration and Environment Variables
See `.env.example`: optional `IFLOW_HMAC_SECRET` environment variable when signing reports via `report --hmac-key-env IFLOW_HMAC_SECRET`.

## 12. Usage Examples
```bash
python3 -m app.cli --db case.db collect ./artifact.eml --actor ir-analyst --source mail-gw-01
python3 -m app.cli --db case.db verify 1 --actor ir-analyst
python3 -m app.cli --db case.db extract 1 --actor ir-analyst
python3 -m app.cli --db case.db search "CASE-8841" --json
python3 -m app.cli --db case.db report
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "match": true,
  "recorded": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  "note": "A hash match confirms content integrity since collection; it does NOT prove the authenticity of the collection process itself."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/incidentflow-cli
python -m pytest tests/ -v --cov=app
```
12 tests (84% coverage) verifying custody logging, provenance, duplicate detection, `.eml`/`.docx`/`.odt`/`.html`/`.pdf` extraction, zip-bomb & XXE rejection, symlink refusal, secret redaction, and HMAC-signed reports.

## 15. Known Limitations
- PDF extractor covers literal text strings in uncompressed and `FlateDecode` streams; complex CIDFont/ToUnicode CMap PDFs or scanned OCR images are not decoded.
- Local SQLite file storage; protect `evidence.db` on restricted media.

## 16. Future Improvements
- Detached RFC 3161 timestamping / Ed25519 custody signatures.
- Windows EVTX / Registry hive offline metadata readers.
