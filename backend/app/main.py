"""LinuxCraft backend.   Run:  uvicorn app.main:app --reload --port 8000"""
from __future__ import annotations

import socket
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import achievements, game, inventory, leaderboard, missions, players
from app.core.config import settings
from app.database.connection import SessionLocal, init_db
from app.database.seed import seed_missions
from app.websocket import leaderboard as leaderboard_ws


def lan_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    with SessionLocal() as db:
        seed_missions(db)
    has_ui = settings.frontend_dist.exists()
    print("\nLinuxCraft is running")
    if has_ui:
        print("  Game:        http://localhost:8000")
        print(f"  Big screen:  http://{lan_ip()}:8000/#board   (open on the projector)")
    else:
        print("  API only. Build the UI with: cd frontend && npm run build   (or use npm run dev)")
    print("  API docs:    http://localhost:8000/docs\n")
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["system"])
def health():
    return {"status": "ok"}


for module in (players, missions, inventory, leaderboard, achievements, game):
    app.include_router(module.router)
app.include_router(leaderboard_ws.router)

# Serve the built frontend (npm run build) so one command runs the whole game.
if settings.frontend_dist.exists():
    app.mount("/", StaticFiles(directory=settings.frontend_dist, html=True), name="frontend")
