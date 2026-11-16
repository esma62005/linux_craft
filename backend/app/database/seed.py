"""Game content stored in the database (the answers stay on the server)."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.mission import Mission


def _terminal(code, stage, pos, title, prompt, path, reward):
    return dict(code=code, stage=stage, kind="terminal", position=pos, title=title, prompt=prompt,
                answer=path, xp=50, reward=reward, explanation="You read the file and collected it.")


def _secret(code, stage, title, prompt, path):
    return dict(code=code, stage=stage, kind="secret", position=9, title=title, prompt=prompt,
                answer=path, xp=100, reward="ANCIENT_NOTE", heart_bonus=True,
                explanation="Hidden rooms start with a dot. ls -a shows them.")


def _quiz(code, stage, pos, q, options, answer, explanation, *, kind="quiz", category=None, boss=None, reward=None):
    return dict(code=code, stage=stage, kind=kind, position=pos, title=q, prompt=q, options=options,
                answer=str(answer), explanation=explanation, xp=100, category=category, boss=boss, reward=reward)


MISSIONS: list[dict] = [
    # Stage 0 - Linux Village
    _terminal("village_key1", 0, 1, "Find the Oak key", "A hidden file in your home folder holds key 1.", "/home/steve/.key1", "OAK_KEY"),
    _terminal("village_key2", 0, 2, "Find the Stone key", "Look around the market.", "/home/steve/village/market/.key2", "STONE_KEY"),
    _terminal("village_key3", 0, 3, "Find the Iron key", "Check the well.", "/home/steve/village/well/.key3", "IRON_KEY"),
    _secret("village_secret", 0, "Secret cellar", "A hidden room under the well.", "/home/steve/village/well/.cellar/chest.txt"),
    # Stage 1 - File System Dungeon
    _terminal("dungeon_ore1", 1, 1, "Mine the iron ore", "Search the tunnels.", "/cave/tunnel1/deep/iron_ore.txt", "IRON_BLOCK"),
    _terminal("dungeon_ore2", 1, 2, "Mine the gold ore", "Search the tunnels.", "/cave/tunnel2/gold_ore.txt", "GOLD_BLOCK"),
    _terminal("dungeon_ore3", 1, 3, "Mine the diamond ore", "Beware of the lava.", "/cave/tunnel3/lava/.diamond_ore.txt", "DIAMOND"),
    _secret("dungeon_secret", 1, "Secret room", "A hidden room in tunnel 2.", "/cave/tunnel2/.room/chest.txt"),
    # Stage 2 - Permissions Tower
    _quiz("tower_q1", 2, 1, "What does chmod 755 file.sh mean?",
          ["Read only", "Owner: RWX, Group: RX, Others: RX", "Delete file", "Change owner"], 1,
          "7 = rwx for the owner, 5 = r-x for group and others."),
    _quiz("tower_q2", 2, 2, "What do the permissions -rw-r--r-- mean?",
          ["Owner can read and write; others can only read", "Everyone can execute", "The file is deleted", "Only root can read"], 0,
          "rw- for the owner, r-- for group, r-- for others."),
    _quiz("tower_q3", 2, 3, "Which command gives the owner execute permission?",
          ["chmod a-r file", "chown root file", "chmod u+x file", "chmod 000 file"], 2,
          "u = user (owner), x = execute."),
    _quiz("tower_q4", 2, 4, "What does chmod 600 secret.txt do?",
          ["Everyone can read and write", "No one can read it", "Only the owner can read and write", "Only the group can write"], 2,
          "6 = rw- for the owner, 0 = nothing for everyone else.", reward="TOWER_SEAL"),
    # Stage 3 - Final bosses
    _quiz("boss_q1", 3, 1, "Which command prints the current directory?", ["pwd", "cd ..", "mkdir", "echo"], 0,
          "pwd = print working directory.", kind="boss", category="Linux Basics", boss=0),
    _quiz("boss_q2", 3, 2, "Which command searches for text inside files?", ["find", "grep", "chmod", "touch"], 1,
          "grep searches content; find searches file names.", kind="boss", category="Files & Directories", boss=0, reward="BUG_CORE"),
    _quiz("boss_q3", 3, 3, "Which command tests the connection to another host?", ["ping", "chmod", "grep", "cat"], 0,
          "ping sends echo requests to test a connection.", kind="boss", category="Networking", boss=1),
    _quiz("boss_q4", 3, 4, "What does a firewall do?",
          ["Speeds up the CPU", "Filters network traffic by rules", "Deletes old files", "Compresses logs"], 1,
          "A firewall allows or blocks traffic according to rules.", kind="boss", category="Firewall", boss=1, reward="FIREWALL_SHARD"),
    _quiz("boss_q5", 3, 5, "Which command changes file permissions?", ["chown", "ps", "chmod", "sudo"], 2,
          "chmod = change mode. chown changes the owner.", kind="boss", category="Permissions", boss=2),
    _quiz("boss_q6", 3, 6, "Which command lists running processes?", ["cat /etc", "ps aux", "rm -rf", "mv"], 1,
          "ps aux lists processes; top shows them live.", kind="boss", category="Processes", boss=2),
    _quiz("boss_q7", 3, 7, "Which command shows the kernel version?", ["ls -a", "cd /", "pwd", "uname -r"], 3,
          "uname -r prints the kernel release.", kind="boss", category="System & Kernel", boss=2, reward="KERNEL_CRYSTAL"),
]


def seed_missions(db: Session) -> int:
    """Insert missing missions (matched by code). Returns how many were added."""
    existing = set(db.scalars(select(Mission.code)))
    added = 0
    for data in MISSIONS:
        if data["code"] in existing:
            continue
        db.add(Mission(**data))
        added += 1
    db.commit()
    return added
