"""Live leaderboard: every connected screen receives the new board after each finished game."""
from __future__ import annotations

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.database.connection import SessionLocal
from app.services import score_service

router = APIRouter()


class ConnectionManager:
    def __init__(self) -> None:
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket) -> None:
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, payload: dict) -> None:
        for ws in list(self.active):
            try:
                await ws.send_json(payload)
            except Exception:
                self.disconnect(ws)


manager = ConnectionManager()


def _board_payload(limit: int = 10) -> dict:
    with SessionLocal() as db:
        entries = score_service.leaderboard(db, limit)
    return {"type": "leaderboard", "entries": [e.model_dump() for e in entries]}


async def broadcast_leaderboard() -> None:
    if manager.active:
        await manager.broadcast(_board_payload())


@router.websocket("/ws/leaderboard")
async def leaderboard_socket(websocket: WebSocket) -> None:
    await manager.connect(websocket)
    try:
        await websocket.send_json(_board_payload())
        while True:
            await websocket.receive_text()  # keep-alive; the client never needs to send data
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
