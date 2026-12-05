"""SQLite observation history, enable/disable state, timeline, and data purge for HostWatch."""
from __future__ import annotations

import json
from pathlib import Path
import sqlite3

from .collectors import CollectorReport, FileFact
from .rules import AlertReport

SCHEMA = """
CREATE TABLE IF NOT EXISTS monitor_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS observations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    collected_at TEXT NOT NULL,
    process_count INTEGER NOT NULL,
    file_count INTEGER NOT NULL,
    unsupported_json TEXT NOT NULL DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS observed_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    observation_id INTEGER NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
    path TEXT NOT NULL,
    size INTEGER NOT NULL,
    mtime REAL NOT NULL,
    sha256 TEXT
);
CREATE TABLE IF NOT EXISTS observed_alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    observation_id INTEGER NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
    collected_at TEXT NOT NULL,
    code TEXT NOT NULL,
    severity TEXT NOT NULL,
    title TEXT NOT NULL,
    explanation TEXT NOT NULL,
    evidence TEXT NOT NULL
);
"""


class ObservationStore:
    def __init__(self, db_path: str | Path) -> None:
        self.db_path = Path(db_path)
        self.conn = sqlite3.connect(str(self.db_path))
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA foreign_keys = ON")
        self.conn.executescript(SCHEMA)
        if not self.conn.execute("SELECT 1 FROM monitor_state WHERE key='enabled'").fetchone():
            self.conn.execute("INSERT INTO monitor_state(key, value) VALUES ('enabled', 'true')")
            self.conn.commit()

    def is_enabled(self) -> bool:
        row = self.conn.execute("SELECT value FROM monitor_state WHERE key='enabled'").fetchone()
        return bool(row and row["value"] == "true")

    def set_enabled(self, enabled: bool) -> None:
        self.conn.execute(
            "INSERT INTO monitor_state(key, value) VALUES ('enabled', ?) "
            "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            ("true" if enabled else "false",),
        )
        self.conn.commit()

    def latest_files(self) -> dict[str, FileFact] | None:
        last = self.conn.execute("SELECT id FROM observations ORDER BY id DESC LIMIT 1").fetchone()
        if not last:
            return None
        rows = self.conn.execute(
            "SELECT path, size, mtime, sha256 FROM observed_files WHERE observation_id=?",
            (last["id"],),
        ).fetchall()
        return {
            r["path"]: FileFact(r["path"], int(r["size"]), float(r["mtime"]), r["sha256"])
            for r in rows
        }

    def record(self, report: CollectorReport, alerts: AlertReport) -> int:
        cur = self.conn.execute(
            "INSERT INTO observations(collected_at, process_count, file_count, unsupported_json) "
            "VALUES (?,?,?,?)",
            (
                report.collected_at,
                len(report.processes),
                len(report.file_facts),
                json.dumps(report.unsupported),
            ),
        )
        obs_id = int(cur.lastrowid)
        for f in report.file_facts:
            self.conn.execute(
                "INSERT INTO observed_files(observation_id, path, size, mtime, sha256) VALUES (?,?,?,?,?)",
                (obs_id, f.path, f.size, f.mtime, f.sha256),
            )
        for a in alerts.alerts:
            self.conn.execute(
                "INSERT INTO observed_alerts(observation_id, collected_at, code, severity, title, explanation, evidence) "
                "VALUES (?,?,?,?,?,?,?)",
                (obs_id, report.collected_at, a.code, a.severity, a.title, a.explanation, a.evidence),
            )
        self.conn.commit()
        return obs_id

    def timeline(self, limit: int = 100) -> list[dict]:
        rows = self.conn.execute(
            "SELECT collected_at, code, severity, title, evidence FROM observed_alerts ORDER BY id ASC LIMIT ?",
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]

    def summary_report(self) -> dict:
        obs_count = self.conn.execute("SELECT COUNT(*) AS c FROM observations").fetchone()["c"]
        alerts = [
            dict(r)
            for r in self.conn.execute(
                "SELECT collected_at, code, severity, title, explanation, evidence FROM observed_alerts ORDER BY id DESC LIMIT 200"
            ).fetchall()
        ]
        return {
            "enabled": self.is_enabled(),
            "observations_recorded": obs_count,
            "total_alerts": len(alerts),
            "alerts": alerts,
            "timeline": self.timeline(),
            "disclaimer": (
                "HostWatch records explicitly scoped observations locally in SQLite. "
                "It never terminates processes, alters files, or collects raw command-line arguments."
            ),
        }

    def purge(self) -> dict:
        obs_deleted = self.conn.execute("DELETE FROM observations").rowcount
        self.conn.commit()
        return {"purged_observations": obs_deleted}
