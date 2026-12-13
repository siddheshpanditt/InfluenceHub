# Deployment & DevOps Architecture

InfluenceHub supports zero-downtime cloud deployment on **Render** alongside containerized local/self-hosted execution via **Docker Compose** and continuous verification via **GitHub Actions**.

---

## Production Topology (Render + MongoDB Atlas)

```mermaid
flowchart LR
    Dev["Developer Push -> GitHub main"] --> CI["GitHub Actions CI<br/>(pytest + npm run build + security scan)"]
    CI --> RenderWeb["Render Static Site<br/>influencehub-web.onrender.com"]
    CI --> RenderAPI["Render Python Web Service<br/>influencehub-api-yxzm.onrender.com"]
    RenderWeb -->|VITE_API_URL HTTPS| RenderAPI
    RenderAPI -->|TLS mongodb+srv://| Atlas[("MongoDB Atlas Cluster1<br/>influencehub_db")]
```

---

## Deployment Targets

1. **Render Blueprint (`render.yaml`)**
   - **`influencehub-api` (Web Service)**: Python runtime installing `backend/requirements.txt` and serving `uvicorn app.main:app --host 0.0.0.0 --port $PORT` from `backend/`. Configured with `healthCheckPath: /api/health`.
   - **`influencehub-web` (Static Site)**: Node runtime building `cd frontend && npm ci && npm run build` and publishing `frontend/dist` with SPA rewrite rule (`/* -> /index.html`).

2. **Docker & Compose (`docker-compose.yml`)**
   - `mongo`: `mongo:7` service on port `27017` with persistent named volume `mongo_data`.
   - `backend`: Multi-stage or slim Python 3.12 container (`backend/Dockerfile`) exposing port `8000` with `HEALTHCHECK` polling `/api/health`.
   - `frontend`: Node build stage -> Nginx Alpine serving SPA assets (`frontend/Dockerfile`) on port `80`/`3000`.

3. **Health Monitoring (`GET /api/health`)**
   - Reports API version (`3.0.0`), live MongoDB connection state (`connected` vs `degraded`), database name, and live document counts across core SaaS collections.
