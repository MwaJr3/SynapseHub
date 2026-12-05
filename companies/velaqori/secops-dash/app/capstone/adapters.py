"""Module adapters. Each sibling tool is invoked as a subprocess (argv list, no shell, bounded time and
output) and its JSON is normalised into the common Finding schema. No tool is imported in-process, so a
crash in one module cannot take the dashboard down and internals stay decoupled."""
from __future__ import annotations

import json
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from app.capstone.config import Config, within
from app.capstone.models import AdapterResult, Finding, RunStatus

SIBLINGS = Path(__file__).resolve().parents[3]  # companies/velaqori
PROCS: dict[str, subprocess.Popen] = {}         # run_id -> live process (for cancellation)


@dataclass
class Module:
    id: str
    name: str
    description: str
    project_dir: str          # sibling folder (relative to companies/velaqori)
    scope_kind: str           # "directory" | "file"
    parse: Callable[[dict, dict], AdapterResult]
    build_argv: Callable[[str], list[str]]

    def project_path(self) -> Path:
        return SIBLINGS / self.project_dir

    def public(self) -> dict:
        return {"id": self.id, "name": self.name, "description": self.description,
                "scope_kind": self.scope_kind, "available": self.project_path().is_dir()}


# --- parsers: tool JSON -> common schema -------------------------------------------------
def _parse_secretscan(payload: dict, _: dict) -> AdapterResult:
    findings = [Finding("secretscan", f["rule"], f.get("severity", "medium"), f["title"],
                        f"{f.get('file')}:{f.get('line')}", f.get("redacted", ""), f.get("remediation", ""), f)
                for f in payload.get("findings", [])]
    skipped = payload.get("skipped", [])
    cov = {"files_scanned": payload.get("files_scanned", 0), "skipped": len(skipped)}
    if skipped:
        return AdapterResult(RunStatus.PARTIAL, findings, f"{len(skipped)} item(s) skipped by the scanner", cov)
    return AdapterResult(RunStatus.CLEAN, findings, "", cov).finalize()


def _parse_loginsense(payload: dict, _: dict) -> AdapterResult:
    events = payload.get("events", 0)
    findings = [Finding("loginsense", f.get("rule", "login-signal"), f.get("severity", "medium"),
                        f.get("title") or f.get("rule", "Suspicious login signal"),
                        str(f.get("source") or f.get("ip") or f.get("user") or ""), f.get("evidence", ""),
                        f.get("remediation", "Review the account and source address with the account owner."), f)
                for f in payload.get("findings", [])]
    if events == 0:  # nothing parsed is NOT a clean log
        return AdapterResult(RunStatus.PARTIAL, findings, "no log events were parsed; the result is not a clean bill of health", {"events": 0})
    return AdapterResult(RunStatus.CLEAN, findings, "", {"events": events}).finalize()


def _parse_hostwatch(payload: dict, _: dict) -> AdapterResult:
    findings = [Finding("hostwatch", a.get("rule", "host-change"), a.get("severity", "medium"),
                        a.get("title") or a.get("rule", "Host change"), str(a.get("path") or a.get("process") or ""),
                        a.get("evidence", ""), "Confirm the change is expected; hostwatch is observe-only.", a)
                for a in payload.get("alerts", [])]
    return AdapterResult(RunStatus.CLEAN, findings, "", {"processes": payload.get("processes"), "file_facts": payload.get("file_facts")}).finalize()


def _parse_headercheck(payload: dict, _: dict) -> AdapterResult:
    findings = [Finding("headercheck", f.get("id") or f.get("rule") or f.get("title", "header"), f.get("severity", "low"),
                        f.get("title", "Header issue"), payload.get("url", ""), f.get("explanation", ""),
                        f.get("remediation", ""), f)
                for f in payload.get("findings", []) if f.get("severity") not in ("pass", "ok")]
    return AdapterResult(RunStatus.CLEAN, findings, "", {"url": payload.get("url")}).finalize()


def _parse_hashcheck(payload: dict, _: dict) -> AdapterResult:
    severity_by_status = {"changed": "high", "missing": "high", "inaccessible": "high", "new": "medium"}
    findings = []
    for item in payload.get("files", []):
        status = item.get("status")
        if status not in severity_by_status:
            continue
        findings.append(Finding(
            "hashcheck",
            f"file-{status}",
            severity_by_status[status],
            f"File integrity: {status}",
            item.get("path", ""),
            f"status={status}; expected={item.get('expected_sha256', 'not recorded')}; actual={item.get('actual_sha256', 'not available')}",
            "Review the file against the trusted baseline and confirm whether the change is authorized; do not overwrite evidence automatically.",
            item,
        ))
    summary = payload.get("summary", {})
    return AdapterResult(RunStatus.CLEAN, findings, "", {"summary": summary, "root": payload.get("root")}).finalize()


# -I would drop the module's own directory from sys.path, so bootstrap it explicitly (cwd is the module dir).
_BOOT = "import sys; sys.path.insert(0, '.'); from app.cli import main; raise SystemExit(main())"


def _cli(module_dir: str) -> list[str]:
    return [sys.executable, "-s", "-c", _BOOT]


MODULES: dict[str, Module] = {m.id: m for m in [
    Module("secretscan", "Secret scanning", "Pattern-based secret candidates in a directory (values redacted).",
           "secretscan", "directory", _parse_secretscan, lambda scope: _cli("secretscan") + [scope, "--json", "/dev/stdout"]),
    Module("loginsense", "Suspicious login detection", "Scores repeated/odd authentication events in an sshd log.",
           "loginsense", "file", _parse_loginsense, lambda scope: _cli("loginsense") + [scope, "--json"]),
    Module("hostwatch", "Host / file-integrity monitoring", "Observe-only process and file snapshot of a watched path.",
           "hostwatch", "directory", _parse_hostwatch, lambda scope: _cli("hostwatch") + ["--watch", scope, "--hash", "--json"]),
    Module("headercheck", "Security-header check", "Evaluates a saved HTTP response dump (no live requests).",
           "headercheck", "file", _parse_headercheck, lambda scope: _cli("headercheck") + [scope, "--json"]),
    Module("hashcheck", "File integrity verification", "Verifies a selected directory against a trusted SHA-256 JSON manifest.",
           "hashcheck", "file", _parse_hashcheck,
           lambda scope: _cli("hashcheck") + ["manifest", "verify", str(Path(scope).parent), scope, "--json"]),
]}


def execute(module: Module, cfg: Config, run_id: str) -> AdapterResult:
    """Run one module under strict preconditions. Never raises; every outcome maps to a RunStatus."""
    if module.id not in cfg["enabled_modules"]:
        return AdapterResult(RunStatus.SKIPPED, message="module is not enabled in configuration")
    scope = (cfg["module_scopes"].get(module.id) or {}).get("path", "")
    if not scope:
        return AdapterResult(RunStatus.SKIPPED, message="no scope configured for this module")
    if not within(scope, cfg["allowed_roots"]):
        return AdapterResult(RunStatus.SKIPPED, message="scope is outside the configured allowed roots (not authorised)")
    if any(within(scope, [x]) for x in cfg["excluded_paths"]):
        return AdapterResult(RunStatus.SKIPPED, message="scope is under an excluded path")
    p = Path(scope)
    if (module.scope_kind == "directory" and not p.is_dir()) or (module.scope_kind == "file" and not p.is_file()):
        return AdapterResult(RunStatus.FAILED, message=f"scope is not a {module.scope_kind}")
    if not module.project_path().is_dir():
        return AdapterResult(RunStatus.UNAVAILABLE, message="module source is not installed alongside the dashboard")
    argv = module.build_argv(str(p.resolve()))
    try:
        proc = subprocess.Popen(argv, cwd=module.project_path(), stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                text=True, env={"PATH": "/usr/bin:/bin", "PYTHONIOENCODING": "utf-8"})
    except OSError as exc:
        return AdapterResult(RunStatus.UNAVAILABLE, message=f"cannot start module: {exc.__class__.__name__}")
    PROCS[run_id] = proc
    try:
        out, err = proc.communicate(timeout=cfg["timeout_seconds"])
    except subprocess.TimeoutExpired:
        proc.kill(); proc.communicate()
        return AdapterResult(RunStatus.FAILED, message=f"timed out after {cfg['timeout_seconds']}s")
    finally:
        PROCS.pop(run_id, None)
    if proc.returncode in (-9, -15):
        return AdapterResult(RunStatus.CANCELLED, message="run was cancelled")
    if proc.returncode not in (0, 1) or len(out) > cfg["max_output_bytes"]:
        return AdapterResult(RunStatus.FAILED, message=f"module exited with code {proc.returncode}: {err.strip()[:200]}")
    try:
        payload = _extract_json(out)
    except ValueError:
        return AdapterResult(RunStatus.FAILED, message="module output was not valid JSON")
    try:
        return module.parse(payload, {}).finalize()
    except (KeyError, TypeError, AttributeError) as exc:
        return AdapterResult(RunStatus.FAILED, message=f"unexpected module output shape ({exc.__class__.__name__})")


def _extract_json(text: str) -> dict:
    start = text.find("{")
    if start < 0:
        raise ValueError("no json")
    try:
        data, _ = json.JSONDecoder().raw_decode(text[start:])
    except json.JSONDecodeError as exc:
        raise ValueError("bad json") from exc
    if not isinstance(data, dict):
        raise ValueError("not an object")
    return data


def cancel(run_id: str) -> bool:
    proc = PROCS.get(run_id)
    if proc is None:
        return False
    proc.terminate()
    return True
