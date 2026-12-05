"""Rule matching, configurable cross-source event correlation, and confidence scoring.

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
    confidence: str = "medium"


CORRELATION_RULE_NAME = "Cross-source indicator correlation"
CORRELATION_WINDOW = timedelta(minutes=30)
MATCH_NOTE = "Rule match = triage suggestion for review; not proof of malicious activity."


def event_matches(rule: Rule, event: Event) -> bool:
    if rule.enabled != "yes":
        return False
    if rule.category_match and rule.category_match.lower() != event.category.lower():
        return False
    if rule.summary_contains and rule.summary_contains.lower() not in event.summary.lower():
        return False
    return bool(rule.category_match or rule.summary_contains)


def _pattern_confidence(rule: Rule) -> str:
    configured = getattr(rule, "confidence", None) or ""
    if configured in ("low", "medium", "high"):
        if rule.category_match and rule.summary_contains:
            return configured
        return "low" if configured == "medium" else configured
    return "medium" if (rule.category_match and rule.summary_contains) else "low"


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


def _is_correlation_rule(rule: Rule) -> bool:
    return getattr(rule, "rule_type", "pattern") == "correlation" or rule.name == CORRELATION_RULE_NAME


def cross_source_matches(
    rule: Rule,
    events: list[Event],
    *,
    window: timedelta | None = None,
    minimum_sources: int | None = None,
) -> list[Match]:
    """Correlate the same indicator across distinct named sources within a configurable window.

    Source identity is read only from raw_json.source/source_system/provider.
    Events without a source, indicator, parseable timestamp, or persisted ID are ignored.
    """
    effective_window = (
        window
        if window is not None
        else timedelta(minutes=int(getattr(rule, "window_minutes", 0) or 30))
    )
    effective_min_sources = (
        minimum_sources
        if minimum_sources is not None
        else int(getattr(rule, "min_sources", 0) or 2)
    )
    if rule.enabled != "yes" or effective_min_sources < 2 or effective_window <= timedelta(0):
        return []

    groups: dict[str, list[tuple[datetime, Event, str]]] = {}
    for event in events:
        if rule.category_match and rule.category_match.lower() != event.category.lower():
            continue
        if rule.summary_contains and rule.summary_contains.lower() not in event.summary.lower():
            continue
        indicator = (event.source_ip or "").strip().casefold()
        source = _source_name(event)
        occurred = _event_time(event)
        if not indicator or not source or occurred is None or event.id is None:
            continue
        groups.setdefault(indicator, []).append((occurred, event, source))

    matched_confidence: dict[int, str] = {}
    base_confidence = getattr(rule, "confidence", "medium") or "medium"
    if base_confidence not in ("low", "medium", "high"):
        base_confidence = "medium"

    rank = {"low": 1, "medium": 2, "high": 3}
    for observations in groups.values():
        observations.sort(key=lambda item: item[0])
        for index, (start, _, _) in enumerate(observations):
            cluster = []
            for observation in observations[index:]:
                if observation[0] - start > effective_window:
                    break
                cluster.append(observation)
            distinct_sources = len({item[2] for item in cluster})
            if distinct_sources >= effective_min_sources:
                conf = "high" if distinct_sources >= 3 else base_confidence
                for _, event, _ in cluster:
                    prev = matched_confidence.get(event.id)
                    if prev is None or rank[conf] > rank[prev]:
                        matched_confidence[event.id] = conf

    return [
        Match(
            rule_id=rule.id,
            rule_name=rule.name,
            event_id=event_id,
            severity=rule.severity,
            confidence=matched_confidence[event_id],
        )
        for event_id in sorted(matched_confidence)
    ]


def evaluate(rules: list[Rule], events: list[Event]) -> list[Match]:
    matches: list[Match] = []
    for rule in rules:
        if _is_correlation_rule(rule):
            matches.extend(cross_source_matches(rule, events))
            continue
        conf = _pattern_confidence(rule)
        for event in events:
            if event_matches(rule, event):
                matches.append(
                    Match(
                        rule_id=rule.id,
                        rule_name=rule.name,
                        event_id=event.id,
                        severity=rule.severity,
                        confidence=conf,
                    )
                )
    return matches
