# Security Architecture

InfluenceHub incorporates defense-in-depth protections aligned with OWASP API Security Top 10 best practices across transport, authentication, authorization, input validation, and payment handling.

---

## Security Controls Matrix

| Domain | Control Implemented | Implementation File |
|---|---|---|
| **Password Storage** | Per-user salted `bcrypt` hashing; plain passwords never stored or serialized in API responses | `backend/app/security.py` |
| **Token Security** | Short-lived HS256 JWT access tokens + JTI-tracked rotating refresh tokens with server-side logout revocation | `backend/app/security.py`, `routers/auth.py` |
| **Privilege Escalation Prevention** | Public registration blocks self-assignment to `admin`; role checks enforced via `require_roles(...)` | `routers/auth.py`, `routers/agency_admin.py` |
| **BOLA / IDOR Mitigation** | Campaign, contract, invoice, and deliverable endpoints validate `owner_id` / party membership against the authenticated user | `routers/campaigns.py`, `routers/contracts_billing.py` |
| **Rate Limiting** | Sliding-window IP rate limiter (`30 req / 60s` on `/api/auth*`, `120 req / 60s` on `/api/*`, `429` JSON response) | `backend/app/middleware.py` |
| **Security Headers & CORS** | Automatic `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, explicit `CORS_ORIGINS` allowlist | `backend/app/middleware.py`, `main.py` |
| **Input Validation & Injection** | Strict Pydantic v2 field types/lengths (`Field(..., max_length=...)`) and `re.escape()` on regex search queries | `routers/ai.py`, `routers/influencers.py`, `routers/campaigns.py` |
| **Payment Integrity** | Sandbox mode clearly enforced; never fakes live Razorpay/Stripe capture without verified keys | `routers/contracts_billing.py`, `config.py` |
| **Auditability** | Security-sensitive actions (login, registration, campaign mutation, user status changes) persisted to `audit_logs` | `backend/app/security.py` |

---

## Secrets Hygiene

- All credentials (`MONGODB_URL`, `JWT_SECRET_KEY`, `RAZORPAY_*`, `STRIPE_*`, `OPENAI_API_KEY`) are read exclusively via environment variables (`backend/app/config.py`).
- `.env` files are git-ignored; no private secrets are bundled in frontend `VITE_*` variables.
