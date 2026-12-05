"""Intake, custody, bounded document extraction, search, duplicate detection, reports."""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import hmac
import json
import os
from pathlib import Path
import re

from .db import connect
from .extractors import extract_document_lines
from .intake import IntakeError, build_timeline, collect, hash_file


class EvidenceError(ValueError):
    pass


_REDACT_PATTERNS = (
    re.compile(r"(?i)(password|passwd|pwd|secret|token|api[_-]?key)\s*[:=]\s*\S+"),
    re.compile(r"(?i)bearer\s+[A-Za-z0-9._\-+/=]+"),
)


def _redact(text: str) -> str:
    step = _REDACT_PATTERNS[0].sub(r"\1=[REDACTED]", text)
    return _REDACT_PATTERNS[1].sub("Bearer [REDACTED]", step)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


class EvidenceStore:
    def __init__(self, db_path: str) -> None:
        self.conn = connect(db_path)

    def add_evidence(
        self,
        path: str,
        collected_by: str,
        notes: str = "",
        *,
        source: str = "",
        acquisition_method: str = "read-only-file-intake",
    ) -> dict:
        item = collect(
            path,
            collected_by,
            notes,
            source=source,
            acquisition_method=acquisition_method,
        )
        duplicate = self.conn.execute(
            "SELECT id, path FROM evidence WHERE sha256=?", (item.sha256,)
        ).fetchone()
        cur = self.conn.execute(
            "INSERT INTO evidence(path, sha256, size, mtime, collected_by, collected_at, notes, source, acquisition_method) "
            "VALUES (?,?,?,?,?,?,?,?,?)",
            (
                item.path,
                item.sha256,
                item.size,
                item.mtime,
                item.collected_by,
                item.collected_at,
                item.notes,
                item.source,
                item.acquisition_method,
            ),
        )
        evidence_id = cur.lastrowid
        self.conn.execute(
            "INSERT INTO custody_log(evidence_id, action, actor, at, detail) VALUES (?,?,?,?,?)",
            (
                evidence_id,
                "collected",
                collected_by,
                _now(),
                f"sha256={item.sha256}; size={item.size}; method={item.acquisition_method}",
            ),
        )
        self.conn.commit()
        return {
            "id": evidence_id,
            "sha256": item.sha256,
            "source": item.source,
            "acquisition_method": item.acquisition_method,
            "duplicate_of": duplicate["id"] if duplicate else None,
            "duplicate_note": (
                f"content identical to evidence #{duplicate['id']} ({duplicate['path']})"
                if duplicate
                else "no content duplicate found"
            ),
        }

    def log_action(self, evidence_id: int, action: str, actor: str, result: str = "") -> None:
        if not self.conn.execute("SELECT 1 FROM evidence WHERE id=?", (evidence_id,)).fetchone():
            raise EvidenceError(f"No evidence {evidence_id}.")
        safe_result = _redact(result)
        self.conn.execute(
            "INSERT INTO analysis_actions(evidence_id, action, actor, at, result) VALUES (?,?,?,?,?)",
            (evidence_id, action, actor, _now(), safe_result),
        )
        self.conn.execute(
            "INSERT INTO custody_log(evidence_id, action, actor, at, detail) VALUES (?,?,?,?,?)",
            (evidence_id, f"analysis:{action}", actor, _now(), safe_result[:200]),
        )
        self.conn.commit()

    def verify_hash(self, evidence_id: int, actor: str) -> dict:
        row = self.conn.execute("SELECT * FROM evidence WHERE id=?", (evidence_id,)).fetchone()
        if not row:
            raise EvidenceError(f"No evidence {evidence_id}.")
        current = hash_file(row["path"])
        match = current == row["sha256"]
        self.log_action(
            evidence_id,
            "hash-verification",
            actor,
            "match" if match else f"MISMATCH: current sha256={current}",
        )
        return {
            "match": match,
            "recorded": row["sha256"],
            "current": current,
            "note": (
                "A hash match confirms content integrity since collection; it does NOT prove "
                "the authenticity of the collection process itself."
            ),
        }

    def extract_text(
        self, evidence_id: int, actor: str, *, max_bytes: int = 1_048_576, max_lines: int = 200
    ) -> dict:
        """Read-only bounded text extraction across supported forensic document formats."""
        row = self.conn.execute("SELECT * FROM evidence WHERE id=?", (evidence_id,)).fetchone()
        if not row:
            raise EvidenceError(f"No evidence {evidence_id}.")
        if isinstance(max_bytes, bool) or not isinstance(max_bytes, int) or max_bytes < 1:
            raise EvidenceError("max_bytes must be a positive integer")
        extracted = extract_document_lines(Path(row["path"]), max_bytes=max_bytes)
        redacted_lines = [_redact(line) for line in extracted.lines[:max_lines]]
        self.log_action(
            evidence_id,
            "text-extraction",
            actor,
            f"format={extracted.format}; supported={extracted.supported}; lines={len(extracted.lines)}",
        )
        return {
            "evidence_id": evidence_id,
            "path": row["path"],
            "format": extracted.format,
            "supported": extracted.supported,
            "total_lines": len(extracted.lines),
            "lines": redacted_lines,
            "warning": extracted.warning,
        }

    @staticmethod
    def _search_document(path: Path, needle: str, max_bytes: int) -> list[int]:
        extracted = extract_document_lines(path, max_bytes=max_bytes)
        if not extracted.supported:
            return []
        return [
            idx
            for idx, line in enumerate(extracted.lines, start=1)
            if needle in line.casefold()
        ]

    def search(self, query: str, *, max_bytes: int = 1_048_576) -> list[dict]:
        """Search stored paths/notes and bounded extracted document content; report locations, not raw secrets."""
        cleaned = query.strip() if isinstance(query, str) else ""
        if not cleaned:
            raise EvidenceError("search query must not be empty")
        if isinstance(max_bytes, bool) or not isinstance(max_bytes, int) or max_bytes < 1:
            raise EvidenceError("max_bytes must be a positive integer")
        needle = cleaned.casefold()
        rows = self.conn.execute("SELECT * FROM evidence ORDER BY id").fetchall()
        results = []
        for row in rows:
            item = dict(row)
            matches = []
            if needle in item["path"].casefold():
                matches.append({"field": "path"})
            if needle in (item.get("notes") or "").casefold():
                matches.append({"field": "notes"})
            line_numbers = self._search_document(Path(item["path"]), needle, max_bytes)
            if line_numbers:
                matches.append({"field": "content", "line_numbers": line_numbers})
            if matches:
                item["matches"] = matches
                results.append(item)
        return results

    def timeline(self) -> list[dict]:
        entries = []
        for r in self.conn.execute("SELECT * FROM custody_log ORDER BY at").fetchall():
            entries.append((r["at"], f"custody:{r['action']}", f"{r['actor']} — {r['detail']}"))
        return build_timeline(entries)

    def report(self, *, hmac_key_env: str | None = None) -> dict:
        evidence = [dict(r) for r in self.conn.execute("SELECT * FROM evidence ORDER BY id").fetchall()]
        actions = [dict(r) for r in self.conn.execute("SELECT * FROM analysis_actions ORDER BY at").fetchall()]
        payload = {
            "evidence": evidence,
            "actions": actions,
            "timeline": self.timeline(),
            "limitations": [
                "Timelines are derived from file metadata and recorded actions; timestamps can be "
                "altered and are not proof of chronology.",
                "Hash verification proves content integrity since collection only — NOT the "
                "authenticity of the collection process.",
                "A general-purpose tool does not satisfy forensic or legal admissibility requirements.",
            ],
        }
        if hmac_key_env:
            secret = os.environ.get(hmac_key_env, "")
            if not secret:
                raise EvidenceError(f"environment variable {hmac_key_env!r} is missing or empty")
            canonical = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
            payload["hmac_sha256"] = hmac.new(secret.encode("utf-8"), canonical, hashlib.sha256).hexdigest()
            payload["hmac_key_env"] = hmac_key_env
        return payload
