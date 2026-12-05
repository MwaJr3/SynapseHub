"""Database engine, session factory, and lightweight column migration."""
from __future__ import annotations

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from . import config

config.DATA_DIR.mkdir(parents=True, exist_ok=True)

engine = create_engine(
    config.DATABASE_URL,
    connect_args={"check_same_thread": False} if config.DATABASE_URL.startswith("sqlite") else {},
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def ensure_schema_columns(target_engine=None) -> None:
    """Upgrade older SQLite demo databases with configurable correlation/confidence columns."""
    active_engine = target_engine or engine
    inspector = inspect(active_engine)
    tables = set(inspector.get_table_names())
    migrations: list[str] = []
    if "rules" in tables:
        existing_cols = {c["name"] for c in inspector.get_columns("rules")}
        if "rule_type" not in existing_cols:
            migrations.append("ALTER TABLE rules ADD COLUMN rule_type VARCHAR(32) DEFAULT 'pattern'")
        if "window_minutes" not in existing_cols:
            migrations.append("ALTER TABLE rules ADD COLUMN window_minutes INTEGER DEFAULT 30")
        if "min_sources" not in existing_cols:
            migrations.append("ALTER TABLE rules ADD COLUMN min_sources INTEGER DEFAULT 2")
        if "confidence" not in existing_cols:
            migrations.append("ALTER TABLE rules ADD COLUMN confidence VARCHAR(16) DEFAULT 'medium'")
    if "alerts" in tables:
        alert_cols = {c["name"] for c in inspector.get_columns("alerts")}
        if "confidence" not in alert_cols:
            migrations.append("ALTER TABLE alerts ADD COLUMN confidence VARCHAR(16) DEFAULT 'medium'")
    if migrations:
        with active_engine.begin() as conn:
            for stmt in migrations:
                conn.execute(text(stmt))


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
