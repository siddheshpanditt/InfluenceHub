# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `3.0.x` (Current `main` SaaS architecture) | Yes |
| `< 3.0` | No |

---

## Security Controls in Place

- **Authentication**: Salted `bcrypt` password hashing + HS256 JWT access tokens + JTI-tracked rotating refresh tokens (`backend/app/security.py`).
- **Role-Based Access Control (RBAC)**: Strict enforcement across `company`, `influencer`, `agency`, and `admin` roles. Public self-registration cannot assign `admin`.
- **Rate Limiting & Headers**: Sliding-window API rate limiting (`30 req/60s` on auth routes, `120 req/60s` on general routes), `X-Content-Type-Options: nosniff`, and `X-Frame-Options: DENY`.
- **Payment Handling**: Payment workflows run strictly in sandbox/stub verification mode unless valid gateway credentials (`RAZORPAY_KEY_ID` / `STRIPE_SECRET_KEY`) are explicitly configured in backend environment variables.

---

## Reporting a Vulnerability

If you discover a security vulnerability in InfluenceHub, **please do not open a public GitHub issue**.

Instead, send an email to `panditsiddhesh1@gmail.com` with:
1. A clear description of the vulnerability and potential impact.
2. Steps to reproduce or proof-of-concept request/payload.
3. Suggested remediation if available.

We aim to acknowledge reports within **48 hours** and provide a coordinated remediation timeline.
