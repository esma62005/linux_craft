from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.player import InventoryItem
from app.services import game_service, reward_service

router = APIRouter(prefix="/api/inventory", tags=["inventory"])


@router.get("/{player_id}", response_model=list[InventoryItem])
def read_inventory(player_id: int, db: Session = Depends(get_db)):
    if game_service.get_player(db, player_id) is None:
        raise HTTPException(404, "Player not found")
    return reward_service.get_inventory(db, player_id)
