"""Human-readable and machine-readable report formatting for HashCheck."""
from __future__ import annotations

import json
from typing import Any

from .hashing import FileDigest, HashComparison


def to_json(value: Any) -> str:
    """Serialize output deterministically for CLI consumers and pipelines."""
    return json.dumps(value, indent=2, sort_keys=True)


def format_digests_text(digests: list[FileDigest]) -> str:
    return "\n".join(f"{item.sha256}  {item.path} ({item.size} bytes)" for item in digests)


def format_comparison_payload(comparison: HashComparison) -> dict[str, Any]:
    return {
        "path": str(comparison.path),
        "size": comparison.size,
        "expected_sha256": comparison.expected_sha256,
        "actual_sha256": comparison.actual_sha256,
        "matched": comparison.matched,
        "status": "matched" if comparison.matched else "mismatch",
    }


def format_comparison_text(comparison: HashComparison) -> str:
    verdict = "MATCH" if comparison.matched else "MISMATCH"
    return (
        f"{verdict}  {comparison.path} ({comparison.size} bytes)\n"
        f"  expected: {comparison.expected_sha256}\n"
        f"  actual:   {comparison.actual_sha256}"
    )


def format_verification_text(report: dict[str, Any]) -> str:
    lines = [f'{item["status"]:12} {item["path"]}' for item in report["files"]]
    lines.append("Summary: " + ", ".join(f"{key}={value}" for key, value in report["summary"].items()))
    lines.append(f"Note: {report['disclaimer']}")
    return "\n".join(lines)
