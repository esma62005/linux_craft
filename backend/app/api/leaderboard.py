from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from app.core.security import is_local_request
from app.database.connection import get_db
from app.schemas.score import LeaderboardEntry
from app.services import score_service
from app.websocket.leaderboard import broadcast_leaderboard

router = APIRouter(prefix="/api/leaderboard", tags=["leaderboard"])


@router.get("", response_model=list[LeaderboardEntry])
def read_leaderboard(limit: int = Query(50, ge=1, le=200), db: Session = Depends(get_db)):
    return score_service.leaderboard(db, limit)


@router.delete("")
def clear_leaderboard(request: Request, background: BackgroundTasks, db: Session = Depends(get_db)):
    """Only from the server computer: curl -X DELETE http://localhost:8000/api/leaderboard"""
    if not is_local_request(request):
        raise HTTPException(403, "Only the server computer can clear the leaderboard")
    score_service.clear_scores(db)
    background.add_task(broadcast_leaderboard)
    return {"ok": True}
