# HashCheck — File Hashing and Integrity Checker

**Cybersecurity Engineering Lab · Project 2 · Beginner**

HashCheck calculates SHA-256 digests for individual files and batches, creates versioned JSON manifests for explicitly selected directories, and compares later directory contents with a trusted baseline. It is a local, read-only CLI tool; it never uploads or changes source files.

## Features

- SHA-256 hashing for individual files and batches.
- Incremental reads (1 MiB chunks by default), including large files.
- Deterministic JSON manifests with schema version, UTC creation time, relative paths, sizes and digests.
- Verification states for unchanged, changed, missing, new and inaccessible files.
- Human-readable and JSON verification output with stable exit codes.
- Safe handling of malformed manifests, duplicate paths, path traversal and symbolic links.
- Atomic manifest creation; an existing destination is never silently overwritten.

## Requirements and installation

Python 3.10 or newer. Runtime functionality uses only the standard library.

```bash
cd companies/velaqori/hashcheck
python -m venv .venv
# Linux/macOS
. .venv/bin/activate
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
python -m pip install -r requirements.txt
python -m pip install -e .
```

## Usage

Hash one file or a batch:

```bash
hashcheck hash ./evidence/report.pdf ./evidence/image.png
hashcheck hash ./evidence/report.pdf --json
```

Create a baseline manifest:

```bash
hashcheck manifest create ./evidence ./evidence-baseline.json
```

Verify the directory later:

```bash
hashcheck manifest verify ./evidence ./evidence-baseline.json
hashcheck manifest verify ./evidence ./evidence-baseline.json --json
```

The manifest output should be stored separately from the evidence directory where practical. If it is inside the directory, creation and verification exclude that manifest file.

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Hashing succeeded, or verification found no differences |
| 1 | Verification completed and found changed, missing, new or inaccessible files |
| 2 | Invalid input, unsafe manifest, filesystem error or failed operation |

A failed verification is never represented as a clean result.

## Architecture

- `app/hashing.py`: streaming SHA-256 and regular-file checks.
- `app/manifest.py`: manifest schema, atomic serialization, path validation and verification.
- `app/cli.py`: thin argparse interface and exit-code mapping.
- `tests/`: unit and CLI tests using temporary synthetic files.

## Testing

```bash
python -m pytest tests/ -q
```

Tests cover known digest vectors, empty files, non-regular and symbolic-link inputs, deterministic relative paths, manifest round trips, changed/missing/new files, unsafe paths, duplicate records, invalid digests, and CLI status codes.

## Security model and limitations

- SHA-256 is used for integrity comparison, not as proof that a file is benign or authentic.
- A manifest is only as trustworthy as its storage and creation process. An attacker who can replace both evidence and the baseline may defeat comparison; protect trusted baselines separately or sign them in a later workflow.
- Symbolic links are not followed. Only regular files are included.
- Verification is read-only. It does not repair, delete, quarantine or modify files.
- This tool does not provide forensic acquisition guarantees or chain-of-custody certification.
- The implementation is designed for ordinary local filesystems; network filesystems and concurrent mutation during a scan can affect observations.

## Learning objectives

Practice `pathlib`, `hashlib`, streaming I/O, JSON serialization, dataclasses, filesystem boundaries, deterministic testing and honest reporting of integrity observations.
