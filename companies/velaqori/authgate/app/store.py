"""SQLite store: scrypt hashing (PBKDF2 legacy rows upgraded on login), encrypted TOTP
secrets, recovery codes, TOTP replay guard, lockout, sessions and an audit log."""
from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

from cryptography.fernet import Fernet, InvalidToken

# scrypt parameters (OWASP-acceptable: N=2**15, r=8, p=1 ~ 32 MiB). Overridable for tests.
SCRYPT_N = int(os.environ.get("AUTHGATE_SCRYPT_N", 2 ** 15))
SCRYPT_R, SCRYPT_P = 8, 1
LEGACY_PBKDF2_ITERATIONS = 200_000
RECOVERY_CODE_COUNT = 8
ABSOLUTE_SESSION_MINUTES = 8 * 60
IDLE_SESSION_MINUTES = 30
ROLES = ("user", "admin")

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL, salt TEXT NOT NULL DEFAULT '', role TEXT NOT NULL,
    mfa_secret TEXT DEFAULT '', mfa_last_step INTEGER DEFAULT 0,
    failed_attempts INTEGER DEFAULT 0, locked_until TEXT DEFAULT '', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL, last_seen TEXT NOT NULL DEFAULT '', csrf TEXT NOT NULL, ip TEXT DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS recovery_codes (
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, code_hash TEXT NOT NULL, used_at TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS reset_tokens (
    token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at TEXT NOT NULL, used_at TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY, ts TEXT NOT NULL, event TEXT NOT NULL, actor TEXT DEFAULT '',
    target TEXT DEFAULT '', ip TEXT DEFAULT '', detail TEXT DEFAULT ''
);
"""


def _now() -> datetime:
    return datetime.now(timezone.utc)


def connect(path: str) -> sqlite3.Connection:
    conn = sqlite3.connect(path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA)
    return conn


# --- password hashing ---------------------------------------------------------
def hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    """Return (encoded_hash, salt). Encoded: scrypt$N$r$p$<hex>. Salt is embedded per-user."""
    salt = salt or secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=SCRYPT_N, r=SCRYPT_R,
                            p=SCRYPT_P, maxmem=128 * 1024 * 1024, dklen=32)
    return f"scrypt${SCRYPT_N}${SCRYPT_R}${SCRYPT_P}${digest.hex()}", salt


def verify_password(password: str, stored_hash: str, salt: str) -> bool:
    if stored_hash.startswith("scrypt$"):
        _, n, r, p, hex_digest = stored_hash.split("$")
        digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=int(n), r=int(r),
                                p=int(p), maxmem=128 * 1024 * 1024, dklen=32).hex()
        return hmac.compare_digest(digest, hex_digest)
    legacy = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), LEGACY_PBKDF2_ITERATIONS).hex()
    return hmac.compare_digest(legacy, stored_hash)


def needs_rehash(stored_hash: str) -> bool:
    if not stored_hash.startswith("scrypt$"):
        return True
    return int(stored_hash.split("$")[1]) < SCRYPT_N


def _hash_token(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


# --- secret encryption --------------------------------------------------------
def load_fernet(db_path: str) -> Fernet:
    """Key from AUTHGATE_SECRET_KEY (urlsafe base64, 32 bytes), else a 0600 key file beside the DB."""
    env = os.environ.get("AUTHGATE_SECRET_KEY")
    if env:
        return Fernet(env.encode())
    if db_path == ":memory:":
        return Fernet(Fernet.generate_key())
    key_path = Path(db_path + ".key")
    if not key_path.exists():
        fd = os.open(key_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "wb") as fh:
            fh.write(Fernet.generate_key())
    return Fernet(key_path.read_bytes().strip())


class Store:
    def __init__(self, db_path: str, max_attempts: int = 5, lockout_minutes: int = 15) -> None:
        self.conn = connect(db_path)
        self.fernet = load_fernet(db_path)
        self.max_attempts = max_attempts
        self.lockout_minutes = lockout_minutes

    # audit ---------------------------------------------------------------
    def audit(self, event: str, actor: str = "", target: str = "", ip: str = "", detail: str = "") -> None:
        self.conn.execute("INSERT INTO audit_log(ts,event,actor,target,ip,detail) VALUES (?,?,?,?,?,?)",
                          (_now().isoformat(), event, actor, target, ip, detail[:200]))
        self.conn.commit()

    def recent_audit(self, limit: int = 50) -> list[sqlite3.Row]:
        return self.conn.execute("SELECT * FROM audit_log ORDER BY id DESC LIMIT ?", (limit,)).fetchall()

    # users ---------------------------------------------------------------
    def create_user(self, username: str, password: str, role: str = "user", mfa_secret: str = "") -> int:
        if role not in ROLES:
            raise ValueError("unknown role")
        pw_hash, salt = hash_password(password)
        cur = self.conn.execute(
            "INSERT INTO users(username, password_hash, salt, role, mfa_secret, created_at) VALUES (?,?,?,?,?,?)",
            (username, pw_hash, salt, role, self.seal(mfa_secret) if mfa_secret else "", _now().isoformat()))
        self.conn.commit()
        return cur.lastrowid

    def get_user(self, username: str) -> sqlite3.Row | None:
        return self.conn.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()

    def get_user_by_id(self, uid: int) -> sqlite3.Row | None:
        return self.conn.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()

    def list_users(self) -> list[sqlite3.Row]:
        return self.conn.execute("SELECT id, username, role, failed_attempts, locked_until, mfa_secret, created_at "
                                 "FROM users ORDER BY username").fetchall()

    def set_password(self, user_id: int, password: str) -> None:
        pw_hash, salt = hash_password(password)
        self.conn.execute("UPDATE users SET password_hash=?, salt=?, failed_attempts=0, locked_until='' WHERE id=?",
                          (pw_hash, salt, user_id))
        self.conn.commit()

    def maybe_rehash(self, user: sqlite3.Row, password: str) -> None:
        if needs_rehash(user["password_hash"]):
            self.set_password(user["id"], password)

    def set_role(self, user_id: int, role: str) -> None:
        if role not in ROLES:
            raise ValueError("unknown role")
        self.conn.execute("UPDATE users SET role=? WHERE id=?", (role, user_id))
        self.conn.commit()

    def admin_count(self) -> int:
        return self.conn.execute("SELECT COUNT(*) FROM users WHERE role='admin'").fetchone()[0]

    def unlock(self, user_id: int) -> None:
        self.conn.execute("UPDATE users SET failed_attempts=0, locked_until='' WHERE id=?", (user_id,))
        self.conn.commit()

    # lockout -------------------------------------------------------------
    def register_failed(self, username: str) -> int:
        user = self.get_user(username)
        if user is None:
            return 0
        attempts = user["failed_attempts"] + 1
        locked_until = ""
        if attempts >= self.max_attempts:
            locked_until = (_now() + timedelta(minutes=self.lockout_minutes)).isoformat()
        self.conn.execute("UPDATE users SET failed_attempts=?, locked_until=? WHERE id=?",
                          (attempts, locked_until, user["id"]))
        self.conn.commit()
        return attempts

    def clear_failures(self, username: str) -> None:
        self.conn.execute("UPDATE users SET failed_attempts=0, locked_until='' WHERE username=?", (username,))
        self.conn.commit()

    def is_locked(self, username: str) -> bool:
        user = self.get_user(username)
        if user is None or not user["locked_until"]:
            return False
        return datetime.fromisoformat(user["locked_until"]) > _now()

    # MFA -----------------------------------------------------------------
    def seal(self, secret: str) -> str:
        return "enc:" + self.fernet.encrypt(secret.encode()).decode()

    def mfa_secret(self, user: sqlite3.Row) -> str:
        """Decrypt the stored secret. Legacy plaintext values are still readable."""
        raw = user["mfa_secret"] or ""
        if raw.startswith("enc:"):
            try:
                return self.fernet.decrypt(raw[4:].encode()).decode()
            except InvalidToken:
                return ""
        return raw

    def set_mfa(self, user_id: int, secret: str) -> list[str]:
        """Enable MFA and mint fresh recovery codes (returned once, stored hashed)."""
        # Mark the current step as consumed so the enrolment code cannot be replayed at login.
        step = int(_now().timestamp() // 30) if secret else 0
        self.conn.execute("UPDATE users SET mfa_secret=?, mfa_last_step=? WHERE id=?",
                          (self.seal(secret) if secret else "", step, user_id))
        self.conn.execute("DELETE FROM recovery_codes WHERE user_id=?", (user_id,))
        codes: list[str] = []
        if secret:
            for _ in range(RECOVERY_CODE_COUNT):
                code = secrets.token_hex(5)
                codes.append(f"{code[:5]}-{code[5:]}")
                self.conn.execute("INSERT INTO recovery_codes(user_id, code_hash) VALUES (?,?)",
                                  (user_id, _hash_token(code)))
        self.conn.commit()
        return codes

    def verify_totp(self, user: sqlite3.Row, code: str) -> bool:
        """Accept each 30-second step once (replay protection)."""
        import pyotp
        secret = self.mfa_secret(user)
        if not secret or not code.isdigit():
            return False
        totp = pyotp.TOTP(secret)
        now = _now().timestamp()
        for offset in (-1, 0, 1):
            step = int(now // 30) + offset
            if hmac.compare_digest(totp.at(step * 30), code):
                if step <= user["mfa_last_step"]:
                    return False  # replayed or older than an accepted code
                self.conn.execute("UPDATE users SET mfa_last_step=? WHERE id=?", (step, user["id"]))
                self.conn.commit()
                return True
        return False

    def use_recovery_code(self, user_id: int, code: str) -> bool:
        digest = _hash_token(code.strip().lower().replace("-", ""))
        row = self.conn.execute("SELECT id FROM recovery_codes WHERE user_id=? AND code_hash=? AND used_at=''",
                                (user_id, digest)).fetchone()
        if row is None:
            return False
        self.conn.execute("UPDATE recovery_codes SET used_at=? WHERE id=?", (_now().isoformat(), row["id"]))
        self.conn.commit()
        return True

    def recovery_remaining(self, user_id: int) -> int:
        return self.conn.execute("SELECT COUNT(*) FROM recovery_codes WHERE user_id=? AND used_at=''",
                                 (user_id,)).fetchone()[0]

    # reset tokens ----------------------------------------------------------
    def issue_reset_token(self, user_id: int, ttl_minutes: int = 30) -> str:
        token = secrets.token_urlsafe(24)
        self.conn.execute("INSERT INTO reset_tokens(token_hash, user_id, expires_at) VALUES (?,?,?)",
                          (_hash_token(token), user_id, (_now() + timedelta(minutes=ttl_minutes)).isoformat()))
        self.conn.commit()
        return token

    def consume_reset_token(self, token: str) -> int | None:
        row = self.conn.execute("SELECT * FROM reset_tokens WHERE token_hash=? AND used_at=''",
                                (_hash_token(token),)).fetchone()
        if row is None or datetime.fromisoformat(row["expires_at"]) < _now():
            return None
        self.conn.execute("UPDATE reset_tokens SET used_at=? WHERE token_hash=?", (_now().isoformat(), row["token_hash"]))
        self.conn.commit()
        return row["user_id"]

    # sessions --------------------------------------------------------------
    def create_session(self, user_id: int, ip: str = "", ttl_minutes: int = ABSOLUTE_SESSION_MINUTES) -> dict:
        token = secrets.token_urlsafe(32)
        csrf = secrets.token_urlsafe(24)
        now = _now()
        expires = (now + timedelta(minutes=ttl_minutes)).isoformat()
        self.conn.execute("INSERT INTO sessions(token, user_id, created_at, expires_at, last_seen, csrf, ip) "
                          "VALUES (?,?,?,?,?,?,?)", (_hash_token(token), user_id, now.isoformat(), expires, now.isoformat(), csrf, ip))
        self.conn.commit()
        return {"token": token, "csrf": csrf, "expires_at": expires}

    def get_session(self, token: str) -> sqlite3.Row | None:
        key = _hash_token(token)
        row = self.conn.execute("SELECT * FROM sessions WHERE token=?", (key,)).fetchone()
        if row is None:
            return None
        now = _now()
        idle = now - datetime.fromisoformat(row["last_seen"] or row["created_at"])
        if datetime.fromisoformat(row["expires_at"]) < now or idle > timedelta(minutes=IDLE_SESSION_MINUTES):
            self.drop_session(token)
            return None
        self.conn.execute("UPDATE sessions SET last_seen=? WHERE token=?", (now.isoformat(), key))
        self.conn.commit()
        return row

    def drop_session(self, token: str) -> None:
        self.conn.execute("DELETE FROM sessions WHERE token=?", (_hash_token(token),))
        self.conn.commit()

    def revoke_user_sessions(self, user_id: int, keep_token: str = "") -> int:
        keep = _hash_token(keep_token) if keep_token else ""
        cur = self.conn.execute("DELETE FROM sessions WHERE user_id=? AND token<>?", (user_id, keep))
        self.conn.commit()
        return cur.rowcount

    def purge_expired(self) -> None:
        self.conn.execute("DELETE FROM sessions WHERE expires_at<?", (_now().isoformat(),))
        self.conn.commit()
