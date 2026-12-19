#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cd backend
"${PYTHON_BIN:-python3}" -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
if [ ! -f .env ]; then cp .env.example .env; fi
python - <<'PY'
from pathlib import Path
import secrets
p=Path('.env'); s=p.read_text(); lines=s.splitlines(); found=False
for i,line in enumerate(lines):
 if line.startswith('JWT_SECRET='):
  found=True
  if not line.split('=',1)[1].strip(): lines[i]='JWT_SECRET='+secrets.token_hex(32)
if not found: lines.append('JWT_SECRET='+secrets.token_hex(32))
p.write_text('\n'.join(lines)+'\n');p.chmod(0o600)
PY
cd ../frontend
npm install
cd ..
echo 'Edit backend/.env with existing PostgreSQL password and Groq key, then run ./start-backend.sh and ./start-frontend.sh in separate terminals.'
