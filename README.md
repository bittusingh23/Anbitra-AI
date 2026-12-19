# LumiLearn — final feature development edition

Preserves the original React UI and existing PostgreSQL migration chain. Adds landing page, AI-generated course lessons, semantic PDF retrieval with persistent ChromaDB and MiniLM embeddings, English OCR fallback, password-confirmed account deletion and optional Docker deployment.

## Local Ubuntu setup (recommended for existing database)
- Keep your original project and database as backup. Use Python 3.12 or 3.13 (ML packages may not support 3.14), Node 24, PostgreSQL and internet access. Install OCR: `sudo apt install tesseract-ocr tesseract-ocr-eng`.
- Run `PYTHON_BIN=python3.12 bash setup.sh` (or python3.13 if installed). This installs dependencies including PyTorch; several GB of disk space may be needed. If using a previously created incompatible .venv, remove only that virtual environment first.
- Edit `backend/.env`: set existing DB_PASSWORD and GROQ_API_KEY; keep generated JWT_SECRET. The model can be changed to one available in your Groq account.
- Run `bash start-backend.sh` and `bash start-frontend.sh` in separate terminals. Open http://localhost:5173. Swagger at http://127.0.0.1:8000/docs.
- Alembic upgrades existing migration chain. If users table exists without migration history, stop and inspect rather than dropping tables or stamping blindly.
- First PDF request downloads the MiniLM embedding model. OCR is English only. PDFs are limited to 20 MB and 200 pages; extracted chunks are stored locally in backend/storage/chroma and retrieved excerpts are sent to Groq. Avoid sensitive PDFs.

## Optional Docker deployment (separate database)
Copy root `.env.example` to `.env`, fill DB_PASSWORD, GROQ_API_KEY and JWT_SECRET (generate with `python3 -c 'import secrets; print(secrets.token_hex(32))'`). Run `docker compose up --build`. Open http://localhost:8000. Docker uses a new isolated PostgreSQL volume, not your existing local database. Do not delete volumes unless intentionally deleting data. This is a local deployment recipe, not a hardened public deployment.

## Acceptance checks
Register, log in, generate notes/flashcards/quiz/roadmap, open a course lesson and mark complete, ask a text PDF and scanned English PDF, inspect records in pgAdmin, change password, test account deletion only with a disposable account. Run `cd backend && python -m pytest` after setup and `cd frontend && npm run build` from project root.

## Known limitations and verification
Python syntax and shell syntax checked. Frontend build attempt was blocked by missing dependencies and npm registry DNS failure in the build environment. Live PostgreSQL, Groq, ChromaDB, OCR, Docker and end-to-end tests were not run. The included test is not executed here. AI lessons are generated on demand, not a reviewed fixed curriculum; AI outputs can be wrong. Quiz scores are client-reported. Some original profile/photo and notification UI remains local/preferences only; no email delivery. Analytics uses recent records. Browser tokens use local/session storage; no refresh token, distributed rate limiting, TLS or production security audit. Public deployment needs further hardening and testing. Account deletion removes DB records and indexed PDF chunks, not external provider logs or backups. No secrets are included.
