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
        assert data["collections"]["influencers"] == 20
        assert data["collections"]["portfolios"] == 20
        assert data["collections"]["users"] >= 2


@pytest.mark.anyio
async def test_auth_register_login_me_and_profile():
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
        assert reg_data["success"] is True
        assert reg_data["user"]["userType"] == "company"
        token = reg_data["token"]

        # Duplicate email rejected
        dup_res = await client.post(
            "/api/auth/register",
            json={
                "name": "Duplicate",
                "email": "aarav@startup.io",
                "password": "strongpassword123",
                "userType": "company",
            },
        )
        assert dup_res.status_code == 409

        # Login with seeded demo influencer
        login_res = await client.post(
            "/api/auth/login",
            json={"email": "demo@influencer.com", "password": "password123", "userType": "influencer"},
        )
        assert login_res.status_code == 200
        assert login_res.json()["user"]["userType"] == "influencer"

        # /me and profile update with company token
        me_res = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me_res.status_code == 200
        assert me_res.json()["user"]["email"] == "aarav@startup.io"

        prof_res = await client.put(
            "/api/auth/profile",
            headers={"Authorization": f"Bearer {token}"},
            json={"city": "Mumbai", "bio": "Scaling creator marketing"},
        )
        assert prof_res.status_code == 200
        assert prof_res.json()["user"]["city"] == "Mumbai"


@pytest.mark.anyio
async def test_campaign_outreach_and_dashboard_flow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post(
            "/api/auth/login",
            json={"email": "demo@company.com", "password": "password123", "userType": "company"},
        )
        token = login_res.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Create campaign
        camp_res = await client.post(
            "/api/campaigns",
            headers=headers,
            json={
                "brand_name": "Veda Glow",
                "product_details": "Organic Ayurvedic skincare serums for clean beauty lovers.",
                "target_audience": "Women 22-35 in India interested in sustainable beauty",
                "brand_tone": "friendly",
                "campaign_goals": ["awareness", "sales"],
                "platform_focus": ["both"],
                "budget_range": "mid",
                "website": "",
                "key_message": "",
            },
        )
        assert camp_res.status_code == 200
        camp = camp_res.json()
        assert camp["status"] == "active"
        assert len(camp["influencers"]) > 0
        camp_id = camp["id"]

        # Generate messages and bulk send
        gen_res = await client.post(f"/api/campaigns/{camp_id}/generate-messages", headers=headers)
        assert gen_res.status_code == 200
        assert gen_res.json()["count"] > 0

        send_res = await client.post(f"/api/campaigns/{camp_id}/messages/bulk-send", headers=headers)
        assert send_res.status_code == 200
        assert send_res.json()["sent_count"] > 0

        # Dashboard stats & campaign status toggle
        stats_res = await client.get("/api/dashboard/company/stats", headers=headers)
        assert stats_res.status_code == 200
        assert stats_res.json()["active_campaigns"] >= 1

        patch_res = await client.patch(
            f"/api/campaigns/{camp_id}", headers=headers, json={"status": "paused"}
        )
        assert patch_res.status_code == 200
        assert patch_res.json()["data"]["status"] == "paused"


@pytest.mark.anyio
async def test_events_marketplace_and_portfolios():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Events CRUD
        create_evt = await client.post(
            "/api/events",
            json={
                "title": "Brand Review Call",
                "description": "Approve Q1 campaign brief",
                "date": "2026-12-25",
                "time": "16:00",
                "type": "meeting",
            },
        )
        assert create_evt.status_code == 200
        evt_id = create_evt.json()["data"]["id"]

        upd_evt = await client.put(
            f"/api/events/{evt_id}",
            json={
                "title": "Brand Review Call Updated",
                "description": "Updated agenda",
                "date": "2026-12-26",
                "time": "17:00",
                "type": "meeting",
                "status": "scheduled",
            },
        )
        assert upd_evt.status_code == 200
        assert upd_evt.json()["data"]["title"] == "Brand Review Call Updated"

        del_evt = await client.delete(f"/api/events/{evt_id}")
        assert del_evt.status_code == 200

        # Marketplace apply + accept -> creates collaboration
        apply_res = await client.post(
            "/api/marketplace/apply",
            json={"brand_id": "1", "influencer_id": "demo-influencer-1", "message": "Excited to collaborate!"},
        )
        assert apply_res.status_code == 200
        app_id = apply_res.json()["data"]["id"]

        acc_res = await client.patch(
            f"/api/marketplace/applications/{app_id}", json={"status": "accepted"}
        )
        assert acc_res.status_code == 200
        assert acc_res.json()["data"]["status"] == "accepted"

        # Portfolios & Influencers
        port_res = await client.get("/api/portfolios")
        assert port_res.status_code == 200
        assert len(port_res.json()["data"]) == 20

        detail_res = await client.get("/api/portfolio/1")
        assert detail_res.status_code == 200
        assert detail_res.json()["data"]["id"] == "1"
