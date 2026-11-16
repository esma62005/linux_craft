from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.player import PlayerCreate, PlayerOut
from app.services import game_service

router = APIRouter(prefix="/api/players", tags=["players"])


@router.post("", response_model=PlayerOut, status_code=201)
def register_player(data: PlayerCreate, db: Session = Depends(get_db)):
    return game_service.create_player(db, data)


@router.get("/{player_id}", response_model=PlayerOut)
def read_player(player_id: int, db: Session = Depends(get_db)):
    player = game_service.get_player(db, player_id)
    if player is None:
        raise HTTPException(404, "Player not found")
    return player
