import pytest

from .conftest import register


def test_security_headers(client):
    r = client.get("/api/health")
    assert "frame-ancestors 'none'" in r.headers["content-security-policy"]
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    assert r.headers["referrer-policy"] == "no-referrer"


def test_login_rate_limiting(authed_client, app_env):
    from fastapi.testclient import TestClient
    c = TestClient(app_env)
    for _ in range(5):
        assert c.post("/api/auth/login", json={"email": "player@example.com", "password": "wrong-pass"}).status_code == 401
    blocked = c.post("/api/auth/login", json={"email": "player@example.com", "password": "strong-pass-1"})
    assert blocked.status_code == 429
    # another account is unaffected
    register(app_env, "third@example.com")


def test_successful_login_clears_failures(authed_client, app_env):
    from fastapi.testclient import TestClient
    c = TestClient(app_env)
    for _ in range(3):
        c.post("/api/auth/login", json={"email": "player@example.com", "password": "bad-bad-bad"})
    assert c.post("/api/auth/login", json={"email": "player@example.com", "password": "strong-pass-1"}).status_code == 200
    for _ in range(4):
        c.post("/api/auth/login", json={"email": "player@example.com", "password": "bad-bad-bad"})
    assert c.post("/api/auth/login", json={"email": "player@example.com", "password": "strong-pass-1"}).status_code == 200


PGN = "1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0"


def test_profile_daily_provenance(authed_client):
    p = authed_client.get("/api/profile").json()
    assert p["mistake_total"] == 0 and p["recommendations"] == [] and "invented" in p["note"]
    d = authed_client.get("/api/session/daily").json()
    assert d["items"] and len(d["items"]) <= 10
    prov = authed_client.get("/api/provenance").json()
    assert any(s["license"] == "CC0-1.0" for s in prov["sources"])


def test_profile_reflects_mistakes_privately(authed_client, second_client, app_env):
    gid = authed_client.post("/api/games", json={"pgn_text": PGN}).json()["id"]
    from app import database
    from app.models import Mistake
    db = database.SessionLocal()
    uid = authed_client.get("/api/auth/me").json()["id"]
    db.add(Mistake(user_id=uid, game_id=gid, ply=3, san="Qh5", classification="mistake", eval_drop_cp=150, phase="opening", category="opening"))
    db.commit()
    db.close()
    p = authed_client.get("/api/profile").json()
    assert p["by_phase_and_category"]["opening"]["opening"] == 1
    assert p["recommendations"][0]["module"] == "openings"
    assert second_client.get("/api/profile").json()["mistake_total"] == 0


def test_export_and_delete(authed_client, second_client):
    authed_client.post("/api/games", json={"pgn_text": PGN})
    ex = authed_client.get("/api/me/export").json()
    assert len(ex["games"]) == 1 and "password" not in str(ex).lower().replace("no password hash", "")
    assert len(second_client.get("/api/me/export").json()["games"]) == 0
    assert authed_client.post("/api/me/delete", json={"password": "nope-nope"}).status_code == 403
    assert authed_client.post("/api/me/delete", json={"password": "strong-pass-1"}).json()["deleted"]
    assert authed_client.get("/api/auth/me").status_code == 401
    assert second_client.get("/api/auth/me").status_code == 200  # other accounts untouched


def test_idor_across_modules(authed_client, second_client):
    gid = authed_client.post("/api/games", json={"pgn_text": PGN}).json()["id"]
    for path in (f"/api/games/{gid}", f"/api/games/{gid}/report.json", f"/api/games/{gid}/opening"):
        assert second_client.get(path).status_code in (404, 400)
    assert second_client.post(f"/api/games/{gid}/analyze").status_code == 404
    assert second_client.delete(f"/api/games/{gid}").status_code == 404
