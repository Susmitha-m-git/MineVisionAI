#!/usr/bin/env bash
# server/start.sh
set -e

# Optional: allow overriding host/port
HOST=${HOST:-0.0.0.0}
PORT=${PORT:-8000}
APP_MODULE=server.app.main:app

# Workers=1 for websockets; use --reload in dev if needed
exec uvicorn "$APP_MODULE" --host "$HOST" --port "$PORT"


