"""Rule matching and bounded cross-source event correlation.

A match is a triage suggestion for an analyst, NOT proof of malicious activity.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import json

from .models import Event, Rule


@dataclass
class Match:
    rule_id: int
    rule_name: str
    event_id: int
    severity: str


CORRELATION_RULE_NAME = "Cross-source indicator correlation"
CORRELATION_WINDOW = timedelta(minutes=30)
MATCH_NOTE = "Rule match = triage suggestion for review; not proof of malicious activity."


def event_matches(rule: Rule, event: Event) -> bool:
    if rule.enabled != "yes":
        return False
    if rule.category_match and rule.category_match != event.category:
        return False
    if rule.summary_contains and rule.summary_contains.lower() not in event.summary.lower():
        return False
    return bool(rule.category_match or rule.summary_contains)


def _source_name(event: Event) -> str:
    try:
        raw = json.loads(event.raw_json or "{}")
    except (TypeError, json.JSONDecodeError):
        return ""
    if not isinstance(raw, dict):
        return ""
    for key in ("source", "source_system", "provider"):
        value = raw.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip().casefold()
    return ""


def _event_time(event: Event) -> datetime | None:
    try:
        value = datetime.fromisoformat(event.occurred_at.replace("Z", "+00:00"))
    except (AttributeError, TypeError, ValueError):
        return None
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def cross_source_matches(
    rule: Rule,
    events: list[Event],
    *,
    window: timedelta = CORRELATION_WINDOW,
    minimum_sources: int = 2,
) -> list[Match]:
    """Correlate the same indicator across distinct named sources within a bounded window.

    Source identity is read only from raw_json.source/source_system/provider.
    Events without a source, indicator, parseable timestamp or persisted ID are ignored.
    """
    if rule.enabled != "yes" or minimum_sources < 2 or window <= timedelta(0):
        return []

    groups: dict[str, list[tuple[datetime, Event, str]]] = {}
    for event in events:
        indicator = (event.source_ip or "").strip().casefold()
        source = _source_name(event)
        occurred = _event_time(event)
        if not indicator or not source or occurred is None or event.id is None:
            continue
        groups.setdefault(indicator, []).append((occurred, event, source))

    matched_events: dict[int, Event] = {}
    for observations in groups.values():
        observations.sort(key=lambda item: item[0])
        for index, (start, _, _) in enumerate(observations):
            cluster = []
            for observation in observations[index:]:
                if observation[0] - start > window:
                    break
                cluster.append(observation)
            if len({item[2] for item in cluster}) >= minimum_sources:
                for _, event, _ in cluster:
                    matched_events[event.id] = event

    return [
        Match(rule_id=rule.id, rule_name=rule.name, event_id=event_id, severity=rule.severity)
        for event_id in sorted(matched_events)
    ]


def evaluate(rules: list[Rule], events: list[Event]) -> list[Match]:
    matches: list[Match] = []
    for rule in rules:
        if rule.name == CORRELATION_RULE_NAME:
            matches.extend(cross_source_matches(rule, events))
            continue
        for event in events:
            if event_matches(rule, event):
                matches.append(Match(rule_id=rule.id, rule_name=rule.name, event_id=event.id, severity=rule.severity))
    return matches
