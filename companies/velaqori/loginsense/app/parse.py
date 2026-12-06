"""Event normalisation from supported auth-log formats (untrusted input)."""
from __future__ import annotations

import re
from dataclasses import dataclass
import json
from datetime import datetime


class ParseError(ValueError):
    pass


@dataclass
class AuthEvent:
    timestamp: datetime
    user: str
    src_ip: str
    outcome: str          # success | failure
    raw: str
    source: str = "sshd"   # sshd | sudo | app


ISO_LINE = re.compile(
    r"^(?P<ts>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})\S*\s+\S+\s+(?P<proc>sshd|sudo)(?:\[\d+\])?:\s+(?P<body>.*)$")
SYSLOG_LINE = re.compile(
    r"^(?P<ts>[A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\s+\S+\s+(?P<proc>sshd|sudo)(?:\[\d+\])?:\s+(?P<body>.*)$")
FAIL = re.compile(r"Failed (?:password|publickey) for (?:invalid user )?(?P<user>\S+) from (?P<ip>\S+)")
INVALID = re.compile(r"Invalid user (?P<user>\S+) from (?P<ip>\S+)")
SUCCESS = re.compile(r"Accepted (?:password|publickey) for (?P<user>\S+) from (?P<ip>\S+)")
SUDO_FAIL = re.compile(r"authentication failure;.*?\buser=(?P<user>\S+)|(?P<user2>\S+)\s*:\s*\d+ incorrect password attempt")
SUDO_OK = re.compile(r"^(?P<user>\S+)\s*:\s*TTY=\S+\s*;.*COMMAND=")
LOCAL = "local"
_MAX_LINE = 4096     # untrusted input: very long lines are unrecognised, not parsed


def _syslog_ts(raw: str, year: int | None) -> datetime | None:
    if year is None:
        return None
    try:
        return datetime.strptime(f"{year} {' '.join(raw.split())}", "%Y %b %d %H:%M:%S")
    except ValueError:
        return None


def _parse_json_line(line: str) -> AuthEvent | None:
    if not line.startswith("{"):
        return None
    try:
        d = json.loads(line)
        outcome = str(d["outcome"]).lower()
        if outcome not in ("success", "failure"):
            return None
        return AuthEvent(datetime.fromisoformat(str(d["ts"]).replace("Z", "+00:00")).replace(tzinfo=None),
                         str(d["user"])[:128], str(d.get("ip") or LOCAL)[:64], outcome, line, "app")
    except (KeyError, ValueError, TypeError):
        return None


def parse_line(line: str, default_year: int | None = None) -> AuthEvent | None:
    line = line.strip()
    if not line or len(line) > _MAX_LINE:
        return None
    ev = _parse_json_line(line)
    if ev:
        return ev
    m = ISO_LINE.match(line)
    if m:
        try:
            ts = datetime.fromisoformat(m.group("ts"))
        except ValueError:
            return None
    else:
        m = SYSLOG_LINE.match(line)
        ts = _syslog_ts(m.group("ts"), default_year) if m else None
        if not m or ts is None:
            return None
    body, proc = m.group("body"), m.group("proc")
    if proc == "sudo":
        f = SUDO_FAIL.search(body)
        if f:
            return AuthEvent(ts, f.group("user") or f.group("user2"), LOCAL, "failure", line, "sudo")
        ok = SUDO_OK.match(body)
        return AuthEvent(ts, ok.group("user"), LOCAL, "success", line, "sudo") if ok else None
    for rx, outcome in ((FAIL, "failure"), (INVALID, "failure"), (SUCCESS, "success")):
        hit = rx.search(body)
        if hit:
            return AuthEvent(ts, hit.group("user"), hit.group("ip"), outcome, line, "sshd")
    return None


@dataclass
class ParseStats:
    lines: int = 0
    recognised: int = 0

    @property
    def unrecognised(self) -> int:
        return self.lines - self.recognised


def parse_log_stats(text: str, default_year: int | None = None) -> tuple[list[AuthEvent], ParseStats]:
    """Untrusted input: unmatched lines never crash parsing, but they are COUNTED so a log we cannot
    read is distinguishable from a log with nothing suspicious in it."""
    events: list[AuthEvent] = []
    stats = ParseStats()
    for line in text.splitlines():
        if not line.strip():
            continue
        stats.lines += 1
        ev = parse_line(line, default_year)
        if ev is not None:
            events.append(ev)
            stats.recognised += 1
    return events, stats


def parse_log(text: str, default_year: int | None = None) -> list[AuthEvent]:
    return parse_log_stats(text, default_year)[0]
