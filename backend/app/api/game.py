from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.score import GameCompleteIn, GameCompleteOut
from app.services import game_service
from app.websocket.leaderboard import broadcast_leaderboard

router = APIRouter(prefix="/api/game", tags=["game"])


@router.post("/complete", response_model=GameCompleteOut)
def complete_game(body: GameCompleteIn, background: BackgroundTasks, db: Session = Depends(get_db)):
    player = game_service.get_player(db, body.player_id)
    if player is None:
        raise HTTPException(404, "Player not found")
    result = game_service.complete_game(db, player, body.lives_left, body.seconds)
    background.add_task(broadcast_leaderboard)
    return result
