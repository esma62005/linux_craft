from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.player import Player
from app.models.score import Score
from app.schemas.score import LeaderboardEntry

RANKS = [(1200, "Kernel Guardian"), (900, "Linux Master"), (600, "Linux Explorer"), (0, "Linux Beginner")]


def rank_for(score: int) -> str:
    for threshold, title in RANKS:
        if score >= threshold:
            return title
    return RANKS[-1][1]


def save_score(db: Session, player: Player, score: int, secrets: int, seconds: int, lives_left: int) -> Score:
    row = db.scalar(select(Score).where(Score.player_id == player.id))
    if row is None:
        row = Score(player_id=player.id, score=score, rank=rank_for(score), secrets=secrets, seconds=seconds, lives_left=lives_left)
        db.add(row)
    return row


def leaderboard(db: Session, limit: int = 50) -> list[LeaderboardEntry]:
    rows = db.execute(
        select(Score, Player)
        .join(Player, Player.id == Score.player_id)
        .order_by(Score.score.desc(), Score.seconds.asc(), Score.id.asc())
        .limit(limit)
    ).all()
    return [
        LeaderboardEntry(position=i + 1, name=p.name, character=p.character, score=s.score, rank=s.rank, secrets=s.secrets, seconds=s.seconds)
        for i, (s, p) in enumerate(rows)
    ]


def position_of(db: Session, player_id: int) -> int:
    for entry_pos, row in enumerate(db.execute(
        select(Score.player_id).order_by(Score.score.desc(), Score.seconds.asc(), Score.id.asc())
    ).all(), start=1):
        if row[0] == player_id:
            return entry_pos
    return 0


def clear_scores(db: Session) -> None:
    db.query(Score).delete()
    db.commit()
