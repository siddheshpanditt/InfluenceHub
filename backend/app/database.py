from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from .config import settings
from .seed_data import (
    SEED_CAMPAIGNS,
    SEED_COLLABORATIONS,
    SEED_EVENTS,
    SEED_INFLUENCERS,
    SEED_MARKETPLACE_BRANDS,
    SEED_MARKETPLACE_INFLUENCERS,
    SEED_MESSAGES,
    SEED_PORTFOLIOS,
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
    """Close MongoDB client on shutdown."""
    if db_manager.client is not None:
        db_manager.client.close()
    db_manager.client = None
    db_manager.db = None
    db_manager.is_connected = False


async def get_db() -> AsyncIOMotorDatabase:
    """Return active database handle or raise 503 with clear setup guidance."""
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
    """Create MongoDB indexes for fast lookups and uniqueness guarantees."""
    try:
        await db["users"].create_index("email", unique=True)
        await db["users"].create_index("id", unique=True)
        await db["influencers"].create_index("id", unique=True)
        await db["portfolios"].create_index("id", unique=True)
        await db["campaigns"].create_index("id", unique=True)
        await db["campaigns"].create_index("owner_id")
        await db["messages"].create_index("id", unique=True)
        await db["messages"].create_index("campaign_id")
        await db["events"].create_index("id", unique=True)
        await db["marketplace_brands"].create_index("id", unique=True)
        await db["marketplace_influencers"].create_index("id", unique=True)
        await db["applications"].create_index("id", unique=True)
        await db["collaborations"].create_index("id", unique=True)
    except Exception as exc:
        print(f"⚠️ Index creation warning: {exc}")


async def seed_database(db: Any) -> None:
    """Idempotently seed collections if they are empty."""
    from .security import hash_password

    now_iso = datetime.now(timezone.utc).isoformat()

    if await db["users"].count_documents({}) == 0:
        demo_users = [
            {
                "id": "demo-company-1",
                "name": "EcoGlow Brand Team",
                "email": "demo@company.com",
                "password_hash": hash_password("password123"),
                "userType": "company",
                "company": "EcoGlow Skincare",
                "city": "Mumbai",
                "phone": "+91 98200 11223",
                "bio": "Sustainable clean-beauty D2C brand scaling creator partnerships.",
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
                "platform": "instagram",
                "platforms": ["instagram", "youtube"],
                "handle": "@sarahbeauty",
                "followers": "45K",
                "niche": "Beauty & Skincare",
                "bio": "Beauty enthusiast sharing authentic skincare reviews and clean beauty tips.",
                "avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
                "created_at": now_iso,
            },
        ]
        await db["users"].insert_many(demo_users)

    if await db["influencers"].count_documents({}) == 0:
        await db["influencers"].insert_many([dict(item) for item in SEED_INFLUENCERS])

    if await db["portfolios"].count_documents({}) == 0:
        await db["portfolios"].insert_many([dict(item) for item in SEED_PORTFOLIOS])

    if await db["marketplace_brands"].count_documents({}) == 0:
        await db["marketplace_brands"].insert_many([dict(item) for item in SEED_MARKETPLACE_BRANDS])

    if await db["marketplace_influencers"].count_documents({}) == 0:
        await db["marketplace_influencers"].insert_many(
            [dict(item) for item in SEED_MARKETPLACE_INFLUENCERS]
        )

    if await db["campaigns"].count_documents({}) == 0:
        # Attach top matching influencers to seeded campaigns
        seeded_campaigns = []
        for idx, camp in enumerate(SEED_CAMPAIGNS):
            c = dict(camp)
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
