# InfluenceHub Product Roadmap

Status legend:
- **Completed** — Verified in codebase and running in live environment.
- **In Progress** — Implemented as an integration interface or actively expanding.
- **Planned** — Scheduled on upcoming engineering milestones.

---

## Phase 1: Core SaaS Platform & Architecture
- [x] **Completed**: Modular FastAPI router architecture (`auth`, `campaigns`, `influencers`, `ai`, `marketplace`, `messages`, `events`, `dashboard`, `contracts_billing`, `agency_admin`, `notifications`)
- [x] **Completed**: MongoDB Atlas (`influencehub_db`) Motor async integration with automated index initialization (`ensure_indexes`)
- [x] **Completed**: `bcrypt` password hashing + JWT access tokens + JTI-tracked rotating refresh tokens
- [x] **Completed**: Four-role RBAC (`company`, `influencer`, `agency`, `admin`) and `audit_logs`
- [x] **Completed**: Linear/Stripe-inspired neutral SaaS UI redesign (`AppShell`, `CommandPalette ⌘K`, reusable design-system components, lazy-loaded routes)

## Phase 2: AI Influencer Discovery
- [x] **Completed**: Multi-parameter filtering (`platform`, `country`, `city`, `language`, `niche`, `content_type`, `past_brand`, followers, engagement rate, max INR cost, keyword query)
- [x] **Completed**: Deterministic weighted AI match engine (`match_score`, `engagement_score`, `audience_compatibility`, `expected_reach`, `estimated_cost_inr`, `risk_score`, explanation badges)
- [x] **Completed**: Side-by-side multi-creator comparison table/modal
- [ ] **Planned**: Verified third-party Meta Graph API & YouTube Data API v3 OAuth sync for real-time private creator insights

## Phase 3: Creator Intelligence & Fraud Detection
- [x] **Completed**: Evidence-based authenticity audit (`/api/ai/fraud-detect`) with scale engagement checks, post-variance checks, confidence levels, and `data_source` transparency
- [x] **Completed**: Unverified-handle safeguard (refuses to fabricate fake-follower claims when creator metrics are unverified)
- [ ] **Planned**: NLP comment sentiment & spam-pattern classification on live webhook payloads

## Phase 4: Campaign Automation & AI Copilot
- [x] **Completed**: 11-stage Campaign Studio (`draft` -> `completed`) with both Table List and Kanban Pipeline views
- [x] **Completed**: Deliverable submission & brand approval/revision workflow (`/api/campaigns/{id}/submissions`)
- [x] **Completed**: DB-connected AI Copilot (`/api/ai/copilot` + `CopilotPage.jsx`) querying real MongoDB creators, campaigns, and budgets with confirmation prompts
- [x] **Completed**: Dedicated Content Studio (`ContentStudio.jsx`) for captions, hashtags, outreach drafts, and scheduling

## Phase 5: Analytics & Reporting
- [x] **Completed**: Cross-campaign analytics dashboard (spend, reach, engagement, ROI, leaderboard)
- [x] **Completed**: Dedicated Reports & Export Center (`ReportsPage.jsx`) supporting live CSV downloads & printable PDF summaries
- [ ] **In Progress**: Custom scheduled PDF digest delivery via SMTP (`SMTP_HOST` configuration-ready)

## Phase 6: Contracts & Payments
- [x] **Completed**: AI-assisted contract creation and dual-party digital signature recording (`/api/contracts`)
- [x] **Completed**: Milestone invoice generation with GST breakdown and explicit sandbox Razorpay/Stripe checkout (`POST /api/invoices/{id}/sandbox-checkout`)
- [ ] **In Progress**: Live Razorpay Route & Stripe Connect production webhook verification (requires verified merchant KYC & secret keys)

## Phase 7: Agency & Super Admin Portals
- [x] **Completed**: Multi-client Agency Workspace (`AgencyDashboard.jsx` & `/api/agency/clients`)
- [x] **Completed**: Super Admin Governance Portal (`AdminDashboard.jsx` & `/api/admin/*`) with user activation toggles & audit inspection
- [ ] **Planned**: Custom domain white-label portal branding & granular team permission sets

## Phase 8: Scale, Real-Time & DevOps
- [x] **Completed**: WebSocket notification manager (`WS /ws/notifications/{user_id}`) integrated into `AppShell`
- [x] **Completed**: Dockerfiles, `docker-compose.yml`, `render.yaml`, and GitHub Actions CI (`pytest` + Vite build)
- [ ] **Planned**: Redis-backed distributed rate limiting and Celery worker queue for high-volume creator indexing
