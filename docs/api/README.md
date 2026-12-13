# InfluenceHub API Documentation

InfluenceHub exposes a REST + WebSocket API powered by **FastAPI** and **OpenAPI 3.1**.

- **Production Base URL:** `https://influencehub-api-yxzm.onrender.com`
- **Local Development Base URL:** `http://localhost:8000`
- **Interactive OpenAPI / Swagger UI:** `/docs` (`http://localhost:8000/docs`)
- **ReDoc Specification:** `/redoc` (`http://localhost:8000/redoc`)

---

## Authentication Header

Protected routes accept a JWT Bearer access token issued by `POST /api/auth/login` or `POST /api/auth/register`:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

When an access token expires (`120` minutes by default), call `POST /api/auth/refresh` with the `refresh_token` to obtain a fresh access + rotated refresh token pair.

---

## Rate Limiting & Standard Errors

- **Auth endpoints (`/api/auth/*`)**: `30` requests per `60` seconds per IP.
- **General API endpoints (`/api/*`)**: `120` requests per `60` seconds per IP (excluding `/`, `/api/health`, `/docs`, `/ws/*`).
- Exceeding limits returns HTTP `429`:

```json
{
  "success": false,
  "detail": "Rate limit exceeded. Please wait a moment and try again."
}
```

---

## API Modules

See the full route-by-route specification in [endpoints-reference.md](./endpoints-reference.md):

1. [Health & Root](./endpoints-reference.md#1-health--root)
2. [Authentication & Users (`/api/auth`)](./endpoints-reference.md#2-authentication--users)
3. [Influencer Discovery & Portfolios (`/api/influencers`, `/api/portfolios`)](./endpoints-reference.md#3-influencer-discovery--portfolios)
4. [Campaign Studio & Deliverables (`/api/campaigns`)](./endpoints-reference.md#4-campaign-studio--deliverables)
5. [AI Intelligence, Fraud & Copilot (`/api/ai`)](./endpoints-reference.md#5-ai-intelligence-fraud--copilot)
6. [Marketplace, Messages & Calendar (`/api/marketplace`, `/api/messages`, `/api/events`)](./endpoints-reference.md#6-marketplace-messages--calendar)
7. [Dashboard & Analytics (`/api/dashboard`, `/api/analytics`)](./endpoints-reference.md#7-dashboard--analytics)
8. [Contracts & Sandbox Billing (`/api/contracts`, `/api/invoices`)](./endpoints-reference.md#8-contracts--sandbox-billing)
9. [Agency & Super Admin (`/api/agency`, `/api/admin`)](./endpoints-reference.md#9-agency--super-admin)
10. [Real-Time Notifications (`/api/notifications`, `WS /ws/notifications/{user_id}`)](./endpoints-reference.md#10-notifications--realtime-websocket)
