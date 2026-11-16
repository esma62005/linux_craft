from __future__ import annotations

from pydantic import BaseModel, Field


class GameCompleteIn(BaseModel):
    player_id: int
    lives_left: int = Field(ge=0, le=10)
    seconds: int = Field(ge=0, le=86400)


class GameCompleteOut(BaseModel):
    score: int
    xp: int
    life_bonus: int
    rank: str
    position: int
    secrets: int
    achievements: list[str]


class LeaderboardEntry(BaseModel):
    position: int
    name: str
    character: str
    score: int
    rank: str
    secrets: int
    seconds: int
