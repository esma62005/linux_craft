#!/usr/bin/env bash
# Development mode: API with auto-reload on :8000 and Vite dev server on :5173.
set -e
cd "$(dirname "$0")"
[ -d backend/.venv ] || python3 -m venv backend/.venv
backend/.venv/bin/pip install -q -r backend/requirements.txt
[ -d frontend/node_modules ] || (cd frontend && npm install)
(cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000) &
API=$!
trap "kill $API 2>/dev/null" EXIT
cd frontend && npm run dev
