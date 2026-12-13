# Changelog

All notable changes to **InfluenceHub** are documented in this file.

---

## [3.0.0] - 2026-12-13

### Added
- **Linear/Stripe-Inspired SaaS UI Redesign**:
  - Neutral `#FAFAFA` light surface system (`index.css`), tabular numeric typography, `ErrorBoundary`, and reusable `components/ds/` primitives (`Button`, `Badge`, `Card`, `PageHeader`, `EmptyState`, `SkeletonCard`).
  - Collapsible `AppShell` sidebar navigation (14 core routes), mobile drawer, live WebSocket notification bell, Help modal, and `⌘K` / `Ctrl+K` `CommandPalette`.
  - Redesigned enterprise landing page (`Home.jsx`), dedicated `CopilotPage.jsx`, `ContentStudio.jsx`, and `ReportsPage.jsx` with CSV & PDF export workflows.
  - 11-stage Kanban + List views in `CompanyDashboard.jsx`.
- **Upgraded FastAPI & MongoDB Atlas Backend**:
  - Modular FastAPI router structure (`auth`, `influencers`, `campaigns`, `ai`, `marketplace`, `messages`, `events`, `dashboard`, `contracts_billing`, `agency_admin`, `notifications`).
  - Evidence-based Fraud Detection (`/api/ai/fraud-detect`), DB-connected AI Copilot (`/api/ai/copilot`), Contracts & Sandbox Billing (`/api/contracts`, `/api/invoices`), Agency Multi-Client Portal, Super Admin Dashboard, and WebSocket notifications.
  - Rotating JWT refresh tokens, `RateLimitMiddleware`, `audit_logs`, and `pytest` integration suite (`backend/tests/test_api.py`).
- **SaaS Repository & Architecture Documentation**:
  - Added `docs/market-research/*`, `docs/architecture/*` (with Mermaid diagrams), `docs/api/*`, `docs/ROADMAP.md`, governance docs, templates, and GitHub Actions CI.
