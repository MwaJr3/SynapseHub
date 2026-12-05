"""AuthGate tests: policy, hashing, lockout, MFA (+replay, recovery), CSRF, XSS, roles, audit, sessions."""
from __future__ import annotations

import hashlib
import re

import pyotp
from fastapi.testclient import TestClient

import app.main as main
from app.passwords import check_password
from app.security import RateLimiter, security_headers
from app.store import Store, hash_password, verify_password

PW = "Str0ng!Passw0rd"


def fresh_client(tmp_path):
    main.store = Store(str(tmp_path / "auth.db"))
    main.login_limiter = RateLimiter(max_per_window=500, window_seconds=60)
    return TestClient(main.app)


def csrf(c, path):
    html = c.get(path).text
    return re.search(r"name='csrf' type='hidden' value='([^']+)'", html).group(1)


def post(c, path, data, form_path=None):
    data = dict(data)
    data["csrf"] = csrf(c, form_path or path)
    return c.post(path, data=data, follow_redirects=False)


def register(c, name, pw=PW):
    return post(c, "/register", {"username": name, "password": pw})


def login(c, name, pw=PW, otp=""):
    return post(c, "/login", {"username": name, "password": pw, "otp": otp})


def test_password_policy():
    assert any("at least 12" in p for p in check_password("Ab1!x"))
    assert any("uppercase" in p for p in check_password("alllowercase1!"))
    assert any("common-password" in p for p in check_password("password1"))
    assert any("username" in p for p in check_password("alice-Alice-123!", "alice"))
    assert check_password(PW, "bob") == []


def test_scrypt_round_trip_and_unique_salts():
    h, salt = hash_password(PW)
    assert h.startswith("scrypt$") and verify_password(PW, h, salt)
    assert not verify_password("wrong", h, salt)
    assert hash_password(PW)[1] != salt


def test_legacy_pbkdf2_verifies_and_is_upgraded(tmp_path):
    c = fresh_client(tmp_path)
    salt = "00" * 16
    legacy = hashlib.pbkdf2_hmac("sha256", PW.encode(), bytes.fromhex(salt), 200_000).hex()
    main.store.conn.execute("INSERT INTO users(username,password_hash,salt,role,created_at) VALUES ('old',?,?,'user','x')", (legacy, salt))
    main.store.conn.commit()
    assert login(c, "old").status_code == 303
    assert main.store.get_user("old")["password_hash"].startswith("scrypt$")


def test_register_and_generic_login_error(tmp_path):
    c = fresh_client(tmp_path)
    assert "created" in register(c, "alice").text
    bad_user = login(c, "nosuch")
    bad_pass = login(c, "alice", "WrongPassw0rd!")
    assert bad_user.text == bad_pass.text and "nosuch" not in bad_user.text


def test_username_is_validated_and_output_escaped(tmp_path):
    c = fresh_client(tmp_path)
    r = register(c, "<script>alert(1)</script>")
    assert "Rejected" in r.text and "<script>alert" not in r.text
    main.store.create_user("ok.user", PW)
    main.store.conn.execute("UPDATE users SET username=? WHERE username='ok.user'", ("<img src=x onerror=1>",))
    main.store.conn.commit()
    c.cookies.clear()
    main.store.conn.execute("UPDATE users SET role='admin' WHERE username=?", ("<img src=x onerror=1>",))
    main.store.conn.commit()
    login(c, "<img src=x onerror=1>")
    page = c.get("/admin").text
    assert "<img src=x" not in page and "&lt;img src=x" in page


def test_csrf_required_on_every_post(tmp_path):
    c = fresh_client(tmp_path)
    assert c.post("/register", data={"username": "eve", "password": PW}).status_code == 403
    assert c.post("/login", data={"username": "eve", "password": PW}).status_code == 403
    register(c, "frank"); login(c, "frank")
    for path in ("/logout", "/mfa/enable", "/mfa/disable", "/password"):
        assert c.post(path, data={"csrf": "wrong"}).status_code == 403, path
    assert c.get("/profile").status_code == 200  # still signed in: forged logout failed


def test_account_lockout(tmp_path):
    c = fresh_client(tmp_path)
    main.store.max_attempts = 3
    register(c, "bob")
    for _ in range(3):
        login(c, "bob", "WrongPassw0rd!")
    assert main.store.is_locked("bob")
    assert "failed" in login(c, "bob").text.lower()


def test_mfa_flow_replay_and_recovery(tmp_path):
    c = fresh_client(tmp_path)
    register(c, "carol"); login(c, "carol")
    profile = c.get("/profile").text
    secret = re.search(r"app: <code>([A-Z2-7]+)</code>", profile).group(1)
    sealed = re.search(r"name='pending' type='hidden' value='([^']+)'", profile).group(1)
    r = post(c, "/mfa/enable", {"pending": sealed, "code": pyotp.TOTP(secret).now()}, "/profile")
    assert "MFA enabled" in r.text
    codes = re.findall(r"<code>([0-9a-f]{5}-[0-9a-f]{5})</code>", r.text)
    assert len(codes) == 8
    row = main.store.get_user("carol")
    assert secret not in row["mfa_secret"] and row["mfa_secret"].startswith("enc:")  # encrypted at rest
    c.cookies.clear()
    assert "failed" in login(c, "carol").text.lower()                  # missing OTP
    # replay: the code consumed during enable cannot be reused in the same step
    assert "failed" in login(c, "carol", otp=pyotp.TOTP(secret).now()).text.lower()
    # recovery code works once
    assert login(c, "carol", otp=codes[0]).status_code == 303
    c.cookies.clear()
    assert "failed" in login(c, "carol", otp=codes[0]).text.lower()


def test_totp_replay_guard_unit(tmp_path):
    s = Store(str(tmp_path / "t.db"))
    secret = pyotp.random_base32()
    uid = s.create_user("dan", PW, mfa_secret=secret)
    code = pyotp.TOTP(secret).now()
    assert s.verify_totp(s.get_user_by_id(uid), code) is True
    assert s.verify_totp(s.get_user_by_id(uid), code) is False


def test_role_enforcement_and_admin_controls(tmp_path):
    c = fresh_client(tmp_path)
    main.store.create_user("admin1", PW, role="admin")
    main.store.create_user("user1", PW)
    login(c, "user1")
    assert c.get("/admin").status_code == 403
    assert post(c, "/admin/role", {"user_id": 1, "role": "admin"}, "/profile").status_code == 403
    c.cookies.clear()
    login(c, "admin1")
    assert "admin1" in c.get("/admin").text
    uid = main.store.get_user("user1")["id"]
    post(c, "/admin/role", {"user_id": uid, "role": "admin"}, "/admin")
    assert main.store.get_user("user1")["role"] == "admin"
    me = main.store.get_user("admin1")["id"]
    post(c, "/admin/role", {"user_id": me, "role": "user"}, "/admin")      # self-demotion refused
    assert main.store.get_user("admin1")["role"] == "admin"
    r = post(c, "/admin/reset", {"user_id": uid}, "/admin")
    assert "reset?token=" in r.headers["location"] or "reset%3Ftoken%3D" in r.headers["location"]


def test_admin_unlock_and_revoke(tmp_path):
    c = fresh_client(tmp_path)
    main.store.max_attempts = 2
    main.store.create_user("admin1", PW, role="admin")
    main.store.create_user("vic", PW)
    for _ in range(2):
        login(c, "vic", "WrongPassw0rd!")
    assert main.store.is_locked("vic")
    c.cookies.clear(); login(c, "admin1")
    post(c, "/admin/unlock", {"user_id": main.store.get_user("vic")["id"]}, "/admin")
    assert not main.store.is_locked("vic")


def test_password_change_revokes_other_sessions(tmp_path):
    c1, c2 = fresh_client(tmp_path), TestClient(main.app)
    register(c1, "gina"); login(c1, "gina"); login(c2, "gina")
    assert c2.get("/profile", follow_redirects=False).status_code == 200
    r = post(c1, "/password", {"current": PW, "new": "N3w!Passw0rd-xyz"})
    assert "Password changed" in r.text
    assert c2.get("/profile", follow_redirects=False).status_code == 303   # other session gone
    assert c1.get("/profile", follow_redirects=False).status_code == 200
    assert main.store.recent_audit()[0]["event"] == "password_changed"


def test_reset_token_single_use(tmp_path):
    c = fresh_client(tmp_path)
    uid = main.store.create_user("hal", PW)
    token = main.store.issue_reset_token(uid)
    assert main.store.consume_reset_token("bogus") is None
    assert main.store.consume_reset_token(token) == uid
    assert main.store.consume_reset_token(token) is None
    t2 = main.store.issue_reset_token(uid)
    r = post(c, "/reset", {"token": t2, "new": "weak"}, "/reset")
    assert r.status_code == 400
    r = post(c, "/reset", {"token": t2, "new": "Fresh!Passw0rd-9"}, "/reset")
    assert "Password updated" in r.text and login(c, "hal", "Fresh!Passw0rd-9").status_code == 303


def test_session_rotation_and_cookie_flags(tmp_path):
    c = fresh_client(tmp_path)
    register(c, "ivy")
    r = login(c, "ivy")
    cookie = r.headers.get("set-cookie", "")
    assert "HttpOnly" in cookie and "SameSite=strict" in cookie
    first = c.cookies.get("ag_session")
    login(c, "ivy")
    assert c.cookies.get("ag_session") != first
    assert main.store.get_session(first) is None


def test_sessions_stored_hashed(tmp_path):
    c = fresh_client(tmp_path)
    register(c, "jo"); login(c, "jo")
    token = c.cookies.get("ag_session")
    assert main.store.conn.execute("SELECT 1 FROM sessions WHERE token=?", (token,)).fetchone() is None


def test_idle_session_expires(tmp_path):
    c = fresh_client(tmp_path)
    register(c, "kim"); login(c, "kim")
    main.store.conn.execute("UPDATE sessions SET last_seen='2000-01-01T00:00:00+00:00'")
    main.store.conn.commit()
    assert c.get("/profile", follow_redirects=False).status_code == 303


def test_audit_trail(tmp_path):
    c = fresh_client(tmp_path)
    register(c, "lee"); login(c, "lee", "WrongPassw0rd!"); login(c, "lee")
    events = [a["event"] for a in main.store.recent_audit()]
    assert {"register", "login_failed", "login_ok"} <= set(events)
    assert all("Passw0rd" not in (a["detail"] or "") for a in main.store.recent_audit())


def test_rate_limiter_bounded_and_fails_closed():
    rl = RateLimiter(max_per_window=2, window_seconds=60, max_keys=3)
    assert rl.allow("a") and rl.allow("a") and not rl.allow("a")
    rl.allow("b"); rl.allow("c")
    assert rl.allow("d") is False  # cap reached within the window: fail closed


def test_login_rate_limit_429(tmp_path):
    c = fresh_client(tmp_path)
    main.login_limiter = RateLimiter(max_per_window=2, window_seconds=60)
    codes = [login(c, "mal", "x").status_code for _ in range(4)]
    assert codes[-1] == 429


def test_security_headers():
    h = security_headers(include_hsts=False)
    assert "Strict-Transport-Security" not in h and "frame-ancestors 'none'" in h["Content-Security-Policy"]
    assert "Strict-Transport-Security" in security_headers(include_hsts=True)


def test_headers_on_responses(tmp_path):
    c = fresh_client(tmp_path)
    r = c.get("/login")
    assert r.headers["X-Frame-Options"] == "DENY" and r.headers["X-Content-Type-Options"] == "nosniff"
