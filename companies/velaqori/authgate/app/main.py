"""FastAPI dashboard: register/login, TOTP MFA + recovery codes, CSRF, audit log, admin controls."""
from __future__ import annotations

import html
import os
import re
import secrets

import pyotp
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse

from app.passwords import check_password
from app.security import RateLimiter, csrf_ok, security_headers
from app.store import Store, hash_password, verify_password

app = FastAPI(title="AuthGate", docs_url=None, redoc_url=None)
store = Store(os.environ.get("AUTHGATE_DB", "authgate.db"))
login_limiter = RateLimiter(max_per_window=10, window_seconds=60)

PAGE = """<!doctype html><html><head><meta charset="utf-8"><title>{title} · AuthGate</title>
<style>
label{{display:block;margin:.35rem 0;font-size:.9rem}}label>input,label>select,label>textarea{{display:block;width:100%;margin-top:.15rem;box-sizing:border-box}}
:focus-visible{{outline:2px solid #14213d;outline-offset:2px}}
body{{font-family:system-ui,sans-serif;max-width:44rem;margin:2rem auto;padding:0 1rem;color:#14213d}}
form{{display:grid;gap:.6rem;max-width:22rem}}input,button{{padding:.55rem;border:1px solid #b8c1ec;border-radius:6px}}
button{{background:#14213d;color:#fff;border:0;cursor:pointer}}.err{{color:#c1121f}}.ok{{color:#2a9d8f}}
table{{width:100%;border-collapse:collapse}}td,th{{border:1px solid #dfe7ff;padding:.45rem;text-align:left}}
.flash{{background:#fff3cd;padding:.6rem;border-radius:6px}}code{{background:#f1f3f9;padding:.15rem .35rem;border-radius:4px}}</style>
</head><body><header><strong><a href="/" style="color:#14213d;text-decoration:none">AuthGate</a></strong>
 · demo dashboard</header><main>{body}</main>
<footer style="margin-top:2rem;font-size:.85rem;color:#5c6473">Security headers (CSP, frame deny, nosniff, no-referrer)
are set on every response. Passwords are stored with scrypt (per-user salts); MFA secrets are encrypted at rest.
Generic login errors avoid username enumeration. HSTS requires HTTPS — see README.</footer></body></html>"""


USERNAME_RE = re.compile(r"^[A-Za-z0-9_.-]{3,32}$")
SECURE_COOKIES = os.environ.get("AUTHGATE_INSECURE_COOKIES") != "1"
HSTS = os.environ.get("AUTHGATE_HSTS") == "1"
_DUMMY_HASH, _DUMMY_SALT = hash_password("dummy-password-for-timing")
esc = html.escape


def page(title: str, body: str, status: int = 200) -> HTMLResponse:
    return HTMLResponse(PAGE.format(title=esc(title), body=body, iters=""), status_code=status,
                        headers=security_headers(HSTS))


@app.middleware("http")
async def add_headers(request: Request, call_next):
    anon = request.cookies.get("ag_anon")
    if not anon:
        anon = secrets.token_urlsafe(24)
        request.state.anon_new = anon
    request.state.anon = anon
    response = await call_next(request)
    for k, v in security_headers(HSTS).items():
        response.headers.setdefault(k, v)
    if getattr(request.state, "anon_new", None):
        response.set_cookie("ag_anon", anon, httponly=True, samesite="strict", secure=SECURE_COOKIES, max_age=86400)
    return response


def _current(request: Request):
    token = request.cookies.get("ag_session", "")
    session = store.get_session(token) if token else None
    if session is None:
        return None, None, token
    return store.get_user_by_id(session["user_id"]), session, token


def _token(request: Request, session) -> str:
    return session["csrf"] if session is not None else request.state.anon


def _hidden(request: Request, session) -> str:
    return f"<input name='csrf' type='hidden' value='{esc(_token(request, session))}'>"


async def _form(request: Request, session):
    """Parse a POST form and enforce CSRF. Returns (form, error_response)."""
    form = await request.form()
    if not csrf_ok(_token(request, session), str(form.get("csrf", ""))):
        store.audit("csrf_rejected", ip=_ip(request), target=request.url.path)
        return None, page("error", "<p class='err'>Request rejected (CSRF check failed). Reload the page and try again.</p>", 403)
    return form, None


def _ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def _set_session(response, token: str) -> None:
    response.set_cookie("ag_session", token, httponly=True, samesite="strict", secure=SECURE_COOKIES, max_age=8 * 3600)


@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    user, session, _ = _current(request)
    if user is None:
        return page("home", "<h1>AuthGate</h1><p>Authentication &amp; authorization demo.</p>"
                    "<p><a href='/login'>Sign in</a> · <a href='/register'>Register</a> · <a href='/api/health'>/api/health</a></p>")
    admin = " · <a href='/admin'>Admin</a>" if user["role"] == "admin" else ""
    return page("home", f"<h1>Hello, {esc(user['username'])}</h1><p>Role: <code>{esc(user['role'])}</code>{admin}</p>"
                "<p><a href='/profile'>Profile &amp; MFA</a> · <a href='/password'>Change password</a> · "
                f"<form method='post' action='/logout' style='display:inline'>{_hidden(request, session)}<button>Sign out</button></form></p>")


@app.get("/register", response_class=HTMLResponse)
async def register_form(request: Request):
    return page("register", "<h1>Register</h1><form method='post' action='/register'>"
                "<label>Username<input name='username' placeholder='username' autocomplete='username' required></label>"
                "<label>Password<input name='password' type='password' autocomplete='new-password' placeholder='password' required></label>"
                + _hidden(request, None) + "<button>Create account</button></form>"
                "<p>Policy: ≥12 chars with upper, lower, digit, symbol; username 3–32 chars (letters, digits, <code>_.-</code>); no common passwords.</p>")


@app.post("/register")
async def register(request: Request):
    form, err = await _form(request, None)
    if err:
        return err
    username = str(form.get("username", "")).strip()
    password = str(form.get("password", ""))
    ip = _ip(request)
    if not login_limiter.allow(f"reg:{ip}"):
        return page("register", "<p class='err'>Too many attempts. Try again later.</p>", 429)
    problems = check_password(password, username)
    if not USERNAME_RE.match(username):
        problems.append("username must be 3–32 characters: letters, digits, _ . -")
    if problems:
        return page("register", f"<p class='err'>Rejected: {esc('; '.join(problems))}</p><p><a href='/register'>Try again</a></p>")
    if store.get_user(username):
        return page("register", "<p class='err'>Registration failed.</p><p><a href='/register'>Try again</a></p>")
    store.create_user(username, password, role="user")
    store.audit("register", actor=username, ip=ip)
    return page("registered", "<p class='ok'>Account created.</p><p><a href='/login'>Sign in</a></p>")


@app.get("/login", response_class=HTMLResponse)
async def login_form(request: Request):
    return page("login", "<h1>Sign in</h1><form method='post' action='/login'>"
                "<label>Username<input name='username' placeholder='username' autocomplete='username' required></label>"
                "<label>Password<input name='password' type='password' autocomplete='current-password' placeholder='password' required></label>"
                "<label>MFA code or recovery code<input name='otp' autocomplete='one-time-code' placeholder='MFA code (if enabled)'></label>"
                + _hidden(request, None) + "<button>Sign in</button></form>")


@app.post("/login")
async def login(request: Request):
    form, err = await _form(request, None)
    if err:
        return err
    username = str(form.get("username", "")).strip()
    password = str(form.get("password", ""))
    otp = str(form.get("otp", "")).strip()
    ip = _ip(request)
    if not login_limiter.allow(f"ip:{ip}") or not login_limiter.allow(f"user:{username.lower()}"):
        store.audit("rate_limited", target=username, ip=ip)
        return page("login", "<p class='err'>Too many attempts. Try again later.</p>", 429)
    failure = page("login", "<p class='err'>Sign-in failed.</p><p><a href='/login'>Try again</a></p>")
    user = store.get_user(username)
    # Always run one hash so unknown / locked accounts cost the same as real ones (timing).
    if user is None:
        verify_password(password, _DUMMY_HASH, _DUMMY_SALT)
        store.audit("login_failed", target=username, ip=ip, detail="unknown user")
        return failure
    password_ok = verify_password(password, user["password_hash"], user["salt"])
    if store.is_locked(username):
        store.audit("login_blocked_locked", target=username, ip=ip)
        return failure
    if not password_ok:
        store.register_failed(username)
        store.audit("login_failed", target=username, ip=ip, detail="bad password")
        return failure
    if user["mfa_secret"]:
        ok = store.verify_totp(user, otp) or store.use_recovery_code(user["id"], otp)
        if not ok:
            store.register_failed(username)
            store.audit("mfa_failed", target=username, ip=ip)
            return failure
    store.clear_failures(username)
    store.maybe_rehash(user, password)
    old = request.cookies.get("ag_session", "")
    if old:
        store.drop_session(old)  # rotate: never reuse a pre-login session id
    session = store.create_session(user["id"], ip=ip)
    store.audit("login_ok", actor=username, ip=ip)
    response = RedirectResponse("/", status_code=303)
    _set_session(response, session["token"])
    return response


@app.post("/logout")
async def logout(request: Request):
    user, session, token = _current(request)
    form, err = await _form(request, session)
    if err:
        return err
    if token:
        store.drop_session(token)
        if user:
            store.audit("logout", actor=user["username"], ip=_ip(request))
    response = RedirectResponse("/", status_code=303)
    response.delete_cookie("ag_session")
    return response


@app.get("/profile", response_class=HTMLResponse)
async def profile(request: Request):
    user, session, _ = _current(request)
    if user is None:
        return RedirectResponse("/login", status_code=303)
    h = _hidden(request, session)
    mfa = "enabled" if user["mfa_secret"] else "not enabled"
    body = f"<h1>Profile</h1><p>User: <code>{esc(user['username'])}</code> · role <code>{esc(user['role'])}</code> · MFA: {mfa}</p>"
    if not user["mfa_secret"]:
        secret = pyotp.random_base32()
        sealed = store.fernet.encrypt(f"{user['id']}:{secret}".encode()).decode()
        uri = pyotp.TOTP(secret).provisioning_uri(name=user["username"], issuer_name="AuthGate")
        body += ("<h2>Enable TOTP MFA</h2><p>Add this secret to your authenticator app: <code>" + esc(secret) + "</code></p>"
                 f"<p>Or use the URI: <code>{esc(uri)}</code></p>"
                 f"<form method='post' action='/mfa/enable'>{h}<input name='pending' type='hidden' value='{esc(sealed)}'>"
                 "<label>Code<input name='code' inputmode='numeric' placeholder='6-digit code' required></label><button>Enable MFA</button></form>")
    else:
        body += (f"<p>Recovery codes remaining: {store.recovery_remaining(user['id'])}</p>"
                 f"<form method='post' action='/mfa/disable'>{h}<label>Code<input name='code' placeholder='MFA or recovery code' required></label>"
                 "<button>Disable MFA</button></form>")
    return page("profile", body + "<p><a href='/'>Home</a></p>")


@app.post("/mfa/enable")
async def mfa_enable(request: Request):
    user, session, _ = _current(request)
    if user is None:
        return RedirectResponse("/login", status_code=303)
    form, err = await _form(request, session)
    if err:
        return err
    try:
        uid, secret = store.fernet.decrypt(str(form.get("pending", "")).encode(), ttl=600).decode().split(":", 1)
        valid = int(uid) == user["id"]
    except Exception:
        valid, secret = False, ""
    if valid and pyotp.TOTP(secret).verify(str(form.get("code", "")), valid_window=1):
        codes = store.set_mfa(user["id"], secret)
        store.audit("mfa_enabled", actor=user["username"], ip=_ip(request))
        listing = "".join(f"<li><code>{c}</code></li>" for c in codes)
        return page("profile", f"<p class='ok'>MFA enabled.</p><h2>Recovery codes</h2><p>Store these now; each works once and they are not shown again.</p><ul>{listing}</ul><p><a href='/profile'>Back</a></p>")
    return page("profile", "<p class='err'>Invalid code; MFA not enabled.</p><p><a href='/profile'>Back</a></p>")


@app.post("/mfa/disable")
async def mfa_disable(request: Request):
    user, session, _ = _current(request)
    if user is None:
        return RedirectResponse("/login", status_code=303)
    form, err = await _form(request, session)
    if err:
        return err
    code = str(form.get("code", "")).strip()
    if user["mfa_secret"] and (store.verify_totp(user, code) or store.use_recovery_code(user["id"], code)):
        store.set_mfa(user["id"], "")
        store.audit("mfa_disabled", actor=user["username"], ip=_ip(request))
        return page("profile", "<p class='ok'>MFA disabled.</p><p><a href='/profile'>Back</a></p>")
    return page("profile", "<p class='err'>Invalid code; MFA unchanged.</p><p><a href='/profile'>Back</a></p>")


@app.get("/password", response_class=HTMLResponse)
async def password_form(request: Request):
    user, session, _ = _current(request)
    if user is None:
        return RedirectResponse("/login", status_code=303)
    return page("password", "<h1>Change password</h1><form method='post' action='/password'>" + _hidden(request, session) +
                "<label>Current password<input name='current' type='password' autocomplete='current-password' required></label>"
                "<label>New password<input name='new' type='password' autocomplete='new-password' required></label>"
                "<button>Change</button></form>")


@app.post("/password")
async def password_change(request: Request):
    user, session, token = _current(request)
    if user is None:
        return RedirectResponse("/login", status_code=303)
    form, err = await _form(request, session)
    if err:
        return err
    if not login_limiter.allow(f"pw:{user['id']}"):
        return page("password", "<p class='err'>Too many attempts.</p>", 429)
    if not verify_password(str(form.get("current", "")), user["password_hash"], user["salt"]):
        store.audit("password_change_failed", actor=user["username"], ip=_ip(request))
        return page("password", "<p class='err'>Current password is incorrect.</p><p><a href='/password'>Back</a></p>")
    problems = check_password(str(form.get("new", "")), user["username"])
    if problems:
        return page("password", f"<p class='err'>Rejected: {esc('; '.join(problems))}</p><p><a href='/password'>Back</a></p>")
    store.set_password(user["id"], str(form.get("new")))
    revoked = store.revoke_user_sessions(user["id"], keep_token=token)
    store.audit("password_changed", actor=user["username"], ip=_ip(request), detail=f"revoked {revoked} other sessions")
    return page("password", "<p class='ok'>Password changed. Other sessions were signed out.</p><p><a href='/'>Home</a></p>")


@app.get("/reset", response_class=HTMLResponse)
async def reset_form(request: Request, token: str = ""):
    return page("reset", "<h1>Set a new password</h1><form method='post' action='/reset'>" + _hidden(request, None) +
                f"<input name='token' type='hidden' value='{esc(token)}'>"
                "<label>New password<input name='new' type='password' autocomplete='new-password' required></label><button>Set password</button></form>")


@app.post("/reset")
async def reset(request: Request):
    form, err = await _form(request, None)
    if err:
        return err
    if not login_limiter.allow(f"reset:{_ip(request)}"):
        return page("reset", "<p class='err'>Too many attempts.</p>", 429)
    new = str(form.get("new", ""))
    uid = store.consume_reset_token(str(form.get("token", ""))) if not check_password(new, "") else None
    if uid is None:
        return page("reset", "<p class='err'>Reset link is invalid, expired, already used, or the password is too weak.</p>", 400)
    user = store.get_user_by_id(uid)
    store.set_password(uid, new)
    store.revoke_user_sessions(uid)
    store.audit("password_reset", target=user["username"], ip=_ip(request))
    return page("reset", "<p class='ok'>Password updated. <a href='/login'>Sign in</a></p>")


# --- admin -----------------------------------------------------------------
def _admin(request: Request):
    user, session, token = _current(request)
    if user is None:
        return None, None, RedirectResponse("/login", status_code=303)
    if user["role"] != "admin":
        return None, None, JSONResponse({"error": "forbidden"}, status_code=403, headers=security_headers())
    return user, session, None


@app.get("/admin", response_class=HTMLResponse)
async def admin(request: Request, notice: str = ""):
    user, session, deny = _admin(request)
    if deny:
        return deny
    h = _hidden(request, session)
    rows = ""
    for r in store.list_users():
        uid = r["id"]
        def act(action: str, label: str, extra: str = "") -> str:
            return (f"<form method='post' action='/admin/{action}' style='display:inline'>{h}"
                    f"<input type='hidden' name='user_id' value='{uid}'>{extra}<button>{label}</button></form> ")
        new_role = "user" if r["role"] == "admin" else "admin"
        rows += (f"<tr><td>{esc(r['username'])}</td><td>{esc(r['role'])}</td><td>{'on' if r['mfa_secret'] else 'off'}</td>"
                 f"<td>{r['failed_attempts']}</td><td>{esc(r['locked_until'] or '—')}</td><td>"
                 + act("unlock", "Unlock") + act("role", f"Make {new_role}", f"<input type='hidden' name='role' value='{new_role}'>")
                 + act("revoke", "Revoke sessions") + act("reset", "Issue reset link") + "</td></tr>")
    log = "".join(f"<tr><td>{esc(a['ts'][:19])}</td><td>{esc(a['event'])}</td><td>{esc(a['actor'])}</td>"
                  f"<td>{esc(a['target'])}</td><td>{esc(a['ip'])}</td><td>{esc(a['detail'])}</td></tr>" for a in store.recent_audit())
    note = f"<p class='flash'>{esc(notice)}</p>" if notice else ""
    return page("admin", f"<h1>Admin</h1>{note}<p>Role-based access: this page requires <code>admin</code>.</p>"
                "<table><tr><th scope='col'>user</th><th scope='col'>role</th><th scope='col'>MFA</th><th scope='col'>failed</th>"
                f"<th scope='col'>locked until</th><th scope='col'>actions</th></tr>{rows}</table>"
                "<h2>Audit log</h2><table><tr><th scope='col'>time (UTC)</th><th scope='col'>event</th><th scope='col'>actor</th>"
                f"<th scope='col'>target</th><th scope='col'>ip</th><th scope='col'>detail</th></tr>{log}</table>")


@app.post("/admin/{action}")
async def admin_action(action: str, request: Request):
    admin_user, session, deny = _admin(request)
    if deny:
        return deny
    form, err = await _form(request, session)
    if err:
        return err
    try:
        target = store.get_user_by_id(int(str(form.get("user_id", ""))))
    except ValueError:
        target = None
    if target is None:
        return RedirectResponse("/admin?notice=No+such+user", status_code=303)
    ip, actor, name = _ip(request), admin_user["username"], target["username"]
    notice = "Done."
    if action == "unlock":
        store.unlock(target["id"]); store.audit("admin_unlock", actor, name, ip)
    elif action == "revoke":
        n = store.revoke_user_sessions(target["id"]); store.audit("admin_revoke_sessions", actor, name, ip, f"{n} sessions")
        notice = f"Revoked {n} session(s)."
    elif action == "role":
        role = str(form.get("role", ""))
        if role not in ("user", "admin"):
            notice = "Unknown role."
        elif target["id"] == admin_user["id"] or (target["role"] == "admin" and store.admin_count() <= 1):
            notice = "Refused: you cannot demote yourself or the last admin."
        else:
            store.set_role(target["id"], role); store.audit("admin_set_role", actor, name, ip, role)
    elif action == "reset":
        token = store.issue_reset_token(target["id"]); store.audit("admin_issue_reset", actor, name, ip)
        notice = f"One-time reset link (30 min, shown once): /reset?token={token}"
    else:
        return JSONResponse({"error": "unknown action"}, status_code=404)
    from urllib.parse import quote
    return RedirectResponse(f"/admin?notice={quote(notice)}", status_code=303)


@app.get("/api/health")
async def health():
    return {"ok": True, "app": "authgate", "note": "Demo service. Configure your own users and secrets."}
