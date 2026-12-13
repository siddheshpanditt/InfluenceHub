# System Architecture

InfluenceHub is an AI-first Influencer Marketing & Creator Intelligence SaaS platform built with a React + Vite + Tailwind CSS single-page frontend, a modular FastAPI asynchronous Python backend, MongoDB Atlas persistence via Motor, and WebSocket real-time delivery.

---

## High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Tier (Browser / Tablet / Mobile)"]
        UI["React 18 + Vite SPA<br/>(AppShell, CommandPalette, Recharts)"]
        WSClient["WebSocket Client<br/>/ws/notifications/{user_id}"]
    end

    subgraph Edge["Render Edge & API Gateway"]
        Static["Render Static Site<br/>influencehub-web.onrender.com"]
        FastAPI["FastAPI Uvicorn Server<br/>influencehub-api-yxzm.onrender.com"]
        MW["RateLimitMiddleware + CORS + Security Headers"]
    end

    subgraph Core["Application Layer (FastAPI Routers)"]
        Auth["Auth Router (/api/auth)"]
        Discovery["Influencer Discovery (/api/influencers)"]
        Campaigns["Campaign Studio (/api/campaigns)"]
        AI["AI Engine & Copilot (/api/ai)"]
        Marketplace["Marketplace & CRM (/api/marketplace, /api/messages)"]
        Billing["Contracts & Sandbox Billing (/api/contracts, /api/invoices)"]
        Workspaces["Agency & Admin (/api/agency, /api/admin)"]
        WSManager["NotificationWSManager (realtime.py)"]
    end

    subgraph Data["Persistence & External Services"]
        Mongo[("MongoDB Atlas<br/>influencehub_db")]
        PaySandbox["Razorpay / Stripe Sandbox<br/>(Verification / Config-Driven)"]
        AISvc["Deterministic Intelligence +<br/>Optional OpenAI Integration"]
    end

    UI -->|HTTPS JSON + JWT Bearer| FastAPI
    Static -->|Serves SPA Assets| UI
    WSClient <-->|Bi-directional WS| WSManager
    FastAPI --> MW
    MW --> Auth & Discovery & Campaigns & AI & Marketplace & Billing & Workspaces
    Core -->|Motor Async Driver| Mongo
    Billing --> PaySandbox
    AI --> AISvc
    Campaigns & Billing & Marketplace -->|Push Events| WSManager
```

---

## Request & Response Communication Flow

```mermaid
sequenceDiagram
    participant U as User (Brand / Creator / Agency / Admin)
    participant FE as React SPA (axios client)
    participant MW as FastAPI RateLimitMiddleware
    participant RT as Router + RBAC Dependency
    participant DB as MongoDB Atlas (Motor)
    participant WS as NotificationWSManager

    U->>FE: Trigger UI action (e.g. Advance Campaign Stage)
    FE->>MW: PATCH /api/campaigns/{id} + Authorization: Bearer <JWT>
    MW->>MW: Check sliding-window rate limit (120 req/60s API, 30 req/60s Auth)
    MW->>RT: Forward request
    RT->>RT: Verify JWT signature & role via get_current_user()
    RT->>DB: Update campaign doc + insert audit_logs + insert notifications
    DB-->>RT: Acknowledged write
    RT->>WS: push_notification(owner_id, payload)
    WS-->>FE: Real-time WebSocket event
    RT-->>FE: 200 OK JSON response + X-Content-Type-Options / X-Frame-Options
```

---

## Multi-Experience Workspaces

| Role (`userType`) | Primary Landing Route | Core Capabilities |
|---|---|---|
| `company` (Brand / D2C) | `/company-dashboard` | AI Discovery, 11-Stage Campaign Studio (List + Kanban), AI Copilot, Analytics, Contracts, Sandbox Billing, Reports |
| `influencer` (Creator) | `/influencer-dashboard` | Portfolio Showcase, Marketplace Discovery & Applications, Deliverable Submissions, Contract E-Signing, Payouts |
| `agency` | `/agency-dashboard` | Multi-Client Portfolio Roster (`agency_clients`), Retainer Tracking, Shared Campaigns, White-Label Workflow Readiness |
| `admin` | `/admin-dashboard` | Platform KPI Overview, User Activation/Suspension Controls, Audit Oversight |

---

## 11-Stage Campaign Lifecycle

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> published: Brand publishes brief
    published --> applications: Creators apply via Marketplace
    applications --> shortlisted: AI Match + Fraud Audit
    shortlisted --> negotiation: Outreach & Rate Discussion
    negotiation --> contract: Dual-Party Agreement Drafted
    contract --> content_creation: Contract Signed -> Brief Active
    content_creation --> approval: Deliverable Link Submitted
    approval --> publishing: Brand Approves Asset
    publishing --> tracking: Live URL & Metrics Monitored
    tracking --> completed: Final ROI & Invoice Settled
```

---

## Contract & Sandbox Payment Lifecycle

```mermaid
sequenceDiagram
    participant Brand as Brand Owner
    participant Creator as Creator / Influencer
    participant Billing as /api/contracts & /api/invoices
    participant Sandbox as Sandbox Gateway Mode

    Brand->>Billing: POST /api/contracts (terms, amount_inr, milestones)
    Brand->>Billing: POST /api/contracts/{id}/sign
    Creator->>Billing: POST /api/contracts/{id}/sign
    Note over Billing: Status moves to "signed" when both parties sign
    Brand->>Billing: POST /api/invoices (milestone invoice generated)
    Brand->>Billing: POST /api/invoices/{id}/sandbox-checkout
    Billing->>Sandbox: Validate sandbox status (non-live test reference)
    Billing-->>Brand: Invoice marked sandbox_paid + WS alert to creator
```

---

## Real-Time Notification Architecture

```mermaid
flowchart LR
    Trigger["Campaign / Contract / Invoice / Marketplace Event"] --> Helper["push_notification(db, user_id, title, msg)"]
    Helper --> Persist["Insert into MongoDB notifications"]
    Helper --> WS["ws_manager.send_to_user(user_id, payload)"]
    WS --> Browser["AppShell Notification Bell<br/>(Live badge increment + toast)"]
```
