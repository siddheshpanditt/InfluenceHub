# Authentication & Authorization Architecture

InfluenceHub implements dual-token JWT authentication (`access_token` + rotating `refresh_token`) with `bcrypt` password hashing and four-role RBAC enforcement across FastAPI dependencies.

---

## Token Lifecycle & Refresh Rotation Flow

```mermaid
sequenceDiagram
    participant C as Client SPA
    participant Auth as /api/auth Router
    participant Sec as security.py
    participant DB as MongoDB (users & refresh_tokens)

    C->>Auth: POST /api/auth/login {email, password}
    Auth->>DB: Fetch user by normalized email
    Auth->>Sec: verify_password(plain, bcrypt_hash)
    Sec-->>Auth: Valid
    Auth->>Sec: create_access_token (120m) + create_refresh_token (14d + uuid jti)
    Auth->>DB: Store refresh token JTI + write audit_logs ("login")
    Auth-->>C: {token, access_token, refresh_token, user}

    Note over C,DB: When access_token expires (401)
    C->>Auth: POST /api/auth/refresh {refresh_token}
    Auth->>Sec: Decode & validate type == "refresh"
    Auth->>DB: Check JTI exists & not revoked
    Auth->>DB: Mark old JTI revoked + store new JTI
    Auth-->>C: {access_token, refresh_token}
```

---

## Role-Based Access Control (RBAC)

`backend/app/security.py` defines `VALID_ROLES = {"company", "influencer", "agency", "admin"}` and role normalization (`brand` -> `company`, `creator` -> `influencer`):

- **Public Registration Guard**: `POST /api/auth/register` validates email uniqueness and explicitly prevents self-registration into privileged `admin` roles.
- **FastAPI Dependencies**:
  - `get_current_user`: Requires valid `Bearer` access JWT and active user status (`is_active: true`).
  - `require_roles(*roles)`: Rejects requests (`403 Forbidden`) whose normalized `userType` is outside permitted roles (e.g., `/api/admin/*` permits only `admin`).
  - **Object-Level Ownership Checks**: `PATCH`/`DELETE /api/campaigns/{id}`, `GET/PATCH /api/campaigns/{id}/submissions`, `contracts`, and `invoices` verify resource ownership (`owner_id == user.id`) unless the caller holds `admin` privileges.
