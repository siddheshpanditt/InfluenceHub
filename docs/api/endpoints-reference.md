# InfluenceHub Endpoints Reference

All routes below correspond directly to implemented FastAPI routers in `backend/app/routers/`.

---

## 1. Health & Root

### `GET /`
- **Auth:** Public
- **Purpose:** Verify API banner, version (`3.0.0`), and status.

### `GET /api/health`
- **Auth:** Public
- **Purpose:** Readiness probe reporting MongoDB connectivity (`connected` / `degraded`), database name (`influencehub_db`), and live collection counts.

---

## 2. Authentication & Users

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register `company`, `influencer`, or `agency` user (`201 Created`; self-registration as `admin` blocked) |
| `POST` | `/api/auth/login` | Public | Authenticate email + password; returns `token`, `access_token`, `refresh_token`, and `user` |
| `POST` | `/api/auth/refresh` | Public (Refresh JWT) | Validate & rotate refresh token JTI; issue new `access_token` + `refresh_token` |
| `POST` | `/api/auth/logout` | Optional | Revoke supplied refresh token JTI |
| `GET` | `/api/auth/me` | Bearer Required | Return current authenticated user profile |
| `PUT` | `/api/auth/profile` | Bearer Required | Update `name`, `company`, `city`, `country`, `phone`, `bio`, or `avatar` |

#### Example Login Request
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "founder@brand.com", "password": "your-password"}'
```

---

## 3. Influencer Discovery & Portfolios

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/influencers` | Public / Optional | Filter & paginate creators (`niche`, `platform`, `country`, `city`, `language`, `content_type`, `past_brand`, `min_followers`, `max_followers`, `min_engagement`, `max_cost_inr`, `q`, `page`, `limit`) |
| `POST` | `/api/influencers/live-sync` | Public / Optional | Sync stored creator subscriber counts, avatars, and latest videos live from free YouTube public RSS feeds |
| `POST` | `/api/influencers/lookup` | Public / Optional | Resolve any real YouTube `@handle` or channel URL in real time and save into MongoDB |
| `POST` | `/api/influencers/recommend` | Public / Optional | Deterministic AI match engine returning `match_score`, `engagement_score`, `audience_compatibility`, `estimated_cost_inr`, `expected_reach`, `risk_score`, `recommendation_explanation` |
| `POST` | `/api/influencers/compare` | Public / Optional | Side-by-side comparison metrics for 2–5 influencer IDs |
| `GET` | `/api/portfolios` | Public | List seeded & creator portfolios |
| `GET` | `/api/portfolio/{influencer_id}` | Public | Full media kit, demographics, and recent post stats for one creator |

---

## 4. Campaign Studio & Deliverables

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/campaigns/stages` | Public | Return ordered 11 workflow stages (`draft` .. `completed`) |
| `POST` | `/api/campaigns` | Optional / Bearer | Create campaign (`brand_name`, `product_details`, `target_audience`, `campaign_goals`, `platform_focus`, `budget`, `deliverables`, `deadline`, `stage`) |
| `GET` | `/api/campaigns` | Optional / Bearer | List campaigns scoped cleanly by role/owner |
| `GET` | `/api/campaigns/{campaign_id}` | Optional / Bearer | Fetch single campaign detail (`404` if absent) |
| `PATCH` | `/api/campaigns/{campaign_id}` | Bearer Required | Transition `stage`, edit budget/deadlines, or shortlist creators |
| `DELETE` | `/api/campaigns/{campaign_id}` | Owner / Admin | Delete campaign record |
| `GET` | `/api/campaigns/{campaign_id}/submissions` | Optional / Bearer | List creator content deliverable submissions |
| `POST` | `/api/campaigns/{campaign_id}/submissions` | Optional / Bearer | Submit reel/post draft URL + caption |
| `PATCH` | `/api/campaigns/{campaign_id}/submissions/{sub_id}` | Bearer Required | Approve or request revision on a deliverable |
| `GET` | `/api/campaigns/{campaign_id}/analytics` | Optional / Bearer | Predicted vs. tracked campaign metrics |
| `POST` | `/api/campaigns/{campaign_id}/generate-messages` | Optional / Bearer | Generate personalized outreach drafts |
| `POST` | `/api/campaigns/{campaign_id}/messages/bulk-send` | Optional / Bearer | Dispatch queued campaign outreach messages |

---

## 5. AI Intelligence, Fraud & Copilot

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/ai/fraud-detect` | Public / Optional | Evidence-based creator audit (`authenticity_score`, `risk_score`, `confidence`, `evidence[]`, clear `data_source` label) |
| `POST` | `/api/ai/copilot` | Optional / Bearer | Conversational DB-grounded assistant returning creators, campaigns, ROI estimates, or draft confirmation cards |
| `GET` | `/api/ai/social-listening` | Public / Optional | Retrieve tracked brand/hashtag listening entries |
| `POST` | `/api/ai/social-listening` | Public / Optional | Track a new keyword/hashtag on `instagram`, `youtube`, etc. |
| `POST` | `/api/ai/message-generator` | Public / Optional | Brand collaboration outreach copy generator |
| `POST` | `/api/ai/content-generator` | Public / Optional | Brief & caption draft generator (`platform`, `tone`, `topic`) |
| `POST` | `/api/ai/hashtag-generator` | Public / Optional | Niche & campaign hashtag clusters |
| `POST` | `/api/ai/audience-analyzer` | Public / Optional | Estimated demographic breakdown |
| `POST` | `/api/ai/competitor-analyzer` | Public / Optional | Benchmark campaign positioning snapshot |
| `POST` | `/api/ai/roi-calculator` | Public / Optional | Budget allocation, CPE, CPA, and estimated reach/ROI |
| `POST` | `/api/ai/trend-analyzer` | Public / Optional | Category momentum indicators |
| `POST` | `/api/ai/performance-optimizer` | Public / Optional | Actionable optimization recommendations |
| `GET` | `/api/ai/tools-overview` | Public | Metadata summary of AI modules |

---

## 6. Marketplace, Messages & Calendar

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/marketplace/brands` | Public | Browse open brand collaboration listings |
| `POST` | `/api/marketplace/brands` | Bearer Required | Publish new brand listing |
| `GET` | `/api/marketplace/influencers` | Public | Browse creator rate cards & open availability |
| `POST` | `/api/marketplace/apply` | Bearer Required | Creator submits application to brand brief |
| `GET` | `/api/marketplace/applications` | Bearer Required | View submitted/received applications |
| `PATCH` | `/api/marketplace/applications/{app_id}` | Bearer Required | Accept/reject creator application |
| `GET` | `/api/messages` | Public / Optional | Retrieve inbox/outbox outreach messages |
| `POST` | `/api/messages` | Public / Optional | Draft/create thread message |
| `POST` | `/api/messages/{message_id}/send` | Public / Optional | Mark message dispatched |
| `POST` | `/api/messages/send-email` | Public / Optional | Record outbound email log / SMTP dispatch when configured |
| `GET` | `/api/events` | Public / Optional | List campaign calendar events |
| `POST` | `/api/events` | Public / Optional | Create deadline / campaign launch milestone |
| `PUT` | `/api/events/{event_id}` | Public / Optional | Update calendar event |
| `DELETE` | `/api/events/{event_id}` | Public / Optional | Delete calendar event |

---

## 7. Dashboard & Analytics

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/dashboard/company/stats` | Optional / Bearer | Aggregated brand spend, active campaigns, shortlisted creators |
| `GET` | `/api/dashboard/company/campaigns` | Optional / Bearer | Brand campaign summary list |
| `GET` | `/api/dashboard/influencer/stats` | Optional / Bearer | Creator earnings, pending approvals, collaborations |
| `GET` | `/api/dashboard/influencer/collaborations` | Optional / Bearer | Active creator deal pipeline |
| `PATCH` | `/api/dashboard/collaborations/{collab_id}` | Bearer Required | Update collaboration milestone status |
| `GET` | `/api/dashboard/compare/{campaign_ids}` | Optional / Bearer | Compare metrics across comma-separated campaign IDs |
| `GET` | `/api/analytics/overview` | Optional / Bearer | Cross-campaign spend, reach, engagement, ROI, and leaderboard |

---

## 8. Contracts & Sandbox Billing

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/contracts` | Optional / Bearer | List brand/creator agreements |
| `POST` | `/api/contracts` | Bearer Required | Generate digital contract (`campaign_name`, `influencer_name`, `amount`, `currency`, `deliverables`, `usage_days`) |
| `POST` | `/api/contracts/{contract_id}/sign` | Bearer Required | Record party signature (`signed_by_brand` / `signed_by_influencer`) |
| `GET` | `/api/invoices` | Optional / Bearer | List INR invoices with GST breakdown |
| `POST` | `/api/invoices` | Bearer Required | Create milestone invoice (`subtotal`, `tax_rate`, `currency`) |
| `POST` | `/api/invoices/{invoice_id}/sandbox-checkout` | Bearer Required | Execute explicit **sandbox** checkout (`gateway`: `razorpay` \| `stripe`) |

---

## 9. Agency & Super Admin

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/agency/clients` | Optional / Bearer | List managed brand workspaces (`agency_clients`) |
| `POST` | `/api/agency/clients` | Bearer Required | Onboard a new agency client workspace |
| `GET` | `/api/admin/overview` | `admin` Role Only | Platform-wide totals, recent users, recent `audit_logs` |
| `PATCH` | `/api/admin/users/{user_id}/status` | `admin` Role Only | Activate or suspend user accounts (`is_active`) |

---

## 10. Notifications & Real-Time WebSocket

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/notifications` | Optional / Bearer | Fetch recent user notifications (`limit=30`) |
| `PATCH` | `/api/notifications/{notif_id}/read` | Bearer Required | Mark individual notification as read |
| `POST` | `/api/notifications/read-all` | Bearer Required | Mark all user notifications read |
| `WS` | `/ws/notifications/{user_id}` | WebSocket | Real-time push stream for campaign transitions, approvals, and contract alerts |
