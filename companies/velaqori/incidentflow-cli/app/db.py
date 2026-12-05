"""SQLite schema: evidence items, provenance, chain of custody, analysis actions, timeline."""
from __future__ import annotations

import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS evidence (
    id INTEGER PRIMARY KEY, path TEXT NOT NULL, sha256 TEXT NOT NULL, size INTEGER NOT NULL,
    mtime REAL, collected_by TEXT NOT NULL, collected_at TEXT NOT NULL, notes TEXT DEFAULT '',
    source TEXT DEFAULT '', acquisition_method TEXT DEFAULT 'read-only-file-intake'
);
CREATE TABLE IF NOT EXISTS custody_log (
    id INTEGER PRIMARY KEY, evidence_id INTEGER NOT NULL REFERENCES evidence(id),
    action TEXT NOT NULL, actor TEXT NOT NULL, at TEXT NOT NULL, detail TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS analysis_actions (
    id INTEGER PRIMARY KEY, evidence_id INTEGER REFERENCES evidence(id),
    action TEXT NOT NULL, actor TEXT NOT NULL, at TEXT NOT NULL, result TEXT DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_evidence_sha ON evidence(sha256);
CREATE INDEX IF NOT EXISTS idx_custody_evidence ON custody_log(evidence_id);
"""


def connect(path: str) -> sqlite3.Connection:
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA)
    existing = {row["name"] for row in conn.execute("PRAGMA table_info(evidence)").fetchall()}
    if "source" not in existing:
        conn.execute("ALTER TABLE evidence ADD COLUMN source TEXT DEFAULT ''")
    if "acquisition_method" not in existing:
        conn.execute("ALTER TABLE evidence ADD COLUMN acquisition_method TEXT DEFAULT 'read-only-file-intake'")
    conn.commit()
    return conn
