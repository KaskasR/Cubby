#!/usr/bin/env bash
# Start the backend (http://localhost:8000) and the web app (http://localhost:3000) together.
# Press Ctrl+C once to stop both.
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -x .venv/bin/uvicorn ]; then
  echo "Python environment missing. Run: uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python -r backend/requirements.txt"
  exit 1
fi
if [ ! -f .env ]; then
  echo "No .env yet. Run: cp .env.example .env, then add your key to .env in a text editor."
  exit 1
fi
if [ ! -d web/node_modules ]; then
  echo "Installing web dependencies (first run only)..."
  (cd web && npm install)
fi

trap 'kill 0' EXIT INT TERM

# The backend restarts itself when the app's Reset button asks (POST /reset): it stops, the saved
# pre-demo memory is restored, and it starts again.
(
  while true; do
    .venv/bin/uvicorn main:app --app-dir backend --port 8000 || true
    if [ -f .reset-requested ]; then
      rm -f .reset-requested
      .venv/bin/python backend/snapshot.py restore
    else
      break
    fi
  done
) &
(cd web && npm run dev -- --port 3000) &

echo "Backend: http://localhost:8000/health   Web: http://localhost:3000"
wait
