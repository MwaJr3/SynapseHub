"""Learner profile: weaknesses, explained recommendations, daily session, mastery, privacy, provenance."""
from __future__ import annotations

import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

from . import config, learning, openings, security, tactics
from .database import get_db
from .models import Game, ItemProgress, Mistake, OpeningCard, SessionToken, User
from .routes import current_user

router = APIRouter()

# category -> (module route, why it helps)
CATEGORY_MODULE = {
    "opening": ("openings", "Early-game mistakes usually mean the line was not memorised or the plan is unclear. Drill your repertoire lines and read the plan notes."),
    "tactics": ("tactics", "Missed or allowed tactics are trained fastest by short themed puzzles with spaced repetition."),
    "hanging piece": ("tactics", "Leaving a piece unprotected is a checking habit: before each move ask what is attacked and what is defended."),
    "risky capture": ("tactics", "Captures that allow a recapture often come from skipping the count of attackers and defenders."),
    "positional": ("strategy", "Quiet-move mistakes relate to pawn structure and piece placement; the strategy lessons cover typical plans."),
    "endgame": ("endgames", "Endgame errors are very learnable: the exercises cover key squares, opposition and the standard rook positions."),
}


def _phase_category_matrix(rows: list[Mistake]) -> dict[str, dict[str, int]]:
    out: dict[str, dict[str, int]] = {}
    for m in rows:
        out.setdefault(m.phase, {}).setdefault(m.category, 0)
        out[m.phase][m.category] += 1
    return out


@router.get("/api/profile")
def profile(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(Mistake).filter(Mistake.user_id == user.id).all()
    matrix = _phase_category_matrix(rows)
    cat_counts: dict[str, int] = {}
    for m in rows:
        cat_counts[m.category] = cat_counts.get(m.category, 0) + 1
    recs = []
    for cat, n in sorted(cat_counts.items(), key=lambda kv: -kv[1])[:4]:
        module, why = CATEGORY_MODULE.get(cat, ("tactics", "Practise with the trainers."))
        recs.append({"category": cat, "count": n, "module": module,
                     "explanation": f"{n} recorded {cat} mistake(s). {why}",
                     "basis": "Counts of engine-classified mistakes from your analysed games; a suggestion, not a diagnosis."})
    mastery = {}
    for kind in ("endgame", "strategy", "tactic"):
        items = db.query(ItemProgress).filter_by(user_id=user.id, kind=kind).all()
        att = sum(i.attempts for i in items)
        mastery[kind] = {"items_attempted": len(items), "attempts": att, "correct": sum(i.solved_count for i in items),
                         "accuracy": round(sum(i.solved_count for i in items) / att, 2) if att else None}
    cards = db.query(OpeningCard).filter_by(user_id=user.id).all()
    mastery["openings"] = {"lines": len(cards), "reviews": sum(c.reps for c in cards), "lapses": sum(c.lapses for c in cards)}
    return {
        "mistake_total": len(rows),
        "by_phase_and_category": matrix,
        "recommendations": recs,
        "mastery": mastery,
        "note": "Weakness estimates need engine-analysed games; with no analysis there is nothing to classify and none is invented.",
    }


@router.get("/api/session/daily")
def daily_session(user: User = Depends(current_user), db: Session = Depends(get_db)):
    """A short plan: due opening lines, due drills, and one puzzle aimed at the weakest theme. Max 10 items."""
    now = datetime.now(timezone.utc)
    items: list[dict] = []
    for c in db.query(OpeningCard).filter_by(user_id=user.id).order_by(OpeningCard.due_at).all():
        due = c.due_at if c.due_at.tzinfo else c.due_at.replace(tzinfo=timezone.utc)
        if due <= now:
            r = openings.get(c.opening_id)
            items.append({"kind": "opening", "route": "openings", "title": f"Review {r['name']} as {c.side}", "reason": "Scheduled review is due."})
    prog = {k: v for kind in ("endgame", "strategy") for k, v in learning.progress_map(db, user, kind).items() if v["due"]}
    for k in list(prog)[:3]:
        items.append({"kind": "drill", "route": "endgames", "title": f"Repeat exercise {k}", "reason": "Scheduled review is due."})
    p, why = tactics.select_next(learning.progress_map(db, user, "tactic"))
    items.append({"kind": "tactic", "route": "tactics", "title": f"Tactic: {p['theme']}", "reason": why})
    return {"items": items[:10], "note": "Chosen from your own due reviews and misses; refresh tomorrow for a new plan."}


class DeleteBody(BaseModel):
    password: str


@router.get("/api/me/export")
def export_data(user: User = Depends(current_user), db: Session = Depends(get_db)):
    games = db.query(Game).filter(Game.user_id == user.id).all()
    return {
        "account": {"email": user.email, "display_name": user.display_name, "created_at": user.created_at.isoformat()},
        "games": [{"id": g.id, "white": g.white, "black": g.black, "result": g.result,
                   "headers": json.loads(g.headers_json), "pgn": g.pgn_text,
                   "analysis": json.loads(g.analysis_json) if g.analysis_json else None} for g in games],
        "mistakes": [{"game_id": m.game_id, "ply": m.ply, "san": m.san, "classification": m.classification,
                      "phase": m.phase, "category": m.category} for m in db.query(Mistake).filter_by(user_id=user.id)],
        "opening_cards": [{"opening_id": c.opening_id, "side": c.side, "reps": c.reps, "lapses": c.lapses,
                           "due_at": c.due_at.isoformat()} for c in db.query(OpeningCard).filter_by(user_id=user.id)],
        "progress": [{"kind": p.kind, "item": p.item_id, "attempts": p.attempts, "solved": p.solved_count}
                     for p in db.query(ItemProgress).filter_by(user_id=user.id)],
        "note": "Everything ChessScope stores about you. No password hash or session token is included.",
    }


@router.post("/api/me/delete")
def delete_account(body: DeleteBody, response: Response, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Permanent deletion of the account and every row owned by it. Requires the password."""
    if not security.verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=403, detail="Password is incorrect.")
    for model in (Mistake, Game, OpeningCard, ItemProgress, SessionToken):
        db.query(model).filter(model.user_id == user.id).delete()
    db.delete(db.get(User, user.id))
    db.commit()
    response.delete_cookie(config.SESSION_COOKIE)
    return {"ok": True, "deleted": True}


@router.get("/api/provenance")
def provenance(user: User = Depends(current_user)):
    m = openings.meta()
    return {"sources": [
        {"name": "Opening lines and names", "source": m["source"], "url": m["source_url"], "license": m["license"], "commit": m["commit"],
         "note": "CC0 public-domain dedication; records carry this provenance."},
        {"name": "Explanations, lessons, exercises, puzzles", "source": "ChessScope original", "license": "Project license",
         "note": "Written for this project. Not copied from Lotus Chess, Kinnu or any course."},
        {"name": "Browser engine", "source": "Stockfish (npm 'stockfish' WASM)", "license": "GPL-3.0",
         "note": "Licence text is shipped with the engine files; evaluations are labelled with their source."},
        {"name": "Server engine (optional)", "source": "Stockfish via STOCKFISH_PATH", "license": "GPL-3.0",
         "note": "Absent engines are reported as unavailable, never simulated."},
        {"name": "Endgame verification", "source": "KPK bitbase and mate search generated by ChessScope", "license": "Project license",
         "note": "Rook-ending book lines are legality-verified only."},
    ], "inspired_by": "Mechanics only (spaced repetition, themed practice); no third-party content or branding."}
