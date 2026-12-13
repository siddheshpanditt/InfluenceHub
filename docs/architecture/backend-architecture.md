# Backend Architecture

The InfluenceHub backend is built with **FastAPI** (`backend/app/main.py`) using asynchronous Python (`async/await`), **Motor** (`motor.motor_asyncio`) for non-blocking MongoDB I/O, **Pydantic v2** schemas for strict input validation, and modular router composition.

---

## Modular Directory Structure

```text
backend/
├── app/
│   ├── main.py              # FastAPI app, lifespan hook, CORS, WS endpoint, global error handler
│   ├── config.py            # Environment settings (Settings dataclass)
│   ├── database.py          # AsyncIOMotorClient lifecycle, index creation, idempotent seed_database
│   ├── middleware.py        # Sliding-window RateLimitMiddleware + security headers
│   ├── realtime.py          # NotificationWSManager for live WebSocket fan-out
│   ├── security.py          # bcrypt hashing, JWT access/refresh rotation, RBAC dependencies, audit helper
│   ├── seed_data.py         # Demo creators, portfolios, campaigns, contracts, invoices, agency clients
│   └── routers/
│       ├── auth.py          # /api/auth/* (register, login, refresh, logout, me, profile)
│       ├── influencers.py   # /api/influencers* & /api/portfolios* (filters, AI recommend, compare)
│       ├── campaigns.py     # /api/campaigns/* (11-stage CRUD, submissions, analytics, bulk messages)
│       ├── ai.py            # /api/ai/* (fraud-detect, DB-grounded copilot, content/ROI/listening)
│       ├── marketplace.py   # /api/marketplace/* (listings & creator applications)
│       ├── messages.py      # /api/messages/* (creator outreach threads)
│       ├── events.py        # /api/events/* (campaign calendar CRUD)
│       ├── dashboard.py     # /api/dashboard/* & /api/analytics/overview
│       ├── contracts_billing.py # /api/contracts* & /api/invoices* (e-sign, sandbox checkout)
│       ├── agency_admin.py  # /api/agency/clients & /api/admin/*
│       └── notifications.py # /api/notifications/*
└── tests/
    └── test_api.py          # Pytest integration suite with mongomock-compatible test injection
```

---

## Middleware & Error Handling Pipeline

```mermaid
flowchart LR
    Req["Incoming HTTP Request"] --> CORS["CORSMiddleware<br/>(Configured origins + *.onrender.com)"]
    CORS --> RL["RateLimitMiddleware<br/>(Auth: 30/60s, API: 120/60s per IP)"]
    RL --> Router["FastAPI Router + Pydantic Validation"]
    Router --> Handler["Endpoint Business Logic"]
    Handler --> SecHeaders["Attach X-Content-Type-Options: nosniff<br/>& X-Frame-Options: DENY"]
    Router -.->|Unhandled Exception| ExHandler["global_exception_handler<br/>500 JSON {success: false, detail}"]
```

---

## Key Engineering Characteristics

- **Database Dependency Injection (`get_db`, `set_test_db`)**: Enables live MongoDB Atlas execution in production and isolated in-memory database injection during `pytest` runs without network flakiness.
- **Centralized Notifications (`push_notification`)**: Persists alert documents in MongoDB `notifications` AND broadcasts them over active WebSocket sessions in `ws_manager`.
- **Audit Logging**: Auth events, campaign stage transitions, contract signatures, and administrative actions record entries into `audit_logs` with `actor_id`, `action`, `resource`, and UTC ISO timestamp.
