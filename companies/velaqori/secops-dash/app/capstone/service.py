"""Application service: explicit runs, overview that never conflates failure with clean, reports."""
from __future__ import annotations

import html
import json
import threading
from pathlib import Path

from app.capstone import adapters
from app.capstone.config import Config
from app.capstone.db import History
from app.capstone.models import AdapterResult, RunStatus, SEVERITIES

PROBLEM = {RunStatus.FAILED.value, RunStatus.UNAVAILABLE.value, RunStatus.PARTIAL.value, RunStatus.CANCELLED.value}


class Dashboard:
    def __init__(self, history: History, config: Config, config_path: str | None = None) -> None:
        self.history, self.config, self.config_path = history, config, config_path

    # ---- execution (always explicit) ----
    def start(self, module_id: str, background: bool = False) -> str:
        module = adapters.MODULES.get(module_id)
        if module is None:
            raise KeyError(module_id)
        scope = (self.config["module_scopes"].get(module_id) or {}).get("path", "")
        run_id = self.history.start_run(module_id, scope)
        if background:
            threading.Thread(target=self._execute, args=(module, run_id), daemon=True).start()
        else:
            self._execute(module, run_id)
        return run_id

    def _execute(self, module, run_id: str) -> None:
        try:
            result = adapters.execute(module, self.config, run_id)
        except Exception as exc:  # last-resort guard: an adapter bug is a FAILED run, never a clean one
            result = AdapterResult(RunStatus.FAILED, message=f"internal error: {exc.__class__.__name__}")
        self.history.finish_run(run_id, result)
        self.history.prune(self.config["retention_runs"])

    # ---- overview ----
    def overview(self) -> dict:
        latest = {r["module"]: r for r in self.history.latest_run_per_module()}
        modules = []
        for m in adapters.MODULES.values():
            run = latest.get(m.id)
            enabled = m.id in self.config["enabled_modules"]
            modules.append({**m.public(), "enabled": enabled,
                            "scope": (self.config["module_scopes"].get(m.id) or {}).get("path", ""),
                            "last_run": run, "never_run": run is None})
        open_f = self.history.open_findings()
        by_sev = {s: 0 for s in SEVERITIES}
        for f in open_f:
            by_sev[f["severity"]] += 1
        warnings = [{"module": r["module"], "status": r["status"], "message": r["message"], "run_id": r["id"],
                     "at": r["finished_at"]} for r in latest.values() if r["status"] in PROBLEM or r["status"] == RunStatus.SKIPPED.value]
        verdict = self._verdict(modules)
        return {"modules": modules, "open_findings": len(open_f), "by_severity": by_sev, "warnings": warnings,
                "trend": self.history.trend(), "verdict": verdict,
                "note": "'clean' is shown only for a module whose latest run completed successfully with no findings."}

    @staticmethod
    def _verdict(modules: list[dict]) -> dict:
        ran = [m for m in modules if m["last_run"]]
        if not ran:
            return {"state": "no_data", "text": "No checks have been run yet."}
        bad = [m["id"] for m in ran if m["last_run"]["status"] in PROBLEM or m["last_run"]["status"] == RunStatus.SKIPPED.value]
        if bad:
            return {"state": "incomplete", "text": f"Coverage is incomplete: {', '.join(bad)} did not complete successfully."}
        if any(m["last_run"]["status"] == RunStatus.FINDINGS.value for m in ran):
            return {"state": "findings", "text": "Checks completed with findings."}
        return {"state": "clean", "text": f"{len(ran)} checked module(s) completed with no findings (modules never run are not covered)."}

    # ---- reports ----
    def report_json(self, run_id: str) -> dict | None:
        run = self.history.run(run_id)
        if not run:
            return None
        return {"run": run, "findings": self.history.run_findings(run_id),
                "disclaimer": "Findings are review signals, not proof. A status other than clean/findings means the check did not fully complete."}

    def report_html(self, run_id: str) -> str | None:
        rep = self.report_json(run_id)
        if not rep:
            return None
        e = html.escape
        r = rep["run"]
        rows = "".join(f"<tr><td>{e(f['severity'])}</td><td>{e(f['title'])}</td><td>{e(f['location'])}</td><td>{e(f['evidence'])}</td><td>{e(f['remediation'])}</td></tr>"
                       for f in rep["findings"])
        return (f"<!doctype html><meta charset='utf-8'><title>Run {e(r['id'])}</title><h1>{e(r['module'])} — {e(r['status'])}</h1>"
                f"<p>{e(r['message'])}</p><p>Started {e(r['started_at'])}, finished {e(r['finished_at'])}</p>"
                f"<table border='1' cellpadding='4'><tr><th>severity</th><th>title</th><th>location</th><th>evidence</th><th>remediation</th></tr>{rows}</table>"
                f"<p><em>{e(rep['disclaimer'])}</em></p>")

    def save_report(self, run_id: str) -> Path | None:
        rep = self.report_json(run_id)
        if rep is None:
            return None
        out = Path(self.config["report_dir"])
        out.mkdir(parents=True, exist_ok=True)
        path = out / f"run-{run_id}.json"
        path.write_text(json.dumps(rep, indent=2), encoding="utf-8")
        return path

    def consolidated_incident_report(self) -> dict:
        ov = self.overview()
        open_items = self.history.open_findings()
        return {
            "generated_at": self.history.runs(limit=1)[0]["finished_at"] if self.history.runs(limit=1) else "",
            "verdict": ov["verdict"],
            "by_severity": ov["by_severity"],
            "warnings": ov["warnings"],
            "modules": [
                {
                    "id": m["id"],
                    "name": m["name"],
                    "enabled": m["enabled"],
                    "status": m["last_run"]["status"] if m["last_run"] else "never_run",
                }
                for m in ov["modules"]
            ],
            "open_findings": open_items,
            "disclaimer": (
                "Consolidated defensive review report. Failed, skipped, partial, or never-run modules "
                "are NOT clean. SecOps Dash performs zero automatic remediation."
            ),
        }
