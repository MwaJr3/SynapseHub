"""Scan what is about to be committed (the index, not the working tree). No shell; argv lists only."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from .config import Config
from .scanner import BINARY_SNIFF_BYTES, DEFAULT_EXTENSIONS, ScanReport, scan_text

HOOK_MARK = "# installed by secretscan"
PROJECT_DIR = Path(__file__).resolve().parent.parent


def hook_body(repo: Path) -> str:
    """Absolute paths, shell-quoted, so the hook works from any repository."""
    import shlex
    return (f"#!/bin/sh\n{HOOK_MARK}\n"
            f"cd {shlex.quote(str(PROJECT_DIR))} || exit 2\n"
            f"exec {shlex.quote(sys.executable)} -m app.cli {shlex.quote(str(repo))} --staged --fail-on-findings\n")


class GitError(RuntimeError):
    pass


def _git(repo: Path, *args: str, text: bool = True):
    try:
        r = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=text, timeout=60, check=False)
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise GitError(f"git failed: {exc}") from exc
    if r.returncode != 0:
        raise GitError(f"git {args[0]} failed: {(r.stderr or '').strip()[:200]}")
    return r.stdout


def scan_staged(repo: str | Path, config: Config) -> ScanReport:
    repo = Path(repo).resolve()
    top = Path(_git(repo, "rev-parse", "--show-toplevel").strip())
    names = [n for n in _git(top, "diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z").split("\0") if n]
    exts = config.extensions if config.extensions is not None else DEFAULT_EXTENSIONS
    rules = config.rules()
    report = ScanReport(root=str(top))
    for name in names:
        if config.ignored(name):
            report.skipped.append(f"{name} (ignored by config)")
            continue
        if Path(name).suffix.lower() not in exts and Path(name).name != ".env":
            report.skipped.append(name)
            continue
        raw = _git(top, "show", f":{name}", text=False)   # index content, not working tree
        if b"\x00" in raw[:BINARY_SNIFF_BYTES]:
            report.skipped.append(f"{name} (binary)")
            continue
        scan_text(report, name, raw.decode("utf-8", errors="replace"), rules)
    return report


def install_hook(repo: str | Path) -> Path:
    repo = Path(repo).resolve()
    hooks = Path(_git(repo, "rev-parse", "--git-path", "hooks").strip())
    if not hooks.is_absolute():
        hooks = repo / hooks
    hooks.mkdir(parents=True, exist_ok=True)
    target = hooks / "pre-commit"
    if target.exists() and HOOK_MARK not in target.read_text(errors="replace"):
        raise GitError(f"{target} already exists and was not installed by secretscan; not overwriting")
    target.write_text(hook_body(repo))
    target.chmod(0o755)
    return target
