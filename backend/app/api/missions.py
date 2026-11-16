from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.mission import MissionOut, SubmitIn, SubmitOut
from app.services import game_service, mission_service

router = APIRouter(prefix="/api/missions", tags=["missions"])


@router.get("", response_model=list[MissionOut])
def read_missions(stage: Optional[int] = None, db: Session = Depends(get_db)):
    return mission_service.list_missions(db, stage)


@router.get("/{mission_id}", response_model=MissionOut)
def read_mission(mission_id: int, db: Session = Depends(get_db)):
    mission = mission_service.get_mission(db, mission_id)
    if mission is None:
        raise HTTPException(404, "Mission not found")
    return mission


@router.post("/{mission_id}/submit", response_model=SubmitOut)
def submit_mission(mission_id: int, body: SubmitIn, db: Session = Depends(get_db)):
    if body.mission_id is not None and body.mission_id != mission_id:
        raise HTTPException(422, "mission_id in the body does not match the URL")
    mission = mission_service.get_mission(db, mission_id)
    if mission is None:
        raise HTTPException(404, "Mission not found")
    player = game_service.get_player(db, body.player_id)
    if player is None:
        raise HTTPException(404, "Player not found")
    return mission_service.submit_answer(db, mission, player, body.answer)
