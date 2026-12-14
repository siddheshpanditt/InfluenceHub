<div align="center">
  <img src="docs/assets/banner.svg" alt="InfluenceHub — AI-First Influencer Marketing & Creator Intelligence Platform" width="100%" />

  <br /><br />

  <img src="docs/assets/logo.svg" alt="InfluenceHub Logo" width="56" height="56" />

  <h1>InfluenceHub</h1>

  <p><strong>Creator Marketing, Powered by Intelligence.</strong></p>
  <p>
    An AI-first Influencer Marketing, Multi-Platform Creator Intelligence (<strong>1,512+ verified profiles</strong> across YouTube, Instagram, 𝕏 Twitter, Meta Facebook &amp; Snapchat), Public Gmail Extraction, 1-Click AI Outreach, and Campaign Automation SaaS built for D2C brands, creators, and agencies.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/Vite-4.5-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/FastAPI-0.104+-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/Python-3.12+-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
    <img src="https://img.shields.io/badge/MongoDB_Atlas-Motor-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
    <img src="https://img.shields.io/badge/Currency-%E2%82%B9_INR_%2B_18%25_GST-EA580C?style=flat-square" alt="INR & GST" />
    <img src="https://img.shields.io/badge/License-MIT-zinc?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="https://influencehub-web.onrender.com"><strong>Live Web App</strong></a> •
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
- [Multi-Platform Real Creator Intelligence (1,512+ Profiles)](#multi-platform-real-creator-intelligence-1512-profiles)
- [Problem Statement & Our Solution](#problem-statement--our-solution)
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
- [Author & Maintainer](#author--maintainer)
- [Contributing & License](#contributing--license)

---

## Project Overview

**InfluenceHub** unifies multi-platform creator discovery, public contact email extraction, evidence-based authenticity verification, 11-stage campaign execution, contracts, sandbox INR billing, executive analytics, and multi-client agency management inside a responsive **Editorial Split Atelier** interface backed by **FastAPI** and **MongoDB Atlas**.

Unlike generic dashboards or brittle template mockups:
- Zero fake or hardcoded demo credentials (`demo@*` removed; real registration/login persisted in MongoDB Atlas).
- Real creator intelligence powered by free open feeds (**YouTube public channel feeds**, **XML RSS video engagement**, and **Wikidata verified registry** across YouTube, Instagram, 𝕏 Twitter, Facebook, and Snapchat).
- Native **₹ INR** creator quotes, campaign budgets, rate cards, and **18% GST** invoicing.

---

## Multi-Platform Real Creator Intelligence (1,512+ Profiles)

| Capability | How It Works (100% Free Public Sources) |
|---|---|
| **1,512+ Verified Creators** | Indexed in MongoDB Atlas (`influencers` & `portfolios`) combining curated live Indian & global YouTube feeds + [verified_multiplatform_creators.json](backend/app/data/verified_multiplatform_creators.json) built from Wikidata SPARQL ([build_1000_creators.py](backend/scripts/build_1000_creators.py)) |
| **5+ Social Platforms Linked** | Direct clickable links & filters for **YouTube** (`747+`), **Instagram** (`1,449+`), **𝕏 Twitter** (`1,356+`), **Meta Facebook** (`987+`), and **Snapchat** (`292+`) |
| **Universal Live Search (`/api/influencers/live-search`)** | Queries live YouTube public feeds for any creator name or `@handle` on demand, extracts RSS video stats + Linked Instagram (`P2003` / descriptions), and saves them directly to MongoDB |
| **Public Email & Gmail Parsing** | Extracts publicly posted business/management emails (e.g. `@gmail.com`, `@*.in`) directly from channel bios & video descriptions—never inventing fake placeholder emails |
| **1-Click Auto-Write Pitch (`AutoPitchModal`)** | Generates customized AI outreach messages pre-filled with the creator’s name, category, and detected email, plus a 1-click **Open in Gmail** compose action |
| **Honest Data Attribution** | Distinguishes `youtube_public_live_feed` / `youtube_public_registry` from `wikidata_verified_registry` and labels algorithmic price/tier figures with `pricing_is_estimate` / `followers_is_estimate` |

---

## Problem Statement & Our Solution

| Traditional Influencer Marketing Pain Point | InfluenceHub Architecture Solution |
|---|---|
| Fragmented spreadsheets for creator lists, contracts, deliverables, and invoices | Unified **11-Stage Campaign Studio** (`draft` → `completed`) with List & Kanban views, e-signable contracts, and **18% GST** invoices |
| Single-platform directories missing creators' X, Facebook, Snapchat & Gmail | Cross-platform resolver surfacing **YT + IG + 𝕏 + FB + Snapchat** handles and parsed business Gmail addresses in one card |
| Black-box "fake follower %" accusations without clear evidence | **Evidence-Based Authenticity Engine** (`/api/ai/fraud-detect`) citing engagement-to-scale checks, post variance, confidence levels, and data sources |
| Static AI chat widgets disconnected from workspace state | **DB-Connected AI Copilot** (`/api/ai/copilot`) querying live MongoDB `influencers`, `campaigns`, and `invoices` with explicit confirmation before mutations |
| USD-only pricing locking out Indian D2C brands and creators | **₹ INR-first workflows**: Creator Rate Card Calculator (`₹` + GST), Hinglish Script Studio, INR ROI Forecaster, and Razorpay/Stripe sandbox billing |

---

## Key Capabilities

### AI & Creator Intelligence
- **Weighted AI Match Engine (`/api/influencers/recommend`)**: Scores creators across content relevance (`25%`), engagement quality (`20%`), audience compatibility (`20%`), budget fit (`13%`), location match (`12%`), and platform fit (`10%`), outputting match scores, expected reach estimates, INR cost estimates, risk scores, and transparent match reasons.
- **Role-Tailored AI Suite (`/ai-tools`)**:
  - *For Creators:* **Creator Rate Card Estimator (`₹ INR + 18% GST`)** and **Hinglish / Hindi / English Script Studio**.
  - *For Brands & Agencies:* **INR ROI & Budget Forecaster**, **Evidence-Based Authenticity Audit**, and **Live Competitor Channel Benchmark**.
- **DB-Grounded AI Copilot (`/copilot`)**: Natural-language discovery (`"Find 5 Indian tech creators"`), campaign ROI checks, comparisons, and confirmed action proposals.
- **AI Content Studio (`/content-studio`)**: Structured campaign briefs, platform captions, hashtag clusters, optimal IST windows, and Social Listening keyword tracking.

### Full-Lifecycle Campaign Execution
- **11-Stage Pipeline**: `draft` → `published` → `applications` → `shortlisted` → `negotiation` → `contract` → `content_creation` → `approval` → `publishing` → `tracking` → `completed`.
- **Two-Way Creator Marketplace & CRM (`/marketplace`, `/messages`)**: Verified INR brand briefs (`2027` active cycles), real creator listings, application review, and deliverable approvals.
- **Digital Contracts & Sandbox Billing (`/billing`)**: AI-assisted agreements, dual-party e-sign guards (`brand_signed` / `influencer_signed`), itemized **18% GST INR** invoices, and explicit **Sandbox Mode** Razorpay/Stripe checkouts.
- **Real-Time WebSockets & Command Palette**: Live WebSocket push alerts (`WS /ws/notifications/{user_id}`) and keyboard-first `⌘K` / `Ctrl+K` navigation.
- **Executive Analytics & Reporting (`/analytics`, `/reports`)**: Recharts visualizations (5-platform distribution pie chart, campaign performance, live top-creator leaderboard), CSV export, and printable PDF reports.

---

## Application Previews

> Genuine captures from the InfluenceHub application (and live deployment at [`influencehub-web.onrender.com`](https://influencehub-web.onrender.com)).

<table>
  <tr>
    <td width="50%">
      <strong>Editorial Split Atelier Landing Page</strong><br />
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
| **Frontend** | React 18, Vite 4.5, Tailwind CSS 3, Framer Motion, Lucide Icons, Recharts, React Router v6, Axios, React Hot Toast |
| **Backend** | Python 3.12+, FastAPI, Pydantic v2, Uvicorn (ASGI), Starlette RateLimitMiddleware |
| **Database** | MongoDB Atlas (`influencehub_db`), `motor` async driver, automated compound index setup & bulk upsert seeding |
| **Creator Data Feeds** | Live YouTube Channel Feeds & XML RSS (`youtube_public_live_feed`), Wikidata SPARQL Registry (`P2397`, `P2003`, `P2002`, `P2013`, `P2984`) |
| **Security & Auth** | `bcrypt` password hashing, HS256 JWT access + JTI-tracked rotating refresh tokens, RBAC, `audit_logs` |
| **Real-Time** | FastAPI native WebSockets (`/ws/notifications/{user_id}`) |
| **DevOps & CI/CD** | Docker, Docker Compose, Render (`render.yaml`), GitHub Actions (`.github/workflows/ci.yml`), `pytest` |

---

## System Architecture & Campaign Lifecycle

```mermaid
flowchart TB
    Browser["React 18 + Vite SPA<br/>(AppShell, Role Nav, Cmd+K Palette, AutoPitchModal)"] -->|HTTPS REST + Bearer JWT| API["FastAPI Server (backend/app/main.py)<br/>CORS + RateLimitMiddleware + Security Headers"]
    Browser <-->|WebSocket| WS["NotificationWSManager<br/>/ws/notifications/{user_id}"]
    API --> Routers["Modular Routers:<br/>auth, influencers, campaigns, ai, marketplace,<br/>contracts_billing, agency_admin, dashboard, notifications"]
    Routers -->|Motor Async Driver| Atlas[("MongoDB Atlas<br/>influencehub_db (1,512+ Creators)")]
    Routers -->|Live Feeds & Graph| PublicFeeds["YouTube RSS/HTML + Wikidata SPARQL Registry"]
    Routers -->|Push Updates| WS
```

Detailed architectural breakdowns and additional Mermaid diagrams (Frontend, Backend, Database ER, AI Pipeline, Auth Rotation, Campaign Lifecycle, Payment Lifecycle, Notification Flow) live in [docs/architecture/system-architecture.md](docs/architecture/system-architecture.md).

---

## User Roles & Workspaces

| Role (`userType`) | Primary Route | Onboarding Path | Permissions & Capabilities |
|---|---|---|---|
| `company` (Brand) | `/company-dashboard` | `/register?type=company` | Multi-platform discovery, live `@handle` + Gmail lookup, Auto-Write Pitch, AI Copilot, 11-stage Kanban, contracts, GST billing, CSV/PDF reports |
| `influencer` (Creator) | `/influencer-dashboard` | `/creator-register` | Verified Media Kit, official channel linking, INR Rate Card + Hinglish Script AI, Marketplace applications, deliverable uploads, contract signing, INR payouts |
| `agency` | `/agency-dashboard` | `/register?type=agency` | Multi-client brand roster, monthly INR retainer tracking, shared client discovery & executive reports |
| `admin` (Super Admin) | `/admin-dashboard` | Backend RBAC Provisioned | Platform KPI oversight, user activation/suspension controls, security `audit_logs` |

*(Users register real accounts stored in MongoDB Atlas via `/register` or `/creator-register` — no hardcoded demo accounts exist.)*

---

## Project Structure

```text
InfluenceHub/
├── .github/
│   ├── ISSUE_TEMPLATE/                     # Bug report & feature request templates
│   ├── workflows/ci.yml                    # GitHub Actions CI (pytest + Vite build + secrets scan)
│   └── PULL_REQUEST_TEMPLATE.md
├── backend/
│   ├── app/
│   │   ├── data/
│   │   │   └── verified_multiplatform_creators.json  # 1,455+ multi-platform creators (YT/IG/X/FB/Snap)
│   │   ├── services/
│   │   │   └── live_creators.py            # Live YouTube search/RSS, Gmail extraction & Wikidata lookup
│   │   ├── routers/                        # auth, influencers, campaigns, ai, marketplace, messages,
│   │   │                                   # events, dashboard, contracts_billing, agency_admin, notifications
│   │   ├── main.py                         # FastAPI entrypoint, middleware, WebSockets, health probe
│   │   ├── config.py                       # Environment configuration
│   │   ├── database.py                     # Motor async client, ensure_indexes, bulk idempotent seeding
│   │   ├── middleware.py                   # Sliding-window RateLimitMiddleware & HTTP security headers
│   │   ├── realtime.py                     # WebSocket connection manager
│   │   ├── security.py                     # bcrypt, JWT access/refresh JTI rotation, RBAC, audit logs
│   │   └── seed_data.py                    # Initial campaign/contract/invoice baselines
│   ├── scripts/
│   │   └── build_1000_creators.py          # Wikidata SPARQL bulk fetcher (YT, IG, X, FB, Snapchat)
│   ├── tests/test_api.py                   # End-to-end backend API & DB integration tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── public/favicon.svg                  # Bespoke InfluenceHub SVG mark
│   ├── src/
│   │   ├── components/
│   │   │   ├── ds/                         # Design system primitives (Button, Badge, Card, PageHeader, Skeleton)
│   │   │   ├── Layout/                     # Role-aware AppShell sidebar/topbar, AuthHeader, Footer
│   │   │   ├── AutoPitchModal.jsx          # AI Outreach generator + 1-click Gmail compose
│   │   │   ├── BrandLogo.jsx               # Bespoke geometric SVG brand logo component
│   │   │   └── ErrorBoundary.jsx
│   │   ├── contexts/AuthContext.jsx
│   │   ├── pages/                          # Home, Dashboards (Brand/Creator/Agency/Admin), InfluencerSearch,
│   │   │                                   # CopilotPage, AITools, ContentStudio, Marketplace, PortfolioDetail,
│   │   │                                   # Analytics, ReportsPage, BillingContracts, Calendar, MessageCenter
│   │   ├── utils/api.js                    # Axios client + token refresh interceptors + currency formatting
│   │   ├── App.jsx                         # React.lazy routes + AppShell layout routing
│   │   └── index.css                       # Editorial design tokens & responsive utilities
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── api/                                # REST & WS API documentation
│   ├── architecture/                       # System, Frontend, Backend, DB, AI, Auth, Security specs
│   ├── assets/                             # InfluenceHub SVG logo & README banner
│   ├── market-research/                    # 8 competitor & positioning research documents
│   ├── screenshots/                        # Application UI captures
│   └── ROADMAP.md                          # Phase-by-phase engineering tracker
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

*(Optional)* Refresh the local Wikidata multi-platform creator dataset snapshot:
```bash
backend/venv/bin/python backend/scripts/build_1000_creators.py
```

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
# Backend pytest suite (uses isolated mongomock DB + verifies 1,000+ multi-platform seeding)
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

## Author & Maintainer

**Siddhesh Pandit** (`@siddheshpanditt`) — Creator & Lead Architect of InfluenceHub

<p>
  <a href="https://www.linkedin.com/in/siddheshpanditt/"><img src="https://img.shields.io/badge/LinkedIn-siddheshpanditt-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <a href="https://github.com/siddheshpanditt"><img src="https://img.shields.io/badge/GitHub-siddheshpanditt-111214?style=flat-square&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://x.com/siddheshpanditt"><img src="https://img.shields.io/badge/X-siddheshpanditt-000000?style=flat-square&logo=x&logoColor=white" alt="X" /></a>
  <a href="https://www.instagram.com/siddheshpanditt/"><img src="https://img.shields.io/badge/Instagram-siddheshpanditt-E1306C?style=flat-square&logo=instagram&logoColor=white" alt="Instagram" /></a>
  <a href="https://leetcode.com/u/siddheshpanditt/"><img src="https://img.shields.io/badge/LeetCode-siddheshpanditt-EA580C?style=flat-square&logo=leetcode&logoColor=white" alt="LeetCode" /></a>
</p>

---

## Contributing & License

- Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Licensed under the [MIT License](LICENSE) © 2026 Siddhesh Pandit (`panditsiddhesh1@gmail.com`).
