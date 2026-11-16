# LinuxCraft – The Terminal Quest

Minecraft-style game that teaches Linux basics (3–5 minutes) for the university Open Day.

**Stack:** React + Vite + TypeScript + Tailwind CSS 4 · Phaser 3 (world) · Zustand · Framer Motion · Howler.js · Python + FastAPI + SQLAlchemy + SQLite.

## Run on Ubuntu (needs internet once, for pip and npm)

```bash
./run.sh            # builds the UI, then serves game + API on http://localhost:8000
```
- Players: `http://<computer-ip>:8000`
- Projector leaderboard: `http://<computer-ip>:8000/#board` (updates live over WebSocket)
- API docs: `http://localhost:8000/docs`
- Clear the leaderboard (server computer only): `curl -X DELETE http://localhost:8000/api/leaderboard`

Development with hot reload: `./dev.sh` (UI on http://localhost:5173, API on :8000).
Tests: `cd backend && .venv/bin/pytest`. Type check: `cd frontend && npm run typecheck`.

## How it works
1. Phaser draws the world; the player walks to an NPC (E, Space or tap).
2. React shows the dialogue, then the simulated terminal or the quiz.
3. Every answer goes to `POST /api/missions/{id}/submit`; the **server** checks it (answers never reach the browser), gives XP and items, and stores progress in SQLite.
4. `POST /api/game/complete` computes the final score (server XP + 25 per heart), rank and achievements, and pushes the new board to every screen.

Terminal missions are solved by *reading the right file*: the answer sent to the server is the file path. The terminal only simulates commands on a virtual file system; it never runs anything on the real machine.

## Folders
`backend/app/{api,core,models,schemas,services,database,websocket}` · `frontend/src/{components,pages,game,services,store,data,terminal}` · `tools/` (sprite and sound generators).
Regenerate sprites: `python3 tools/make_sprites.py` (needs Pillow).

## Differences from the original proposal
- Native WebSocket instead of Socket.IO (FastAPI supports it directly).
- Worlds use a background image plus generated sprites instead of a Tiled map; swap in Tiled maps later if wanted.
