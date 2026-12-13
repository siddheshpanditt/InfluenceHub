# InfluenceHub — AI Influencer Marketing Platform

> Startup-ready influencer marketing SaaS built with **FastAPI**, **MongoDB Atlas (Motor)**, **JWT Authentication**, and **React + Vite + Tailwind CSS**.

- **Live Web App:** https://influencehub-web.onrender.com
- **Live API:** https://influencehub-api-yxzm.onrender.com
- **API Docs (Swagger):** https://influencehub-api-yxzm.onrender.com/docs
- **Health Endpoint:** https://influencehub-api-yxzm.onrender.com/api/health

---

## Core Capabilities

- **JWT Authentication & Role Workspaces:** Brand/Company (`company`) and Creator/Influencer (`influencer`) registration, login, session validation (`/api/auth/me`), and editable account settings (`/settings`).
- **MongoDB Atlas Persistence:** Collections for `users`, `influencers`, `portfolios`, `campaigns`, `messages`, `events`, `marketplace_brands`, `marketplace_influencers`, `applications`, and `collaborations` with automatic index creation and idempotent initial seeding.
- **Company Workflow:** 4-step Campaign Setup with validation, AI creator matching & brand-fit scoring, campaign comparison charts, active/paused status toggling, and outreach history.
- **Creator Workflow:** Collaboration tracker with live earnings breakdown, status progression (`pending` → `active` → `completed`), brand brief applications, and rich creator portfolios (`/portfolios`).
- **Marketplace:** Publish brand briefs, search & filter creators, bookmark/shortlist creators, apply to briefs, and accept/decline applications (accepting auto-creates a collaboration).
- **AI Tools Suite (9 Tools):** Fraud Detection, Message Generator, Content Generator, Hashtag Generator, Audience Analyzer, Competitor Analyzer, ROI Calculator, Trend Analyzer, and Performance Optimizer.
- **Campaign Calendar & Analytics:** Full CRUD calendar events, Recharts analytics dashboards, and CSV/PDF report exports.
- **Responsive Design:** Built for Desktop/Mac (`1440px+`), Tablet (`768px–1024px`), and Mobile (`375px+`).

---

## Project Structure

```text
InfluenceHub/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, lifespan, CORS, /api/health
│   │   ├── config.py            # Environment settings
│   │   ├── database.py          # Async Motor MongoDB client, indexes, seeding
│   │   ├── security.py          # bcrypt password hashing & PyJWT auth
│   │   ├── seed_data.py         # Initial creators, portfolios, campaigns, events
│   │   └── routers/
│   │       ├── auth.py          # /api/auth/*
│   │       ├── campaigns.py     # /api/campaigns/*
│   │       ├── influencers.py   # /api/influencers, /api/portfolios
│   │       ├── messages.py      # /api/messages/*
│   │       ├── events.py        # /api/events/*
│   │       ├── marketplace.py   # /api/marketplace/*
│   │       ├── dashboard.py     # /api/dashboard/*, /api/analytics/overview
│   │       └── ai.py            # /api/ai/*
│   ├── tests/test_api.py        # Async FastAPI + mongomock-motor pytest suite
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── contexts/            # AuthContext, CampaignContext
│   │   ├── pages/               # Dashboards, Marketplace, AI Tools, Calendar, Settings
│   │   ├── components/          # Responsive Navbar, ChatBot, MessageGenerator, AI widgets
│   │   └── utils/api.js         # Centralized API client with Bearer JWT headers
│   └── package.json
└── render.yaml                  # Render Blueprint (API Web Service + Static Frontend)
```

---

## Local Development Setup

### 1. Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Add your MONGODB_URL & JWT_SECRET_KEY
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000`.

### Demo Accounts (Seeded Automatically)
- **Company:** `demo@company.com` / `password123`
- **Influencer:** `demo@influencer.com` / `password123`

---

## Running Tests & Production Build

```bash
# Backend integration tests
backend/venv/bin/python -m pytest -v backend/tests/test_api.py

# Frontend production build
cd frontend && npm run build
```

---

## Render Deployment

Configured via [`render.yaml`](./render.yaml):
1. Connect this GitHub repo as a **Render Blueprint**.
2. Set `MONGODB_URL` on `influencehub-api`.
3. Set `VITE_API_BASE_URL` on `influencehub-web` to `https://<your-api-service>.onrender.com/api`.
