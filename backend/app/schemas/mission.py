from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class MissionOut(BaseModel):
    """Public view of a mission: the answer and explanation are NOT included."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    stage: int
    kind: str
    position: int
    title: str
    prompt: str
    category: Optional[str] = None
    boss: Optional[int] = None
    options: Optional[list[str]] = None
    xp: int
    reward: Optional[str] = None


class SubmitIn(BaseModel):
    player_id: int
    mission_id: Optional[int] = None  # optional, must match the URL when present
    answer: str = Field(max_length=200)


class SubmitOut(BaseModel):
    correct: bool
    xp_earned: int
    total_xp: int
    message: str
    reward: Optional[str] = None
    heart_bonus: bool = False
    already_done: bool = False
    explanation: Optional[str] = None
    correct_answer: Optional[str] = None  # revealed for quiz/boss once answered
