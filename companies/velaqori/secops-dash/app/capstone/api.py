"""JSON API for the dashboard frontend. Mutating endpoints require X-Requested-With (CSRF guard for a
cookie-less API) and never start work as a side effect of a GET."""
from __future__ import annotations

import os
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Header, HTTPException, Query
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

from app.capstone import adapters
from app.capstone.config import Config
from app.capstone.db import FINDING_STATUSES, History
from app.capstone.service import Dashboard

router = APIRouter(prefix="/api/capstone")
_DEFAULT_DATA_DIR = Path(__file__).resolve().parents[2] / "data"
CONFIG_PATH = os.environ.get("SECOPS_CONFIG", str(_DEFAULT_DATA_DIR / "secops-config.json"))
dash = Dashboard(
    History(os.environ.get("SECOPS_DB", str(_DEFAULT_DATA_DIR / "secops-history.db"))),
    Config.load(CONFIG_PATH),
    CONFIG_PATH,
)


def _guard(x_requested_with: str | None) -> None:
    if x_requested_with != "secops-dash":
        raise HTTPException(403, "missing X-Requested-With: secops-dash")


class StateBody(BaseModel):
    status: str
    note: str = Field("", max_length=500)


@router.get("/overview")
def overview():
    return dash.overview()


@router.get("/modules")
def modules():
    return [m.public() for m in adapters.MODULES.values()]


@router.get("/config")
def get_config():
    return dash.config.as_dict()


@router.put("/config")
def put_config(patch: dict, x_requested_with: str | None = Header(None)):
    _guard(x_requested_with)
    try:
        dash.config.update(patch)
    except ValueError as exc:
        raise HTTPException(422, str(exc))
    if dash.config_path:
        dash.config.save(dash.config_path)
    return dash.config.as_dict()


@router.post("/runs", status_code=202)
def start_run(body: dict, bg: BackgroundTasks, x_requested_with: str | None = Header(None)):
    _guard(x_requested_with)
    module = body.get("module")
    if module not in adapters.MODULES:
        raise HTTPException(404, "unknown module")
    module_obj = adapters.MODULES[module]
    scope = (dash.config["module_scopes"].get(module) or {}).get("path", "")
    run_id = dash.history.start_run(module, scope)
    bg.add_task(dash._execute, module_obj, run_id)
    return {"run_id": run_id, "status": "running"}


@router.get("/runs")
def runs(module: str | None = None, limit: int = Query(50, le=200)):
    return dash.history.runs(module, limit)


@router.get("/runs/{run_id}")
def run(run_id: str):
    r = dash.history.run(run_id)
    if not r:
        raise HTTPException(404, "no such run")
    return {**r, "findings": dash.history.run_findings(run_id)}


@router.post("/runs/{run_id}/cancel")
def cancel(run_id: str, x_requested_with: str | None = Header(None)):
    _guard(x_requested_with)
    if not adapters.cancel(run_id):
        raise HTTPException(409, "run is not active")
    return {"cancelling": True}


@router.get("/runs/{a}/compare/{b}")
def compare(a: str, b: str):
    if not dash.history.run(a) or not dash.history.run(b):
        raise HTTPException(404, "no such run")
    return dash.history.compare(a, b)


@router.get("/runs/{run_id}/report.json")
def report_json(run_id: str):
    rep = dash.report_json(run_id)
    if rep is None:
        raise HTTPException(404, "no such run")
    return rep


@router.get("/runs/{run_id}/report.html", response_class=HTMLResponse)
def report_html(run_id: str):
    body = dash.report_html(run_id)
    if body is None:
        raise HTTPException(404, "no such run")
    return HTMLResponse(body, headers={"Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'"})


@router.get("/findings")
def findings(q: str = "", severity: str = "", status: str = "", module: str = ""):
    items = dash.history.open_findings()
    ql = q.lower()
    return [f for f in items
            if (not ql or ql in f["title"].lower() or ql in f["location"].lower())
            and (not severity or f["severity"] == severity) and (not status or f.get("status") == status)
            and (not module or f["tool"] == module)]


@router.get("/findings/{fingerprint}")
def finding(fingerprint: str):
    detail = dash.history.finding_detail(fingerprint)
    if not detail:
        raise HTTPException(404, "no such finding")
    return detail


@router.get("/incident-report.json")
def consolidated_incident_report():
    return dash.consolidated_incident_report()


@router.put("/findings/{fingerprint}/state")
def set_state(fingerprint: str, body: StateBody, x_requested_with: str | None = Header(None)):
    _guard(x_requested_with)
    if body.status not in FINDING_STATUSES:
        raise HTTPException(422, f"status must be one of {FINDING_STATUSES}")
    if not dash.history.set_finding_state(fingerprint, body.status, body.note):
        raise HTTPException(404, "no such finding")
    return {"ok": True}
