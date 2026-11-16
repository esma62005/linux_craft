#!/usr/bin/env python3
"""Generates the pixel-art sprites in frontend/public/assets (needs Pillow): python3 tools/make_sprites.py"""
import os
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "public", "assets")


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def render(rows, palette, scale, path, outline="#14101c"):
    h, w = len(rows), len(rows[0])
    big = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    px = big.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != "." and ch in palette:
                px[x + 1, y + 1] = rgb(palette[ch])
    if outline:
        src = big.copy().load()
        for y in range(h + 2):
            for x in range(w + 2):
                if src[x, y][3] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w + 2 and 0 <= ny < h + 2 and src[nx, ny][3] and src[nx, ny] != rgb(outline):
                            px[x, y] = rgb(outline)
                            break
    big = big.resize(((w + 2) * scale, (h + 2) * scale), Image.NEAREST)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    big.save(path)


HUMAN = [
    "..hhhh..",
    ".hhhhhh.",
    ".hssssh.",
    ".sesses.",
    ".ssssss.",
    "..tttt..",
    ".tttttt.",
    "sttttts.",
    "stttttts",
    "..pppp..",
    "..p..p..",
    "..b..b..",
]
PEOPLE = {
    "steve": dict(h="#3b2a1a", s="#e0a878", e="#1a1a2a", t="#2fb5c4", p="#3a3aa0", b="#444444"),
    "alex": dict(h="#d9772b", s="#e8b88a", e="#1a1a2a", t="#4cae3a", p="#6b4a2b", b="#443322"),
    "robo": dict(h="#9aa7b3", s="#c3ced8", e="#ff4040", t="#6b7a89", p="#3d4a57", b="#2a323a"),
    "elder": dict(h="#eeeeee", s="#e0a878", e="#1a1a2a", t="#7a4a2a", p="#7a4a2a", b="#3a2414"),
    "miner": dict(h="#e0a820", s="#e0a878", e="#1a1a2a", t="#c95a1a", p="#3a3a3a", b="#222222"),
    "guardian": dict(h="#6a3aa0", s="#c8a0e0", e="#1a1a2a", t="#6a3aa0", p="#4a2a80", b="#2a1a50"),
}
for name, pal in PEOPLE.items():
    render(HUMAN, pal, 5, os.path.join(OUT, "characters", f"{name}.png"))

MONSTER = "BBBBBBBBBRBBBBRBBEEBBEEBBBBBBBBBRBBRRBBRBRRBBRRBBBRBBRBBBBBBBBBB"
mrows = [MONSTER[i * 8:(i + 1) * 8] for i in range(8)]
for i, color in enumerate(["#5ccf3f", "#ff9a2a", "#d62a1c"]):
    render(mrows, {"B": "#1b1212", "R": color, "E": "#ff9a3d"}, 16, os.path.join(OUT, "monsters", f"boss{i}.png"), outline=None)

TREE = [
    "..gggg..",
    ".gGgggg.",
    "gggGgggg",
    "gggggGgg",
    ".gggggg.",
    "..gGgg..",
    "...tt...",
    "...tt...",
    "...tt...",
]
render(TREE, {"g": "#3c9a2c", "G": "#2a7a20", "t": "#6b4a2b"}, 6, os.path.join(OUT, "tiles", "tree.png"))
ROCK = [
    "..rrrr..",
    ".rrRrrr.",
    "rrrrrRrr",
    "rRrrrrrr",
    "rrrrRrrr",
    ".rrrrrr.",
]
render(ROCK, {"r": "#8a8f98", "R": "#6a6f78"}, 6, os.path.join(OUT, "tiles", "rock.png"))
CRATE = [
    "wwwwwwww",
    "wDwwwwDw",
    "wwDwwDww",
    "wwwDDwww",
    "wwwDDwww",
    "wwDwwDww",
    "wDwwwwDw",
    "wwwwwwww",
]
render(CRATE, {"w": "#b88a4a", "D": "#7a5530"}, 6, os.path.join(OUT, "tiles", "crate.png"))
PORTAL = [
    "..pppp..",
    ".pcccap.",
    "pcaaaacp",
    "pcaddacp",
    "pcaddacp",
    "pcaaaacp",
    ".pcccap.",
    "..pppp..",
]
render(PORTAL, {"p": "#7a3fc0", "c": "#4fd8e8", "a": "#b9f4ff", "d": "#1a0f3a"}, 9, os.path.join(OUT, "tiles", "portal.png"))
print("sprites written to", os.path.abspath(OUT))
