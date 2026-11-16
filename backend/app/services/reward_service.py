"""Inventory items and achievements."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.achievement import Achievement
from app.models.inventory import PlayerInventory
from app.models.mission import Mission
from app.models.player import Player
from app.models.progress import PlayerProgress

ACHIEVEMENTS = {
    "key_master": "Key Master",
    "ore_miner": "Ore Miner",
    "tower_climber": "Tower Climber",
    "boss_slayer": "Boss Slayer",
    "secret_finder": "Secret Finder",
    "flawless_run": "Flawless Run",
}


def grant_item(db: Session, player_id: int, item: str, quantity: int = 1) -> None:
    row = db.scalar(select(PlayerInventory).where(PlayerInventory.player_id == player_id, PlayerInventory.item == item))
    if row:
        row.quantity += quantity
    else:
        db.add(PlayerInventory(player_id=player_id, item=item, quantity=quantity))


def get_inventory(db: Session, player_id: int) -> list[PlayerInventory]:
    return list(db.scalars(select(PlayerInventory).where(PlayerInventory.player_id == player_id).order_by(PlayerInventory.id)))


def unlock(db: Session, player_id: int, code: str) -> bool:
    """Returns True when the achievement was newly unlocked."""
    if db.scalar(select(Achievement).where(Achievement.player_id == player_id, Achievement.code == code)):
        return False
    db.add(Achievement(player_id=player_id, code=code, title=ACHIEVEMENTS[code]))
    return True


def get_achievements(db: Session, player_id: int) -> list[Achievement]:
    return list(db.scalars(select(Achievement).where(Achievement.player_id == player_id).order_by(Achievement.id)))


def _completed_codes(db: Session, player_id: int) -> set[str]:
    rows = db.execute(
        select(Mission.code)
        .join(PlayerProgress, PlayerProgress.mission_id == Mission.id)
        .where(PlayerProgress.player_id == player_id, PlayerProgress.status == "completed")
    )
    return {code for (code,) in rows}


def _all_done(db: Session, done: set[str], stage: int, kinds: tuple[str, ...]) -> bool:
    codes = set(db.scalars(select(Mission.code).where(Mission.stage == stage, Mission.kind.in_(kinds))))
    return bool(codes) and codes <= done


def evaluate_achievements(db: Session, player: Player, lives_left: int) -> list[str]:
    """Unlock everything the player earned. Returns the titles of ALL their achievements."""
    done = _completed_codes(db, player.id)
    if _all_done(db, done, 0, ("terminal",)):
        unlock(db, player.id, "key_master")
    if _all_done(db, done, 1, ("terminal",)):
        unlock(db, player.id, "ore_miner")
    if _all_done(db, done, 2, ("quiz",)):
        unlock(db, player.id, "tower_climber")
    boss_ok = _all_done(db, done, 3, ("boss",))
    if boss_ok:
        unlock(db, player.id, "boss_slayer")
    if any(code.endswith("_secret") for code in done):
        unlock(db, player.id, "secret_finder")
    if boss_ok and lives_left >= player.max_lives:
        unlock(db, player.id, "flawless_run")
    db.flush()
    return [a.title for a in get_achievements(db, player.id)]


def count_secrets(db: Session, player_id: int) -> int:
    return sum(1 for code in _completed_codes(db, player_id) if code.endswith("_secret"))
