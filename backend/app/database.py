from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from .config import settings
from .seed_data import (
    SEED_AGENCY_CLIENTS,
    SEED_CAMPAIGNS,
    SEED_COLLABORATIONS,
    SEED_CONTRACTS,
    SEED_EVENTS,
    SEED_EXTRA_INFLUENCERS,
    SEED_INFLUENCERS,
    SEED_INVOICES,
    SEED_MARKETPLACE_BRANDS,
    SEED_MARKETPLACE_INFLUENCERS,
    SEED_MESSAGES,
    SEED_NOTIFICATIONS,
    SEED_PORTFOLIOS,
    SEED_SOCIAL_LISTENING,
)


class DatabaseManager:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None
    is_connected: bool = False
    last_error: Optional[str] = None


db_manager = DatabaseManager()


def set_test_db(test_db: Any) -> None:
    """Inject a mock or test Motor-compatible database instance (used by pytest)."""
    db_manager.db = test_db
    db_manager.is_connected = True
    db_manager.last_error = None


async def connect_to_mongo() -> None:
    """Connect to MongoDB, create indexes, and run idempotent initial seeding."""
    if db_manager.db is not None and db_manager.is_connected:
        return

    try:
        client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000,
        )
        await client.admin.command("ping")
        db = client[settings.DATABASE_NAME]
        db_manager.client = client
        db_manager.db = db
        db_manager.is_connected = True
        db_manager.last_error = None
        await ensure_indexes(db)
        await seed_database(db)
        print(f"✅ Connected to MongoDB database: {settings.DATABASE_NAME}")
    except Exception as exc:
        db_manager.client = None
        db_manager.db = None
        db_manager.is_connected = False
        db_manager.last_error = str(exc)
        print(f"⚠️ MongoDB connection failed ({exc}). Configure MONGODB_URL in backend/.env.")


async def close_mongo_connection() -> None:
    if db_manager.client is not None:
        db_manager.client.close()
    db_manager.client = None
    db_manager.db = None
    db_manager.is_connected = False


async def get_db() -> AsyncIOMotorDatabase:
    if db_manager.db is None or not db_manager.is_connected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "MongoDB is not connected. Set a valid MONGODB_URL in backend/.env "
                f"and restart the backend. Last error: {db_manager.last_error or 'disconnected'}"
            ),
        )
    return db_manager.db


async def ensure_indexes(db: Any) -> None:
    """Create MongoDB indexes for all SaaS collections."""
    try:
        await db["users"].create_index("email", unique=True)
        await db["users"].create_index("id", unique=True)
        await db["users"].create_index("userType")
        await db["refresh_tokens"].create_index("jti", unique=True)
        await db["refresh_tokens"].create_index("user_id")
        await db["audit_logs"].create_index("created_at")
        await db["audit_logs"].create_index("actor_id")
        await db["notifications"].create_index([("user_id", 1), ("read", 1)])
        await db["influencers"].create_index("id", unique=True)
        await db["influencers"].create_index([("platform", 1), ("followers", -1)])
        await db["portfolios"].create_index("id", unique=True)
        await db["campaigns"].create_index("id", unique=True)
        await db["campaigns"].create_index("owner_id")
        await db["campaigns"].create_index("stage")
        await db["messages"].create_index("id", unique=True)
        await db["messages"].create_index("campaign_id")
        await db["events"].create_index("id", unique=True)
        await db["marketplace_brands"].create_index("id", unique=True)
        await db["marketplace_influencers"].create_index("id", unique=True)
        await db["applications"].create_index("id", unique=True)
        await db["collaborations"].create_index("id", unique=True)
        await db["contracts"].create_index("id", unique=True)
        await db["invoices"].create_index("id", unique=True)
        await db["content_submissions"].create_index("id", unique=True)
        await db["agency_clients"].create_index("id", unique=True)
        await db["social_listening"].create_index("id", unique=True)
    except Exception as exc:
        print(f"⚠️ Index creation warning: {exc}")


def _enrich_influencer(inf: dict) -> dict:
    doc = dict(inf)
    loc = doc.get("location", "")
    parts = [p.strip() for p in loc.split(",")]
    doc.setdefault("city", parts[0] if parts else "Global")
    doc.setdefault("country", parts[-1] if len(parts) > 1 else "Global")
    doc.setdefault("language", "English")
    followers = doc.get("followers", 10000)
    est_usd = doc.get("estimated_cost") or max(40, round((followers / 1000) * 12))
    doc.setdefault("estimated_cost", est_usd)
    doc.setdefault("estimated_cost_inr", doc.get("estimated_cost_inr") or est_usd * 83)
    doc.setdefault("content_type", [p.get("type", "post") for p in doc.get("recent_posts", [])] or ["post"])
    doc.setdefault("past_brands", ["EcoGlow", "FitGear"])
    doc.setdefault("data_source", "demo_dataset")
    return doc


async def seed_database(db: Any) -> None:
    """Idempotently seed all collections including upgraded SaaS entities."""
    from .security import hash_password

    now_iso = datetime.now(timezone.utc).isoformat()

    # Ensure all 4 role demo accounts exist cleanly
    demo_users = [
        {
            "id": "demo-company-1",
            "name": "EcoGlow Brand Team",
            "email": "demo@company.com",
            "password_hash": hash_password("password123"),
            "userType": "company",
            "company": "EcoGlow Skincare",
            "city": "Mumbai",
            "country": "India",
            "phone": "+91 98200 11223",
            "bio": "Sustainable clean-beauty D2C brand scaling creator partnerships.",
            "plan": "growth",
            "is_active": True,
            "avatar": "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=150&h=150&fit=crop",
            "created_at": now_iso,
        },
        {
            "id": "demo-influencer-1",
            "name": "Sarah Beauty",
            "email": "demo@influencer.com",
            "password_hash": hash_password("password123"),
            "userType": "influencer",
            "company": None,
            "city": "Mumbai",
            "country": "India",
            "platform": "instagram",
            "platforms": ["instagram", "youtube"],
            "social_accounts": [
                {"platform": "instagram", "handle": "@sarahbeauty", "followers": 45000, "verified": True},
                {"platform": "youtube", "handle": "@sarahbeautylabs", "followers": 18500, "verified": False},
            ],
            "handle": "@sarahbeauty",
            "followers": "45K",
            "niche": "Beauty & Skincare",
            "bio": "Beauty enthusiast sharing authentic skincare reviews and clean beauty tips.",
            "plan": "starter",
            "is_active": True,
            "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
            "created_at": now_iso,
        },
        {
            "id": "demo-agency-1",
            "name": "Prism Creator Agency",
            "email": "demo@agency.com",
            "password_hash": hash_password("password123"),
            "userType": "agency",
            "company": "Prism Digital Media",
            "city": "Bangalore",
            "country": "India",
            "phone": "+91 98111 22334",
            "bio": "Full-service influencer marketing agency managing 15+ D2C brands.",
            "plan": "agency",
            "is_active": True,
            "avatar": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face",
            "created_at": now_iso,
        },
        {
            "id": "demo-admin-1",
            "name": "Platform Super Admin",
            "email": "demo@admin.com",
            "password_hash": hash_password("password123"),
            "userType": "admin",
            "company": "InfluenceHub HQ",
            "city": "Bangalore",
            "country": "India",
            "bio": "Platform governance, moderation, and system health operations.",
            "plan": "enterprise",
            "is_active": True,
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
            "created_at": now_iso,
        },
    ]

    for u in demo_users:
        await db["users"].update_one({"email": u["email"]}, {"$setOnInsert": u}, upsert=True)

    # Seed & enrich influencers (20 base + 4 Indian tech/beauty creators)
    for raw_inf in [*SEED_INFLUENCERS, *SEED_EXTRA_INFLUENCERS]:
        enriched = _enrich_influencer(raw_inf)
        existing = await db["influencers"].find_one({"id": enriched["id"]})
        if not existing:
            await db["influencers"].insert_one(enriched)
        elif "estimated_cost_inr" not in existing:
            await db["influencers"].update_one(
                {"id": enriched["id"]},
                {
                    "$set": {
                        "city": enriched["city"],
                        "country": enriched["country"],
                        "language": enriched["language"],
                        "estimated_cost": enriched["estimated_cost"],
                        "estimated_cost_inr": enriched["estimated_cost_inr"],
                        "content_type": enriched["content_type"],
                        "past_brands": enriched["past_brands"],
                        "data_source": enriched["data_source"],
                    }
                },
            )

    if await db["portfolios"].count_documents({}) == 0:
        await db["portfolios"].insert_many([dict(item) for item in SEED_PORTFOLIOS])

    if await db["marketplace_brands"].count_documents({}) == 0:
        await db["marketplace_brands"].insert_many([dict(item) for item in SEED_MARKETPLACE_BRANDS])

    if await db["marketplace_influencers"].count_documents({}) == 0:
        await db["marketplace_influencers"].insert_many(
            [dict(item) for item in SEED_MARKETPLACE_INFLUENCERS]
        )

    if await db["campaigns"].count_documents({}) == 0:
        seeded_campaigns = []
        for idx, camp in enumerate(SEED_CAMPAIGNS):
            c = dict(camp)
            c.setdefault("stage", "tracking" if c.get("status") == "active" else "draft")
            c["influencers"] = [
                {**inf, "brand_fit_score": 88.0 - i * 2}
                for i, inf in enumerate(SEED_INFLUENCERS[idx * 3 : idx * 3 + 4])
            ]
            seeded_campaigns.append(c)
        await db["campaigns"].insert_many(seeded_campaigns)

    if await db["collaborations"].count_documents({}) == 0:
        await db["collaborations"].insert_many([dict(item) for item in SEED_COLLABORATIONS])

    if await db["events"].count_documents({}) == 0:
        await db["events"].insert_many([dict(item) for item in SEED_EVENTS])

    if await db["messages"].count_documents({}) == 0:
        await db["messages"].insert_many([dict(item) for item in SEED_MESSAGES])

    if await db["contracts"].count_documents({}) == 0:
        await db["contracts"].insert_many([dict(item) for item in SEED_CONTRACTS])

    if await db["invoices"].count_documents({}) == 0:
        await db["invoices"].insert_many([dict(item) for item in SEED_INVOICES])

    if await db["agency_clients"].count_documents({}) == 0:
        await db["agency_clients"].insert_many([dict(item) for item in SEED_AGENCY_CLIENTS])

    if await db["social_listening"].count_documents({}) == 0:
        await db["social_listening"].insert_many([dict(item) for item in SEED_SOCIAL_LISTENING])

    if await db["notifications"].count_documents({}) == 0:
        await db["notifications"].insert_many([dict(item) for item in SEED_NOTIFICATIONS])
