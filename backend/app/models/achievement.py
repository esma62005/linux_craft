from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base
from app.models.player import utcnow


class Achievement(Base):
    """An unlocked achievement of one player."""

    __tablename__ = "achievements"
    __table_args__ = (UniqueConstraint("player_id", "code", name="uq_achievement"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"), index=True)
    code: Mapped[str] = mapped_column(String(30))
    title: Mapped[str] = mapped_column(String(60))
    unlocked_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
