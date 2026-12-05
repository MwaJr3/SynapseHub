"""SQLAlchemy engine and session management."""
from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from . import config


class Base(DeclarativeBase):
    pass


connect_args = {"check_same_thread": False} if config.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(config.DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Iterator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    from . import models  # noqa: F401

    config.DATA_DIR.mkdir(parents=True, exist_ok=True)
    config.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    _ensure_columns()


def _ensure_columns() -> None:
    """create_all never alters existing tables; add columns introduced after first deploy (idempotent)."""
    from sqlalchemy import inspect, text
    insp = inspect(engine)
    table = Base.metadata.tables["findings"]
    if not insp.has_table(table.name):
        return
    have = {c["name"] for c in insp.get_columns(table.name)}
    with engine.begin() as conn:
        if "severity" not in have:
            qualified = f'"{table.schema}"."{table.name}"' if table.schema else f'"{table.name}"'
            conn.execute(text(f"ALTER TABLE {qualified} ADD COLUMN severity VARCHAR(16) NOT NULL DEFAULT 'unknown'"))
