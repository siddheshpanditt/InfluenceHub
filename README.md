<div align="center">
  <img src="docs/assets/banner.svg" alt="InfluenceHub — AI-First Influencer Marketing & Creator Intelligence Platform" width="100%" />

  <br /><br />

  <img src="docs/assets/logo.svg" alt="InfluenceHub Logo" width="56" height="56" />

  <h1>InfluenceHub</h1>

  <p><strong>Creator Marketing, Powered by Intelligence.</strong></p>
  <p>An AI-first Influencer Marketing, Creator Intelligence, Campaign Automation & Multi-Client Agency SaaS platform built with React, FastAPI, and MongoDB Atlas.</p>

  <p>
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/Vite-4.5-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/FastAPI-0.104+-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.12" />
    <img src="https://img.shields.io/badge/MongoDB_Atlas-Motor-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
    <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
    <img src="https://img.shields.io/badge/License-MIT-zinc?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="https://influencehub-web.onrender.com">Live App (Render)</a> •
    <a href="https://influencehub-api-yxzm.onrender.com/docs">Live OpenAPI Docs</a> •
    <a href="docs/architecture/system-architecture.md">Architecture</a> •
    <a href="docs/api/endpoints-reference.md">API Reference</a> •
    <a href="docs/market-research/competitor-analysis.md">Market Research</a> •
    <a href="docs/ROADMAP.md">Roadmap</a>
  </p>
</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement & Our Solution](#problem-statement--our-solution)
- [Product Vision](#product-vision)
- [Key Capabilities](#key-capabilities)
- [Application Previews](#application-previews)
- [Technology Stack](#technology-stack)
- [System Architecture & Campaign Lifecycle](#system-architecture--campaign-lifecycle)
- [User Roles & Workspaces](#user-roles--workspaces)
- [Project Structure](#project-structure)
- [Local Setup & Installation](#local-setup--installation)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [Security Practices](#security-practices)
- [Deployment (Render & Docker)](#deployment-render--docker)
- [Documentation Index](#documentation-index)
- [Contributing & License](#contributing--license)

---

## Project Overview

**InfluenceHub** unifies creator discovery, evidence-based authenticity verification, 11-stage campaign execution, contracts, sandbox billing, executive analytics, and multi-client agency management inside a Linear/Stripe-inspired interface backed by **FastAPI** and **MongoDB Atlas**.

Unlike generic dashboards or brittle template mockups, every workflow in InfluenceHub connects directly to live MongoDB Atlas collections, pulls real creator profiles and latest uploads via free public YouTube feeds (`youtube_public_live_feed` / `youtube_public_registry`), maintains transparent estimation labels (`pricing_is_estimate`), and enforces role-based access control across 4 distinct workspaces.

---

## Problem Statement & Our Solution

| Traditional Influencer Marketing Pain Point | InfluenceHub Architecture Solution |
|---|---|
| Fragmented spreadsheets for creator lists, contracts, deliverables, and invoices | Unified **11-Stage Campaign Studio** (`draft` → `completed`) with List & Kanban views, e-signable contracts, and GST invoices |
| Black-box "fake follower %" accusations without clear evidence | **Evidence-Based Authenticity Engine** (`/api/ai/fraud-detect`) citing engagement-to-scale checks, post variance, confidence levels, and data sources |
| Static AI chat widgets disconnected from workspace state | **DB-Connected AI Copilot** (`/api/ai/copilot`) querying live MongoDB `influencers`, `campaigns`, and `invoices` with explicit confirmation before mutations |
| High enterprise minimums locking out SMBs, D2C brands, and Indian creators | INR-first budget estimation, accessible creator portal, and transparent tier structure |
| Clunky agency multi-brand switching | Dedicated **Agency Command Center** managing client brands, monthly retainers, creator rosters, and campaign counts |

---

## Product Vision

Empower D2C brands, marketing agencies, startups, and creators—especially in fast-growing INR and global markets—with an **intelligent, trustworthy, single-pane-of-glass creator marketing OS** that balances enterprise rigor with consumer-grade UX.

---

## Key Capabilities

### AI & Creator Intelligence
- **Weighted AI Match Engine (`/api/influencers/recommend`)**: Scores creators across content relevance (`25%`), engagement quality (`20%`), audience compatibility (`20%`), budget fit (`13%`), location match (`12%`), and platform fit (`10%`), outputting match scores, expected reach estimates, INR cost estimates, risk scores, and transparent match reasons.
- **Evidence-Based Fraud Audit (`/api/ai/fraud-detect`)**: Inspects engagement-to-follower scale and post-level variance on database profiles while refusing to fabricate fake-follower accusations on unverified external handles.
- **DB-Grounded AI Copilot (`/copilot`)**: Supports natural-language discovery (`"Find Indian technology influencers under ₹5,000"`), top-campaign queries, budget ROI checks, creator comparisons, and confirmed action proposals.
- **AI Content Studio (`/content-studio`)**: Generates structured campaign briefs, platform-specific captions, hashtag clusters, and scheduling helpers.

### Full-Lifecycle Campaign Execution
- **11-Stage Pipeline**: `draft` → `published` → `applications` → `shortlisted` → `negotiation` → `contract` → `content_creation` → `approval` → `publishing` → `tracking` → `completed`.
- **Two-Way Creator Marketplace & CRM (`/marketplace`, `/messages`)**: Creators apply to open brand briefs, negotiate deliverables, and submit content links for brand approval or revision.
- **Digital Contracts & Sandbox Billing (`/billing`)**: Generate creator agreements, record dual-party signatures, issue GST-itemized INR invoices, and run explicit **Sandbox Mode** Razorpay/Stripe checkouts.
- **Real-Time WebSockets & Command Palette**: Live WebSocket push alerts (`WS /ws/notifications/{user_id}`) and keyboard-first `⌘K` / `Ctrl+K` global workspace navigation.
- **Executive Analytics & Reporting (`/analytics`, `/reports`)**: Interactive Recharts visualizations, campaign comparison charts, CSV data export, and printable PDF reports.

---

## Application Previews

> All screenshots below were captured directly from the running redesigned InfluenceHub application.

<table>
  <tr>
    <td width="50%">
      <strong>Enterprise Landing Page</strong><br />
      <img src="docs/screenshots/landing.png" alt="InfluenceHub Landing Page" />
    </td>
    <td width="50%">
      <strong>Brand Campaign Studio (11-Stage Kanban)</strong><br />
      <img src="docs/screenshots/brand-dashboard.png" alt="Brand Dashboard Kanban" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>AI Creator Discovery & Matching</strong><br />
      <img src="docs/screenshots/discovery.png" alt="AI Influencer Discovery" />
    </td>
    <td width="50%">
      <strong>DB-Connected AI Copilot</strong><br />
      <img src="docs/screenshots/copilot.png" alt="AI Campaign Copilot" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Executive Analytics & ROI Charts</strong><br />
      <img src="docs/screenshots/analytics.png" alt="Analytics Dashboard" />
    </td>
    <td width="50%">
      <strong>Multi-Client Agency Workspace</strong><br />
      <img src="docs/screenshots/agency-dashboard.png" alt="Agency Workspace" />
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <strong>Creator & Influencer Portal</strong><br />
      <img src="docs/screenshots/influencer-dashboard.png" alt="Influencer Dashboard" width="70%" />
    </td>
  </tr>
</table>

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 4.5, Tailwind CSS 3, Lucide Icons, Recharts, React Router v6, Axios, React Hot Toast |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, Uvicorn (ASGI), Starlette RateLimitMiddleware |
| **Database** | MongoDB Atlas (`influencehub_db`), `motor` async driver, automated compound index setup |
| **Security & Auth** | `bcrypt` password hashing, HS256 JWT access + JTI-tracked rotating refresh tokens, RBAC, `audit_logs` |
| **Real-Time** | FastAPI native WebSockets (`/ws/notifications/{user_id}`) |
| **DevOps & CI/CD** | Docker, Docker Compose, Render (`render.yaml`), GitHub Actions (`.github/workflows/ci.yml`), `pytest` |

---

## System Architecture & Campaign Lifecycle

```mermaid
flowchart TB
    Browser["React 18 + Vite SPA<br/>(AppShell, Cmd+K Palette, Lazy Routes)"] -->|HTTPS REST + Bearer JWT| API["FastAPI Server (backend/app/main.py)<br/>CORS + RateLimitMiddleware + Security Headers"]
    Browser <-->|WebSocket| WS["NotificationWSManager<br/>/ws/notifications/{user_id}"]
    API --> Routers["Modular Routers:<br/>auth, influencers, campaigns, ai, marketplace,<br/>contracts_billing, agency_admin, dashboard, notifications"]
    Routers -->|Motor Async Driver| Atlas[("MongoDB Atlas<br/>influencehub_db")]
    Routers -->|Push Updates| WS
```

Detailed architectural breakdowns and 7 additional Mermaid diagrams (Frontend, Backend, Database ER, AI Pipeline, Auth Rotation, Campaign Lifecycle, Payment Lifecycle, Notification Flow) live in [docs/architecture/system-architecture.md](docs/architecture/system-architecture.md).

---

## User Roles & Workspaces

| Role (`userType`) | Primary Route | Onboarding Path | Permissions Scope |
|---|---|---|---|
| `company` (Brand) | `/company-dashboard` | `/register?type=company` | Campaign creation, AI Discovery/Copilot, live `@handle` lookup, approvals, contracts, billing, exports |
| `influencer` (Creator) | `/influencer-dashboard` | `/creator-register` | Media kit portfolio, official channel verification, marketplace applications, deliverable uploads, contract signing, payouts |
| `agency` | `/agency-dashboard` | `/register?type=agency` | Multi-client brand roster, monthly retainers, shared cross-brand campaigns |
| `admin` (Super Admin) | `/admin-dashboard` | Backend RBAC Provisioned | Platform KPI oversight, user activation/suspension controls, security `audit_logs` |

*(Users register real accounts stored in MongoDB Atlas via `/register` or `/creator-register` — no hardcoded demo logins exist in production.)*

---

## Project Structure

```text
InfluenceHub/
├── .github/
│   ├── ISSUE_TEMPLATE/         # Bug report & feature request templates
│   ├── workflows/ci.yml        # GitHub Actions CI (pytest + Vite build + secrets scan)
│   └── PULL_REQUEST_TEMPLATE.md
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI entrypoint, middleware, WebSockets, health probe
│   │   ├── config.py           # Environment configuration
│   │   ├── database.py         # Motor async client, ensure_indexes, idempotent seed_database
│   │   ├── middleware.py       # Sliding-window RateLimitMiddleware & HTTP security headers
│   │   ├── realtime.py         # WebSocket connection manager
│   │   ├── security.py         # bcrypt, JWT access/refresh JTI rotation, RBAC, audit logs
│   │   ├── seed_data.py        # Seeded creators, portfolios, campaigns, contracts, invoices
│   │   └── routers/            # auth, influencers, campaigns, ai, marketplace, messages, events,
│   │                           # dashboard, contracts_billing, agency_admin, notifications
│   ├── tests/test_api.py       # Integration tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── public/favicon.svg      # InfluenceHub geometric mark
│   ├── src/
│   │   ├── components/
│   │   │   ├── ds/             # Design system primitives (Button, Badge, Card, PageHeader, Skeleton)
│   │   │   ├── Layout/         # AppShell (14-item sidebar + topbar), Footer
│   │   │   ├── CommandPalette.jsx
│   │   │   └── ErrorBoundary.jsx
│   │   ├── contexts/AuthContext.jsx
│   │   ├── pages/              # Home, Dashboards (Brand/Creator/Agency/Admin), Discovery,
│   │   │                       # CopilotPage, ContentStudio, Marketplace, Analytics, ReportsPage, BillingContracts
│   │   ├── utils/api.js        # Axios client + token refresh interceptors
│   │   ├── App.jsx             # React.lazy routes + AppShell layout routing
│   │   └── index.css           # Neutral SaaS tokens & responsive utility rules
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── api/                    # Full REST & WS API documentation
│   ├── architecture/           # System, Frontend, Backend, DB, AI, Auth, Security, Deployment specs
│   ├── assets/                 # SVG logo & README hero banner
│   ├── market-research/        # 8 competitor & positioning research documents
│   ├── screenshots/            # Real application UI captures
│   └── ROADMAP.md              # Phase-by-phase engineering tracker
├── docker-compose.yml
├── render.yaml
├── .env.example
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```

---

## Local Setup & Installation

### 1. Environment Variables
Copy the template and configure your MongoDB Atlas URI and JWT secret:
```bash
cp backend/.env.example backend/.env
```
Key variables (see full list in [`.env.example`](.env.example)):
- `MONGODB_URL` — MongoDB Atlas SRV connection string (or `mongodb://localhost:27017`)
- `DATABASE_NAME` — `influencehub_db`
- `JWT_SECRET_KEY` — Strong random string for signing JWTs
- `CORS_ORIGINS` — Comma-separated allowed origins (e.g., `http://localhost:3000`)
- `VITE_API_URL` *(in `frontend/.env`)* — Backend URL (`http://localhost:8000` locally)

### 2. Backend Setup (FastAPI)
```bash
python3 -m venv backend/venv
source backend/venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --port 8000
```
Verify backend health: `curl http://localhost:8000/api/health`

### 3. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Testing & Quality Assurance

Run the automated backend integration suite and frontend production bundle verification:

```bash
# Backend pytest suite (uses isolated test DB injection)
backend/venv/bin/python -m pytest -v backend/tests/test_api.py

# Frontend production build check
cd frontend && npm run build
```

All PRs and pushes to `main` automatically run `backend-tests`, `frontend-build`, and `security-checks` via [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

---

## Security Practices

- **Passwords & Tokens**: Salted `bcrypt` hashes, HS256 JWT access tokens (`120m` expiry), and JTI-tracked rotating refresh tokens (`14d` expiry) with server-side logout revocation.
- **Role & Ownership Guards**: Public registration blocks `admin` escalation; mutations check resource `owner_id` or `admin` privilege.
- **Abuse Protection**: Sliding-window per-IP rate limiter (`30 req/60s` for `/api/auth/*`, `120 req/60s` for `/api/*`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`.
- **Sandbox Payment Transparency**: Checkout calls run explicitly as sandbox workflows (`gateway`: `razorpay` | `stripe`) and never simulate live financial settlement without verified credentials.

See [SECURITY.md](SECURITY.md) and [docs/architecture/security-architecture.md](docs/architecture/security-architecture.md).

---

## Deployment (Render & Docker)

### Option A: Render Blueprint (`render.yaml`)
Push to `main` and import the repository in Render using [`render.yaml`](render.yaml):
- **Web Service (`influencehub-api`)**: Builds `pip install -r backend/requirements.txt`, starts Uvicorn, health checks `/api/health`.
- **Static Site (`influencehub-web`)**: Builds `cd frontend && npm ci && npm run build`, publishes `frontend/dist` with SPA fallback routing (`/* -> /index.html`).

### Option B: Docker Compose
```bash
docker compose up --build
```
Starts MongoDB (`27017`), FastAPI (`8000`), and the Nginx-served React frontend (`3000`).

---

## Documentation Index

- **Architecture**: [System](docs/architecture/system-architecture.md) · [Frontend](docs/architecture/frontend-architecture.md) · [Backend](docs/architecture/backend-architecture.md) · [Database](docs/architecture/database-architecture.md) · [AI Engine](docs/architecture/ai-architecture.md) · [Auth](docs/architecture/authentication-architecture.md) · [Deployment](docs/architecture/deployment-architecture.md) · [Security](docs/architecture/security-architecture.md)
- **API Reference**: [API Overview](docs/api/README.md) · [Endpoints Reference](docs/api/endpoints-reference.md)
- **Market & Strategy Research**: [Market Overview](docs/market-research/market-overview.md) · [Competitor Analysis](docs/market-research/competitor-analysis.md) · [Feature Matrix](docs/market-research/competitor-feature-matrix.md) · [Pricing Analysis](docs/market-research/pricing-analysis.md) · [Target Audience](docs/market-research/target-audience.md) · [Market Opportunities](docs/market-research/market-opportunities.md) · [Product Positioning](docs/market-research/product-positioning.md) · [Unique Value Proposition](docs/market-research/unique-value-proposition.md)
- **Roadmap**: [docs/ROADMAP.md](docs/ROADMAP.md)

---

## Contributing & License

- Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Licensed under the [MIT License](LICENSE) © 2026 Siddhesh Pandit (`panditsiddhesh1@gmail.com`).
