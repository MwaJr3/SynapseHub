"""Standalone CLI for DependSecure: audit Python dependency manifests safely."""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import stat
import sys
from typing import Sequence

from . import audit, config, manifests

_PINNED_VERSION_RE = re.compile(r"^==\s*([A-Za-z0-9._!+-]+)$")


def _read_manifest_file(path: Path) -> str:
    source = Path(path)
    if source.suffix.lower() not in config.ALLOWED_UPLOAD_SUFFIXES:
        raise ValueError(f"unsupported manifest suffix {source.suffix!r}; expected .txt or .toml")
    if source.is_symlink():
        raise ValueError("symbolic links are not followed")
    flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0)
    fd = os.open(source, flags)
    with os.fdopen(fd, "rb") as stream:
        st = os.fstat(stream.fileno())
        if not stat.S_ISREG(st.st_mode):
            raise ValueError("manifest must be a regular file")
        if st.st_size > config.MAX_UPLOAD_BYTES:
            raise ValueError(f"manifest exceeds {config.MAX_UPLOAD_BYTES} bytes")
        return stream.read().decode("utf-8")


def _evaluate_offline_advisories(
    parsed: manifests.ManifestParseResult, advisories_path: Path
) -> audit.AuditResult:
    """Evaluate parsed dependencies against a local JSON advisory feed (offline mode)."""
    try:
        feed = json.loads(Path(advisories_path).read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        return audit.AuditResult(
            status="failed",
            tool="local-advisory-feed",
            error=f"Could not load offline advisory feed: {exc}",
        )
    if not isinstance(feed, dict) or not isinstance(feed.get("advisories"), list):
        return audit.AuditResult(
            status="failed",
            tool="local-advisory-feed",
            error="Offline advisory feed must be a JSON object with an 'advisories' list.",
        )
    findings: list[audit.AuditFinding] = []
    for pkg in parsed.packages:
        m = _PINNED_VERSION_RE.match(pkg.version_spec)
        pinned = m.group(1) if m else ""
        for entry in feed["advisories"]:
            if not isinstance(entry, dict):
                continue
            if str(entry.get("package", "")).lower() != pkg.name.lower():
                continue
            affected = [str(v) for v in (entry.get("affected_versions") or [])]
            if pinned and affected and pinned not in affected:
                continue
            findings.append(
                audit.AuditFinding(
                    package=pkg.name,
                    version=pinned or (pkg.version_spec or "unpinned"),
                    advisory_id=str(entry.get("id", "LOCAL-ADV")),
                    aliases=[str(a) for a in (entry.get("aliases") or [])],
                    description=str(entry.get("description", "")),
                    fix_versions=[str(v) for v in (entry.get("fix_versions") or [])],
                    source="local-advisory-feed",
                )
            )
    return audit.AuditResult(status="completed", tool="local-advisory-feed", findings=findings)


def audit_manifest_file(
    manifest_path: Path,
    *,
    timeout: int | None = None,
    offline_advisories: Path | None = None,
    runner=None,
) -> dict:
    text = _read_manifest_file(manifest_path)
    parsed = (
        manifests.parse_pyproject(text)
        if manifest_path.suffix.lower() == ".toml"
        else manifests.parse_requirements(text)
    )
    if parsed.errors and not parsed.packages:
        return {
            "status": "failed",
            "manifest": str(manifest_path),
            "retrieved_at": datetime.now(timezone.utc).isoformat(),
            "error": f"Manifest could not be parsed: {parsed.errors[0]['reason']}",
            "packages_parsed": 0,
            "parse_warnings": parsed.errors,
            "findings": [],
        }

    if offline_advisories is not None:
        result = _evaluate_offline_advisories(parsed, offline_advisories)
    else:
        result = audit.run_pip_audit(text, manifest_path.name, timeout=timeout, runner=runner)

    findings_out = [
        {
            "package": f.package,
            "version": f.version,
            "advisory_id": f.advisory_id,
            "aliases": f.aliases,
            "severity": "high" if any(a.startswith("CVE-") for a in f.aliases) or f.fix_versions else "medium",
            "description": f.description,
            "fix_versions": f.fix_versions,
            "source": f.source,
            "remediation": (
                f"Upgrade {f.package} to {', '.join(f.fix_versions)} in an isolated environment and run tests."
                if f.fix_versions
                else f"Review advisory {f.advisory_id} for {f.package} and evaluate compensating controls."
            ),
        }
        for f in result.findings
    ]
    return {
        "status": result.status,
        "tool": result.tool,
        "manifest": str(manifest_path),
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
        "packages_parsed": len(parsed.packages),
        "parse_warnings": parsed.errors,
        "error": result.error,
        "findings": findings_out,
        "disclaimer": (
            "DependSecure never installs or upgrades packages automatically. "
            "A failed audit indicates an unavailable tool or unresolvable manifest, never a clean result."
        ),
    }


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="dependsecure",
        description="Audit Python dependency declarations (requirements.txt or pyproject.toml).",
    )
    parser.add_argument("manifest", type=Path, help="Path to requirements.txt or pyproject.toml")
    parser.add_argument("--timeout", type=int, default=config.SCAN_TIMEOUT_SECONDS)
    parser.add_argument(
        "--offline-advisories",
        type=Path,
        default=None,
        help="Optional local JSON advisory feed for offline/air-gapped evaluation",
    )
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args(argv)

    if args.timeout < 1:
        print("dependsecure: error: timeout must be >= 1", file=sys.stderr)
        return 2
    try:
        report = audit_manifest_file(
            args.manifest,
            timeout=args.timeout,
            offline_advisories=args.offline_advisories,
        )
    except (OSError, ValueError) as exc:
        print(f"dependsecure: error: {exc}", file=sys.stderr)
        return 2

    if args.as_json:
        print(json.dumps(report, indent=2))
    else:
        if report["status"] != "completed":
            print(f"dependsecure: audit failed: {report['error']}", file=sys.stderr)
        else:
            print(
                f"Audited {report['packages_parsed']} package(s) via {report['tool']}: "
                f"{len(report['findings'])} finding(s)."
            )
            for item in report["findings"]:
                print(f"[{item['severity']}] {item['package']} {item['version']} — {item['advisory_id']}")

    if report["status"] != "completed":
        return 2
    return 1 if report["findings"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
