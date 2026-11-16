"""Mission lookup and answer validation (all checking happens on the server)."""
from __future__ import annotations

from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import normalize_answer
from app.models.mission import Mission
from app.models.player import Player, utcnow
from app.models.progress import PlayerProgress
from app.schemas.mission import SubmitOut
from app.services import reward_service

QUIZ_KINDS = ("quiz", "boss")


def list_missions(db: Session, stage: Optional[int] = None) -> list[Mission]:
    stmt = select(Mission).order_by(Mission.stage, Mission.position, Mission.id)
    if stage is not None:
        stmt = stmt.where(Mission.stage == stage)
    return list(db.scalars(stmt))


def get_mission(db: Session, mission_id: int) -> Optional[Mission]:
    return db.get(Mission, mission_id)


def _reveal(mission: Mission) -> dict:
    if mission.kind in QUIZ_KINDS:
        idx = int(mission.answer)
        return {"explanation": mission.explanation, "correct_answer": mission.options[idx] if mission.options else None}
    return {}


def submit_answer(db: Session, mission: Mission, player: Player, answer: str) -> SubmitOut:
    progress = db.scalar(
        select(PlayerProgress).where(PlayerProgress.player_id == player.id, PlayerProgress.mission_id == mission.id)
    )
    if progress is None:
        progress = PlayerProgress(player_id=player.id, mission_id=mission.id, status="pending", attempts=0)
        db.add(progress)

    if progress.status == "completed":
        return SubmitOut(correct=True, xp_earned=0, total_xp=player.xp, message="Mission already completed.",
                         already_done=True, **_reveal(mission))
    if progress.status == "failed":  # quiz and boss questions allow a single attempt
        return SubmitOut(correct=False, xp_earned=0, total_xp=player.xp, message="This question was already answered.",
                         already_done=True, **_reveal(mission))

    progress.attempts += 1
    progress.updated_at = utcnow()
    correct = normalize_answer(answer) == normalize_answer(mission.answer)

    if not correct:
        if mission.kind in QUIZ_KINDS:
            progress.status = "failed"
        db.commit()
        return SubmitOut(correct=False, xp_earned=0, total_xp=player.xp, message="WRONG ANSWER", **_reveal(mission))

    progress.status = "completed"
    progress.xp_earned = mission.xp
    player.xp += mission.xp
    if mission.reward:
        reward_service.grant_item(db, player.id, mission.reward)
    db.commit()
    message = "SECRET ROOM FOUND!" if mission.kind == "secret" else "MISSION COMPLETED!"
    return SubmitOut(correct=True, xp_earned=mission.xp, total_xp=player.xp, message=message,
                     reward=mission.reward, heart_bonus=mission.heart_bonus, **_reveal(mission))
