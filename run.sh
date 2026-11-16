#!/usr/bin/env bash
# Open Day mode: builds the frontend once and serves EVERYTHING from FastAPI on port 8000.
set -e
cd "$(dirname "$0")"

[ -d backend/.venv ] || python3 -m venv backend/.venv
backend/.venv/bin/pip install -q -r backend/requirements.txt

if [ ! -d frontend/dist ] || [ "$1" = "--rebuild" ]; then
  (cd frontend && npm install && npm run build)
fi

cd backend
exec .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
