"""Thread-safe SQLite persistence: runs, per-run findings, and finding state keyed by fingerprint."""
from __future__ import annotations

from datetime import datetime, timezone
import json
import sqlite3
import threading
import uuid

from app.capstone.models import AdapterResult, RunStatus, SEV_RANK, dumps

SCHEMA = """
CREATE TABLE IF NOT EXISTS runs (
    id TEXT PRIMARY KEY, module TEXT NOT NULL, status TEXT NOT NULL, message TEXT DEFAULT '',
    scope TEXT DEFAULT '', started_at TEXT NOT NULL, finished_at TEXT DEFAULT '', coverage TEXT DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS run_findings (
    run_id TEXT NOT NULL, fingerprint TEXT NOT NULL, tool TEXT, rule_id TEXT, severity TEXT, title TEXT,
    location TEXT, evidence TEXT, remediation TEXT, source_ref TEXT, PRIMARY KEY (run_id, fingerprint)
);
CREATE TABLE IF NOT EXISTS finding_state (
    fingerprint TEXT PRIMARY KEY, status TEXT NOT NULL DEFAULT 'open', note TEXT DEFAULT '',
    first_seen TEXT NOT NULL, last_seen TEXT NOT NULL, first_run TEXT NOT NULL, seen_count INTEGER NOT NULL DEFAULT 1,
    original TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_runs_module ON runs(module, started_at);
"""
FINDING_STATUSES = ("open", "acknowledged", "in_progress", "resolved", "accepted_risk")


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


class History:
    def __init__(self, path: str) -> None:
        self._lock = threading.RLock()
        self.conn = sqlite3.connect(path, check_same_thread=False, timeout=10.0)
        self.conn.row_factory = sqlite3.Row
        with self._lock:
            self.conn.execute("PRAGMA journal_mode=WAL")
            self.conn.execute("PRAGMA busy_timeout=5000")
            self.conn.executescript(SCHEMA)

    def start_run(self, module: str, scope: str) -> str:
        run_id = uuid.uuid4().hex[:12]
        with self._lock:
            self.conn.execute(
                "INSERT INTO runs(id,module,status,scope,started_at) VALUES (?,?,?,?,?)",
                (run_id, module, RunStatus.RUNNING.value, scope, now()),
            )
            self.conn.commit()
        return run_id

    def finish_run(self, run_id: str, result: AdapterResult) -> None:
        ts = now()
        with self._lock:
            self.conn.execute(
                "UPDATE runs SET status=?, message=?, finished_at=?, coverage=? WHERE id=?",
                (result.status.value, result.message, ts, dumps(result.coverage), run_id),
            )
            for f in result.findings:
                self.conn.execute(
                    "INSERT OR REPLACE INTO run_findings VALUES (?,?,?,?,?,?,?,?,?,?)",
                    (
                        run_id,
                        f.fingerprint,
                        f.tool,
                        f.rule_id,
                        f.severity,
                        f.title,
                        f.location,
                        f.evidence,
                        f.remediation,
                        dumps(f.source_ref),
                    ),
                )
                row = self.conn.execute(
                    "SELECT 1 FROM finding_state WHERE fingerprint=?", (f.fingerprint,)
                ).fetchone()
                if row is None:
                    self.conn.execute(
                        "INSERT INTO finding_state(fingerprint,first_seen,last_seen,first_run,original) VALUES (?,?,?,?,?)",
                        (f.fingerprint, ts, ts, run_id, dumps(f.to_dict())),
                    )
                else:
                    self.conn.execute(
                        "UPDATE finding_state SET last_seen=?, seen_count=seen_count+1 WHERE fingerprint=?",
                        (ts, f.fingerprint),
                    )
            self.conn.commit()

    def runs(self, module: str | None = None, limit: int = 50) -> list[dict]:
        q, args = "SELECT * FROM runs", []
        if module:
            q += " WHERE module=?"
            args.append(module)
        with self._lock:
            rows = self.conn.execute(q + " ORDER BY started_at DESC LIMIT ?", (*args, limit)).fetchall()
            return [self._run(r) for r in rows]

    def run(self, run_id: str) -> dict | None:
        with self._lock:
            r = self.conn.execute("SELECT * FROM runs WHERE id=?", (run_id,)).fetchone()
            return self._run(r) if r else None

    def _run(self, r: sqlite3.Row) -> dict:
        d = dict(r)
        d["coverage"] = json.loads(d["coverage"] or "{}")
        d["finding_count"] = self.conn.execute(
            "SELECT COUNT(*) FROM run_findings WHERE run_id=?", (d["id"],)
        ).fetchone()[0]
        return d

    def run_findings(self, run_id: str) -> list[dict]:
        with self._lock:
            return self._with_state(
                self.conn.execute("SELECT * FROM run_findings WHERE run_id=?", (run_id,)).fetchall()
            )

    def _with_state(self, rows) -> list[dict]:
        out = []
        for r in rows:
            d = dict(r)
            d["source_ref"] = json.loads(d["source_ref"] or "{}")
            st = self.conn.execute(
                "SELECT status,note,first_seen,last_seen,seen_count FROM finding_state WHERE fingerprint=?",
                (d["fingerprint"],),
            ).fetchone()
            d.update(dict(st) if st else {})
            out.append(d)
        return sorted(out, key=lambda x: (SEV_RANK.get(x["severity"], 9), x["title"]))

    def latest_run_per_module(self) -> list[dict]:
        with self._lock:
            rows = self.conn.execute(
                "SELECT r.* FROM runs r JOIN (SELECT module, MAX(started_at) m FROM runs "
                "WHERE status<>'running' GROUP BY module) x ON r.module=x.module AND r.started_at=x.m"
            ).fetchall()
            return [self._run(r) for r in rows]

    def open_findings(self) -> list[dict]:
        """Findings from each module's latest *successful* run that are not resolved: deduplicated by fingerprint."""
        with self._lock:
            out, seen = [], set()
            for run in self.latest_run_per_module():
                if run["status"] not in (
                    RunStatus.FINDINGS.value,
                    RunStatus.PARTIAL.value,
                    RunStatus.CLEAN.value,
                ):
                    continue
                for f in self.run_findings(run["id"]):
                    if f["fingerprint"] in seen or f.get("status") in ("resolved",):
                        continue
                    seen.add(f["fingerprint"])
                    f["run_id"] = run["id"]
                    out.append(f)
            return sorted(out, key=lambda x: (SEV_RANK.get(x["severity"], 9), x["title"]))

    def set_finding_state(self, fingerprint: str, status: str, note: str = "") -> bool:
        if status not in FINDING_STATUSES:
            raise ValueError("unknown status")
        with self._lock:
            cur = self.conn.execute(
                "UPDATE finding_state SET status=?, note=? WHERE fingerprint=?",
                (status, note[:500], fingerprint),
            )
            self.conn.commit()
            return cur.rowcount == 1

    def original(self, fingerprint: str) -> dict | None:
        with self._lock:
            r = self.conn.execute(
                "SELECT original, first_run FROM finding_state WHERE fingerprint=?", (fingerprint,)
            ).fetchone()
            return {**json.loads(r["original"]), "first_run": r["first_run"]} if r else None

    def finding_detail(self, fingerprint: str) -> dict | None:
        with self._lock:
            orig = self.original(fingerprint)
            if not orig:
                return None
            state = self.conn.execute(
                "SELECT status,note,first_seen,last_seen,seen_count FROM finding_state WHERE fingerprint=?",
                (fingerprint,),
            ).fetchone()
            return {"original": orig, "state": dict(state)}

    def compare(self, a: str, b: str) -> dict:
        with self._lock:
            fa = {f["fingerprint"]: f for f in self.run_findings(a)}
            fb = {f["fingerprint"]: f for f in self.run_findings(b)}
            return {
                "base": a,
                "head": b,
                "new": [fb[k] for k in fb.keys() - fa.keys()],
                "resolved": [fa[k] for k in fa.keys() - fb.keys()],
                "unchanged": [fb[k] for k in fb.keys() & fa.keys()],
            }

    def trend(self, limit: int = 30) -> list[dict]:
        with self._lock:
            rows = self.conn.execute(
                "SELECT id, module, status, finished_at, "
                "(SELECT COUNT(*) FROM run_findings WHERE run_id=runs.id) AS n "
                "FROM runs WHERE status<>'running' ORDER BY started_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
            return [dict(r) for r in reversed(rows)]

    def prune(self, keep: int) -> int:
        with self._lock:
            old = [
                r["id"]
                for r in self.conn.execute(
                    "SELECT id FROM runs ORDER BY started_at DESC LIMIT -1 OFFSET ?", (keep,)
                ).fetchall()
            ]
            for rid in old:
                self.conn.execute("DELETE FROM run_findings WHERE run_id=?", (rid,))
                self.conn.execute("DELETE FROM runs WHERE id=?", (rid,))
            self.conn.commit()
            return len(old)
