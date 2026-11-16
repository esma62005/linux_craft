from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PlayerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    character: Literal["steve", "alex", "robo"] = "steve"
    max_lives: int = Field(default=6, ge=1, le=10)


class PlayerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    character: str
    max_lives: int
    xp: int


class InventoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    item: str
    quantity: int


class AchievementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    title: str
    unlocked_at: datetime
