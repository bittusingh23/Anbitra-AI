#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/backend"
source .venv/bin/activate
alembic upgrade head
exec python -m uvicorn app.main:app --reload
