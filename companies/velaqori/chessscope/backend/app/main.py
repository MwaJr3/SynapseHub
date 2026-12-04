"""ChessScope FastAPI application entry point."""
from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from .chess_tools import InputError, parse_input
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles

from . import config
from .database import create_all
from .routes import router
from .seed import seed

create_all()

app = FastAPI(title=config.APP_NAME, version="1.0.0")
# Compress JSON bodies of 1 KB or more; smaller ones are not worth the CPU.
app.add_middleware(GZipMiddleware, minimum_size=1024)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5178", "http://127.0.0.1:5178"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


CSP = ("default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; "
       "style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; "
       "frame-ancestors 'none'; base-uri 'self'; form-action 'self'")


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("Content-Security-Policy", CSP)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    return response


app.include_router(router)
from .openings_routes import games_router, router as openings_router  # noqa: E402
app.include_router(openings_router)
app.include_router(games_router)
from .endgames_routes import router as endgames_router  # noqa: E402
app.include_router(endgames_router)
from .strategy_routes import router as strategy_router  # noqa: E402
app.include_router(strategy_router)
from .tactics_routes import router as tactics_router  # noqa: E402
app.include_router(tactics_router)
from .profile_routes import router as profile_router  # noqa: E402
app.include_router(profile_router)


@app.get("/api/engine/status")
def engine_status_route():
    """Which evaluation sources exist: server UCI (optional) and browser WASM (always offered)."""
    from .engine import engine_status

    return {
        "server": engine_status(),
        "browser": {"available": True, "source": "stockfish.js WASM (in-browser)",
                    "message": "A WebAssembly Stockfish runs in your browser; nothing is sent to a server."},
    }


class ParseBody(BaseModel):
    text: str = Field(max_length=200_000)


@app.post("/api/chess/parse")
def chess_parse(body: ParseBody):
    """Authoritative FEN/PGN validation (python-chess). Pure function; stores nothing."""
    try:
        return parse_input(body.text)
    except InputError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.get("/api/health")
def health():
    return {"status": "ok", "app": config.APP_NAME}


@app.on_event("startup")
def _startup() -> None:
    if not os.environ.get("CHESSSCOPE_SKIP_SEED"):
        seed()


_dist = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _dist.exists():
    app.mount("/", StaticFiles(directory=str(_dist), html=True), name="frontend")
