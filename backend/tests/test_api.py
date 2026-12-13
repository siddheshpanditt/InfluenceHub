import asyncio
import pytest
from httpx import ASGITransport, AsyncClient
from mongomock_motor import AsyncMongoMockClient

from backend.app.database import ensure_indexes, seed_database, set_test_db
from backend.app.main import app


@pytest.fixture(scope="module")
def anyio_backend():
    return "asyncio"


@pytest.fixture(scope="module", autouse=True)
def mock_mongo():
    client = AsyncMongoMockClient()
    db = client["influencehub_test_db"]
    set_test_db(db)
    asyncio.run(_init_db(db))
    return db


async def _init_db(db):
    await ensure_indexes(db)
    await seed_database(db)


@pytest.mark.anyio
async def test_health_and_seeded_collections():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "healthy"
        assert data["database"] == "connected"
        assert data["collections"]["influencers"] == 24
        assert data["collections"]["portfolios"] == 20
        assert data["collections"]["users"] >= 4


@pytest.mark.anyio
async def test_auth_refresh_logout_and_rbac():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        reg_res = await client.post(
            "/api/auth/register",
            json={
                "name": "Aarav Verma",
                "email": "aarav@startup.io",
                "password": "strongpassword123",
                "userType": "company",
                "company": "Startup Labs",
                "city": "Bangalore",
            },
        )
        assert reg_res.status_code == 201
        reg_data = reg_res.json()
        token = reg_data["token"]
        refresh_tok = reg_data["refresh_token"]

        # Self-registering admin must be blocked
        adm_reg = await client.post(
            "/api/auth/register",
            json={
                "name": "Fake Admin",
                "email": "fake@admin.io",
                "password": "strongpassword123",
                "userType": "admin",
            },
        )
        assert adm_reg.status_code == 403

        # Refresh token rotation
        ref_res = await client.post("/api/auth/refresh", json={"refresh_token": refresh_tok})
        assert ref_res.status_code == 200
        new_token = ref_res.json()["token"]
        new_refresh = ref_res.json()["refresh_token"]

        # Old refresh token is revoked
        old_ref = await client.post("/api/auth/refresh", json={"refresh_token": refresh_tok})
        assert old_ref.status_code == 401

        # Company blocked from admin overview
        denied = await client.get("/api/admin/overview", headers={"Authorization": f"Bearer {new_token}"})
        assert denied.status_code == 403

        # Logout revokes refresh token
        out_res = await client.post(
            "/api/auth/logout",
            headers={"Authorization": f"Bearer {new_token}"},
            json={"refresh_token": new_refresh},
        )
        assert out_res.status_code == 200

        # Admin login allowed
        adm_login = await client.post(
            "/api/auth/login",
            json={"email": "demo@admin.com", "password": "password123", "userType": "admin"},
        )
        assert adm_login.status_code == 200
        adm_tok = adm_login.json()["token"]
        adm_ov = await client.get("/api/admin/overview", headers={"Authorization": f"Bearer {adm_tok}"})
        assert adm_ov.status_code == 200
        assert len(adm_ov.json()["audit_logs"]) > 0


@pytest.mark.anyio
async def test_discovery_fraud_and_copilot():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # AI Recommendations
        rec_res = await client.post(
            "/api/influencers/recommend",
            json={
                "objective": "awareness",
                "niche": "technology gadgets",
                "target_audience": "Indian tech enthusiasts",
                "country": "India",
                "budget_inr": 5000,
            },
        )
        assert rec_res.status_code == 200
        recs = rec_res.json()["recommendations"]
        assert len(recs) > 0
        assert recs[0]["is_estimate"] is True

        # Side-by-side comparison
        cmp_res = await client.post(
            "/api/influencers/compare", json={"influencer_ids": ["21", "22"]}
        )
        assert cmp_res.status_code == 200
        assert len(cmp_res.json()["data"]) == 2

        # Evidence-based fraud analysis
        fraud_verified = await client.post("/api/ai/fraud-detect", json={"username": "@AaravTechIndia"})
        assert fraud_verified.status_code == 200
        assert "MongoDB Creator Intelligence" in fraud_verified.json()["data_source"]

        # DB-connected Copilot
        cop_res = await client.post(
            "/api/ai/copilot",
            json={"prompt": "Find 5 Indian technology influencers under ₹5,000"},
        )
        assert cop_res.status_code == 200
        assert cop_res.json()["tool_used"] == "influencers.find"
        assert len(cop_res.json()["data"]) > 0

        # Copilot proposal + confirmation
        prop_res = await client.post(
            "/api/ai/copilot",
            json={"prompt": "Suggest a campaign for a new skincare brand"},
        )
        assert prop_res.status_code == 200
        assert prop_res.json()["requires_confirmation"] is True


@pytest.mark.anyio
async def test_campaign_studio_contracts_billing_and_agency():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        comp_login = await client.post(
            "/api/auth/login",
            json={"email": "demo@company.com", "password": "password123", "userType": "company"},
        )
        headers = {"Authorization": f"Bearer {comp_login.json()['token']}"}

        # Create campaign + stage transition + submission review
        camp = (
            await client.post(
                "/api/campaigns",
                headers=headers,
                json={
                    "brand_name": "Veda Glow",
                    "product_details": "Organic Ayurvedic skincare serums.",
                    "target_audience": "Women 22-35 in India",
                    "platform_focus": ["both"],
                    "budget_range": "mid",
                },
            )
        ).json()
        cid = camp["id"]

        stg = await client.patch(f"/api/campaigns/{cid}", headers=headers, json={"stage": "content_creation"})
        assert stg.status_code == 200
        assert stg.json()["data"]["stage"] == "content_creation"

        sub = await client.post(
            f"/api/campaigns/{cid}/submissions",
            json={"influencer_name": "Sarah Beauty", "title": "Skincare Reel v1", "content_url": "https://example.com/reel1"},
        )
        assert sub.status_code == 200
        sub_id = sub.json()["data"]["id"]

        rev = await client.patch(
            f"/api/campaigns/{cid}/submissions/{sub_id}",
            headers=headers,
            json={"status": "approved", "feedback": "Great lighting!"},
        )
        assert rev.status_code == 200
        assert rev.json()["data"]["status"] == "approved"

        # Contracts & Sandbox Checkout
        ctr = await client.post(
            "/api/contracts",
            headers=headers,
            json={
                "campaign_id": cid,
                "campaign_name": "Veda Glow Launch",
                "influencer_name": "Sarah Beauty",
                "amount": 5000,
                "currency": "INR",
            },
        )
        assert ctr.status_code == 200
        ctr_id = ctr.json()["data"]["id"]

        inf_login = await client.post(
            "/api/auth/login",
            json={"email": "demo@influencer.com", "password": "password123", "userType": "influencer"},
        )
        inf_headers = {"Authorization": f"Bearer {inf_login.json()['token']}"}
        signed = await client.post(f"/api/contracts/{ctr_id}/sign", headers=inf_headers)
        assert signed.status_code == 200
        assert signed.json()["data"]["status"] == "signed"

        inv = await client.post(
            "/api/invoices",
            headers=headers,
            json={"contract_id": ctr_id, "recipient_name": "Sarah Beauty", "subtotal": 2500, "currency": "INR"},
        )
        assert inv.status_code == 200
        inv_id = inv.json()["data"]["id"]

        sbx = await client.post(
            f"/api/invoices/{inv_id}/sandbox-checkout",
            headers=headers,
            json={"gateway": "razorpay"},
        )
        assert sbx.status_code == 200
        assert sbx.json()["mode"] == "sandbox"

        # Agency portal
        ag_login = await client.post(
            "/api/auth/login",
            json={"email": "demo@agency.com", "password": "password123", "userType": "agency"},
        )
        ag_headers = {"Authorization": f"Bearer {ag_login.json()['token']}"}
        cli = await client.post(
            "/api/agency/clients",
            headers=ag_headers,
            json={"brand_name": "Nykaa Indie", "industry": "Beauty", "monthly_retainer": 6000, "contact_email": "team@nykaa.example.com"},
        )
        assert cli.status_code == 200
        assert cli.json()["data"]["brand_name"] == "Nykaa Indie"
