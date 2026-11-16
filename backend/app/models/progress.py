from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base
from app.models.player import utcnow


class PlayerProgress(Base):
    """status: pending | completed | failed (quiz/boss questions are single-attempt)."""

    __tablename__ = "player_progress"
    __table_args__ = (UniqueConstraint("player_id", "mission_id", name="uq_progress"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"), index=True)
    mission_id: Mapped[int] = mapped_column(ForeignKey("missions.id"))
    status: Mapped[str] = mapped_column(String(10), default="pending")
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    xp_earned: Mapped[int] = mapped_column(Integer, default=0)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
