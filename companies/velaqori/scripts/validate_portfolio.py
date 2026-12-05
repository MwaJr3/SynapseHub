"""Automated structural, hygiene, and 16-section documentation validator for the 20-project Velaqori Python Cybersecurity Engineering Lab."""
from __future__ import annotations

import json
from pathlib import Path
import subprocess
import sys

VELAQORI_ROOT = Path(__file__).resolve().parent.parent
REPO_ROOT = VELAQORI_ROOT.parent.parent

# Canonical 20 Master-Prompt projects: (number, project_dir, python_work_dir)
PROJECTS = [
    (1, "passforge", "passforge"),
    (2, "hashcheck", "hashcheck"),
    (3, "passmeter", "passmeter"),
    (4, "fileseal", "fileseal"),
    (5, "sentinellog", "sentinellog/backend"),
    (6, "phishlens", "phishlens/backend"),
    (7, "fileguard", "fileguard/backend"),
    (8, "secretscan", "secretscan"),
    (9, "dependsecure", "dependsecure/backend"),
    (10, "headercheck", "headercheck"),
    (11, "netscope", "netscope/backend"),
    (12, "loginsense", "loginsense"),
    (13, "sentinelcore", "sentinelcore/backend"),
    (14, "incidentflow-cli", "incidentflow-cli"),
    (15, "authgate", "authgate"),
    (16, "secweblab", "secweblab"),
    (17, "threatintel-desk", "threatintel-desk/backend"),
    (18, "hostwatch", "hostwatch"),
    (19, "urlshield", "urlshield"),
    (20, "secops-dash", "secops-dash"),
]

REQUIRED_README_SECTIONS = [
    "## 1. Project Title and Summary",
    "## 2. Real-World Security Problem",
    "## 3. Learning Objectives",
    "## 4. Threat Model and Trust Boundaries",
    "## 5. Architecture Overview",
    "## 6. Feature List",
    "## 7. Safety and Ethical Use Notes",
    "## 8. Tech Stack",
    "## 9. Project Structure",
    "## 10. Installation and Setup",
    "## 11. Configuration and Environment Variables",
    "## 12. Usage Examples",
    "## 13. Sample Inputs and Expected Outputs",
    "## 14. Testing and Verification",
    "## 15. Known Limitations",
    "## 16. Future Improvements",
]

FORBIDDEN_GIT_SUFFIXES = (".db", ".db.key", ".sqlite", ".sqlite3", ".pem", ".key", ".model", ".model.sha256")


def main() -> int:
    errors: list[str] = []

    for num, proj_dir, py_dir in PROJECTS:
        p_root = VELAQORI_ROOT / proj_dir
        w_root = VELAQORI_ROOT / py_dir
        if not p_root.is_dir():
            errors.append(f"Project {num} ({proj_dir}): directory missing")
            continue
        if not (p_root / ".env.example").is_file():
            errors.append(f"Project {num} ({proj_dir}): missing .env.example")
        if not (w_root / "pyproject.toml").is_file():
            errors.append(f"Project {num} ({proj_dir}): missing {py_dir}/pyproject.toml")
        if not (w_root / "requirements.txt").is_file():
            errors.append(f"Project {num} ({proj_dir}): missing {py_dir}/requirements.txt")
        if not (w_root / "tests").is_dir():
            errors.append(f"Project {num} ({proj_dir}): missing {py_dir}/tests/")

        readme = p_root / "README.md"
        if not readme.is_file():
            errors.append(f"Project {num} ({proj_dir}): missing README.md")
        else:
            text = readme.read_text(encoding="utf-8")
            for heading in REQUIRED_README_SECTIONS:
                if heading not in text:
                    errors.append(f"Project {num} ({proj_dir}): README missing {heading!r}")

    # Verify required portfolio docs
    for doc in (
        "README.md",
        "docs/architecture.md",
        "docs/compliance-matrix.md",
        "docs/security-model.md",
        "docs/testing-strategy.md",
        "docs/development-roadmap.md",
        "docs/glossary.md",
    ):
        if not (VELAQORI_ROOT / doc).is_file():
            errors.append(f"Portfolio doc missing: {doc}")

    # Verify URLShield benchmark provenance files
    urlshield_meta = VELAQORI_ROOT / "urlshield" / "data" / "metadata.json"
    if urlshield_meta.is_file():
        meta = json.loads(urlshield_meta.read_text(encoding="utf-8"))
        csv_file = VELAQORI_ROOT / "urlshield" / str(meta.get("file", ""))
        if not csv_file.is_file():
            errors.append("URLShield benchmark CSV referenced in metadata.json is missing")
    else:
        errors.append("URLShield metadata.json missing")

    # Verify no runtime databases, encryption keys, or pickled models are tracked in Git under companies/velaqori
    git_ls = subprocess.run(
        ["git", "ls-files", "companies/velaqori"],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    if git_ls.returncode == 0:
        tracked_set = set(git_ls.stdout.splitlines())
        for tracked in tracked_set:
            if tracked.endswith(FORBIDDEN_GIT_SUFFIXES):
                errors.append(f"Forbidden runtime/key/model artifact tracked in Git: {tracked}")
        if "companies/velaqori/urlshield/data/phiusiil_benchmark.csv" not in tracked_set:
            errors.append("URLShield benchmark CSV must be tracked in Git (not gitignored)")

    if errors:
        for err in errors:
            print(f"[FAIL] {err}", file=sys.stderr)
        return 1

    print(
        f"[OK] Validated all {len(PROJECTS)} Velaqori cybersecurity projects "
        "(packaging, .env.example, tests, 16-section READMEs, dataset provenance, and Git secret/artifact hygiene)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
