# Database Architecture

InfluenceHub persists all SaaS data in **MongoDB Atlas** (`influencehub_db` by default) via the asynchronous `motor` driver. Collections, unique constraints, and compound query indexes are created automatically at startup by `ensure_indexes()` in `backend/app/database.py`.

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : "holds JTI sessions"
    USERS ||--o{ CAMPAIGNS : "owns (owner_id)"
    USERS ||--o{ NOTIFICATIONS : "receives (user_id)"
    USERS ||--o{ AUDIT_LOGS : "generates (actor_id)"
    USERS ||--o{ AGENCY_CLIENTS : "manages (agency_id)"

    CAMPAIGNS ||--o{ CONTENT_SUBMISSIONS : "collects"
    CAMPAIGNS ||--o{ MESSAGES : "tracks outreach"
    CAMPAIGNS ||--o{ CONTRACTS : "governs"
    CAMPAIGNS ||--o{ INVOICES : "bills"
    CAMPAIGNS ||--o{ APPLICATIONS : "receives"

    INFLUENCERS ||--o| PORTFOLIOS : "showcases case studies"
    INFLUENCERS ||--o{ COLLABORATIONS : "participates in"
```

---

## Collections & Indexed Keys

Implemented in `backend/app/database.py` (`ensure_indexes`):

| Collection | Indexes | Purpose |
|---|---|---|
| `users` | `email` (unique), `id` (unique), `userType` | Brand, Creator, Agency, and Super Admin accounts (`password_hash`, `is_active`, profile fields) |
| `refresh_tokens` | `jti` (unique), `user_id` | Stateful JWT refresh-token rotation & revocation store |
| `audit_logs` | `created_at`, `actor_id` | Immutable security and workflow action trail |
| `notifications` | `(user_id, read)` compound | Real-time bell alerts and unread state |
| `influencers` | `id` (unique), `(platform, followers DESC)` | Creator discovery directory with transparent `data_source` tags |
| `portfolios` | `id` (unique) | Detailed creator showcase, bio, and media samples |
| `campaigns` | `id` (unique), `owner_id`, `stage` | 11-stage SaaS campaign records (`draft` through `completed`) |
| `content_submissions` | `id` (unique) | Creator deliverable links, status (`pending`/`approved`/`revision_requested`), feedback |
| `messages` | `id` (unique), `campaign_id` | Brand-creator outreach and negotiation threads |
| `events` | `id` (unique) | Campaign calendar deadlines & launch milestones |
| `marketplace_brands` | `id` (unique) | Open brand collaboration briefs |
| `marketplace_influencers` | `id` (unique) | Open creator collaboration listings |
| `applications` | `id` (unique) | Creator applications to brand marketplace campaigns |
| `collaborations` | `id` (unique) | Active creator-brand deal states |
| `contracts` | `id` (unique) | AI-drafted agreements with dual-party signature timestamps |
| `invoices` | `id` (unique) | INR payment milestones & sandbox checkout state |
| `agency_clients` | `id` (unique) | Multi-client agency roster & monthly retainer budgets |
| `social_listening` | `id` (unique) | Tracked keywords, mentions, and sentiment signals |

---

## Initial Seeding Policy

On startup, `seed_database()` runs **idempotently** (`$setOnInsert` upsert guards):
- Ensures real accounts created via `/api/auth/register` are never overwritten (and removes legacy synthetic fixtures).
- Indexes verified original YouTube creators (`VERIFIED_CREATORS` in `backend/app/services/live_creators.py`) with real `channel_id` (`UC...`), `official_url`, `social_links`, and matching `portfolios` records ready for real-time YouTube RSS updates (`POST /api/influencers/live-sync` and `POST /api/influencers/lookup`).
