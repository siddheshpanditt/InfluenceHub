# Contributing to InfluenceHub

Thank you for your interest in contributing to **InfluenceHub**! Whether you are fixing a UI spacing bug, improving deterministic AI scoring, expanding backend test coverage, or refining documentation, we welcome well-crafted pull requests.

---

## Local Development Setup

### Prerequisites
- **Node.js** 18+ and `npm`
- **Python** 3.11+ (`venv` recommended)
- **MongoDB Atlas** cluster URI (or local MongoDB `7.x` instance)

### 1. Clone & Configure Environment
```bash
git clone https://github.com/siddheshpanditt/InfluenceHub.git
cd InfluenceHub
cp backend/.env.example backend/.env
```
Populate `MONGODB_URL` and `JWT_SECRET_KEY` inside `backend/.env`. Do not commit `.env` files.

### 2. Backend Setup (FastAPI)
```bash
python3 -m venv backend/venv
source backend/venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --port 8000
```
API docs become available at `http://localhost:8000/docs`.

### 3. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
The SPA launches at `http://localhost:3000`.

---

## Coding Conventions

- **Python / FastAPI**: PEP 8 formatting, explicit Pydantic schemas for request payloads, async Motor queries, RBAC checks on protected routes, and descriptive HTTP status codes.
- **React / Tailwind CSS**: Keep components modular under `frontend/src/components/`; reuse design-system primitives from `frontend/src/components/ds/`; preserve `tabular-nums` on financial/analytics values and ensure responsive layouts on mobile (`375px`), tablet (`768px`), and desktop (`1440px`).
- **Data Integrity**: Never fabricate creator metrics, customer logos, or live payment captures. Clearly mark sample/estimated insights with provenance metadata.

---

## Branch & Commit Conventions

- **Branches**:
  - `feat/<short-topic>` for new capabilities
  - `fix/<short-topic>` for bug fixes
  - `docs/<short-topic>` for architecture or API docs
- **Conventional Commits**:
  - `feat: add kanban stage filter to campaign studio`
  - `fix: resolve horizontal overflow on mobile discovery drawer`
  - `docs: update endpoints reference for sandbox billing`
  - `test: add refresh token rotation integration test`

---

## Verification Before Submitting a PR

1. Backend tests pass:
   ```bash
   backend/venv/bin/python -m pytest -v backend/tests/test_api.py
   ```
2. Frontend production build succeeds with zero errors:
   ```bash
   cd frontend && npm run build
   ```
3. Verify no secrets or `.env` files are staged (`git status`).
