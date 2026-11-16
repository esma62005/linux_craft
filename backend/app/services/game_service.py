from __future__ import annotations

from typing import Optional

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import sanitize_name
from app.models.player import Player
from app.schemas.player import PlayerCreate
from app.schemas.score import GameCompleteOut
from app.services import reward_service, score_service


def create_player(db: Session, data: PlayerCreate) -> Player:
    player = Player(name=sanitize_name(data.name), character=data.character, max_lives=data.max_lives, xp=0)
    db.add(player)
    db.commit()
    return player


def get_player(db: Session, player_id: int) -> Optional[Player]:
    return db.get(Player, player_id)


def complete_game(db: Session, player: Player, lives_left: int, seconds: int) -> GameCompleteOut:
    """Final score = XP earned on the server + a bonus for every heart left."""
    lives = max(0, min(lives_left, player.max_lives))
    bonus = lives * settings.life_bonus_points
    secrets = reward_service.count_secrets(db, player.id)
    achievements = reward_service.evaluate_achievements(db, player, lives)
    score = score_service.save_score(db, player, player.xp + bonus, secrets, seconds, lives)
    db.commit()
    return GameCompleteOut(
        score=score.score, xp=player.xp, life_bonus=bonus, rank=score.rank,
        position=score_service.position_of(db, player.id), secrets=secrets, achievements=achievements,
    )
