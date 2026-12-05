"""Rule matching + alert conversion tests (matches are labelled triage suggestions)."""
from app import rules as rule_engine
from app.models import Event, Rule


def make_rule(**kw):
    base = {"name": "R", "description": "", "category_match": "", "summary_contains": "", "severity": "medium", "enabled": "yes"}
    base.update(kw)
    rule = Rule(**base)
    return rule


def make_event(**kw):
    base = {"uid": "u", "occurred_at": "t", "source_ip": "", "category": "generic", "summary": "", "severity": "low", "raw_json": "{}"}
    base.update(kw)
    return Event(**base)


def test_matching_semantics():
    rule = make_rule(category_match="auth", summary_contains="failed")
    assert rule_engine.event_matches(rule, make_event(category="auth", summary="Failed sign-in"))
    assert not rule_engine.event_matches(rule, make_event(category="network", summary="Failed sign-in"))
    assert not rule_engine.event_matches(rule, make_event(category="auth", summary="success"))
    disabled = make_rule(category_match="auth", enabled="no")
    assert not rule_engine.event_matches(disabled, make_event(category="auth", summary="x"))
    empty = make_rule()
    assert not rule_engine.event_matches(empty, make_event(summary="x"))


def test_evaluate_creates_no_duplicates_and_labels_note(admin, scenario):
    first = admin.post("/api/rules/evaluate").json()
    assert first["created"] >= 1
    assert "not proof" in first["note"]
    second = admin.post("/api/rules/evaluate").json()
    assert second["created"] == 0  # no duplicate alerts

    alerts = admin.get("/api/alerts").json()
    assert alerts and alerts[0]["status"] == "open"
    assert "triage suggestion" in alerts[0]["note"]


def test_alert_convert_creates_incident_with_linked_event(admin, scenario):
    admin.post("/api/rules/evaluate")
    alerts = admin.get("/api/alerts").json()
    alert = alerts[0]
    result = admin.post(f"/api/alerts/{alert['id']}/convert").json()
    detail = admin.get(f"/api/incidents/{result['id']}").json()
    assert detail["status"] == "new"
    assert detail["events"] and detail["events"][0]["id"] == alert["event"]["id"]
    assert "not proof of an attack" in detail["description"]

    again = admin.post(f"/api/alerts/{alert['id']}/convert")
    assert again.status_code == 400  # only open alerts convert


def test_alert_dismiss(admin, scenario):
    admin.post("/api/rules/evaluate")
    alert = admin.get("/api/alerts").json()[0]
    admin.patch(f"/api/alerts/{alert['id']}", json={"note": "dismiss"})
    assert admin.get("/api/alerts", params={"status": "dismissed"}).json()[0]["id"] == alert["id"]


def test_cross_source_correlation_requires_same_indicator_and_distinct_sources():
    rule = make_rule(
        name=rule_engine.CORRELATION_RULE_NAME,
        severity="high",
    )
    rule.id = 99
    first = make_event(
        id=1,
        source_ip="203.0.113.44",
        occurred_at="2026-10-21T08:00:00Z",
        raw_json='{"source": "identity-provider"}',
    )
    second = make_event(
        id=2,
        source_ip="203.0.113.44",
        occurred_at="2026-10-21T08:20:00Z",
        raw_json='{"source": "endpoint-agent"}',
    )

    matches = rule_engine.evaluate([rule], [first, second])

    assert {match.event_id for match in matches} == {1, 2}
    assert all(match.rule_name == rule_engine.CORRELATION_RULE_NAME for match in matches)


def test_cross_source_correlation_ignores_same_source_and_out_of_window_events():
    rule = make_rule(name=rule_engine.CORRELATION_RULE_NAME)
    rule.id = 100
    same_source = [
        make_event(id=1, source_ip="203.0.113.44", occurred_at="2026-10-21T08:00:00Z",
                   raw_json='{"source": "identity-provider"}'),
        make_event(id=2, source_ip="203.0.113.44", occurred_at="2026-10-21T08:10:00Z",
                   raw_json='{"source": "identity-provider"}'),
    ]
    outside_window = [
        make_event(id=3, source_ip="203.0.113.55", occurred_at="2026-10-21T08:00:00Z",
                   raw_json='{"source": "identity-provider"}'),
        make_event(id=4, source_ip="203.0.113.55", occurred_at="2026-10-21T08:45:00Z",
                   raw_json='{"source": "endpoint-agent"}'),
    ]

    assert rule_engine.evaluate([rule], same_source) == []
    assert rule_engine.evaluate([rule], outside_window) == []


def test_configurable_correlation_rule_confidence_redaction_and_timeline(admin):
    # Create configurable 3-source correlation rule with 10-minute window
    created = admin.post(
        "/api/rules",
        json={
            "name": "High-confidence 3-source correlation",
            "description": "Require 3 distinct telemetry sources within 10 minutes.",
            "rule_type": "correlation",
            "window_minutes": 10,
            "min_sources": 3,
            "severity": "critical",
            "confidence": "medium",
        },
    )
    assert created.status_code == 200
    rule_id = created.json()["id"]

    # Ingest 3 events out of chronological order, including a synthetic secret token
    e_late = admin.post(
        "/api/events",
        json={
            "occurred_at": "2026-11-01T12:08:00Z",
            "source_ip": "198.51.100.77",
            "category": "network",
            "summary": "Outbound beacon observed token=SYNTHETIC-SECRET-TOKEN-123",
            "severity": "high",
            "raw": {"source": "firewall", "api_key": "SYNTHETIC-API-KEY-456"},
        },
    ).json()
    e_early = admin.post(
        "/api/events",
        json={
            "occurred_at": "2026-11-01T12:01:00Z",
            "source_ip": "198.51.100.77",
            "category": "auth",
            "summary": "Suspicious login",
            "severity": "medium",
            "raw": {"source": "idp"},
        },
    ).json()
    e_mid = admin.post(
        "/api/events",
        json={
            "occurred_at": "2026-11-01T12:04:00Z",
            "source_ip": "198.51.100.77",
            "category": "endpoint",
            "summary": "Suspicious child process",
            "severity": "high",
            "raw": {"source": "edr"},
        },
    ).json()

    assert "SYNTHETIC-SECRET-TOKEN-123" not in e_late["summary"]
    assert "[REDACTED]" in e_late["summary"]

    admin.post("/api/rules/evaluate")
    alerts = [a for a in admin.get("/api/alerts").json() if a["rule_name"] == "High-confidence 3-source correlation"]
    assert len(alerts) == 3
    assert all(a["confidence"] == "high" for a in alerts)
    assert admin.delete(f"/api/rules/{rule_id}").status_code == 409

    inc = admin.post(
        "/api/incidents",
        json={
            "title": "Timeline order verification",
            "severity": "high",
            "event_ids": [e_late["id"], e_early["id"], e_mid["id"]],
        },
    ).json()
    report = admin.get(f"/api/incidents/{inc['id']}/report.json").json()
    timeline_ids = [ev["id"] for ev in report["incident"]["timeline"]]
    assert timeline_ids == [e_early["id"], e_mid["id"], e_late["id"]]
