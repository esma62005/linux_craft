"""Small helpers that keep the Open Day server safe."""
from __future__ import annotations

import re

from fastapi import Request

_NAME_CLEAN = re.compile(r"[^\w \-.]", re.UNICODE)


def sanitize_name(raw: str) -> str:
    """Keep letters, digits, space, dash, dot and underscore; max 14 chars."""
    name = _NAME_CLEAN.sub("", raw).strip()[:14]
    return name or "Player"


def normalize_answer(raw: str) -> str:
    return " ".join(raw.strip().lower().split())


def is_local_request(request: Request) -> bool:
    """Admin actions (clearing the board) are only allowed from the server computer."""
    host = request.client.host if request.client else ""
    return host in ("127.0.0.1", "::1", "localhost", "testclient")
