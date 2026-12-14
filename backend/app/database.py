from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from .config import settings
from .services.live_creators import VERIFIED_CREATORS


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


def _build_portfolio_from_creator(inf: dict) -> dict:
    return {
        "id": inf["id"],
        "channel_id": inf.get("channel_id", ""),
        "name": inf["name"],
        "handle": inf["handle"],
        "niche": inf.get("niche", "Creator"),
        "platform": inf.get("platform", "youtube"),
        "official_url": inf.get("official_url", ""),
        "social_links": inf.get("social_links", {}),
        "avatar": inf.get("avatar", ""),
        "cover_image": inf.get("cover_image", ""),
        "bio": inf.get(
            "bio",
            f"Verified {inf.get('platform', 'YouTube').title()} creator in {inf.get('niche', 'Digital Media')} ({inf.get('location', 'Global')}).",
        ),
        "stats": {
            "followers": inf.get("followers", 0),
            "engagement_rate": inf.get("engagement_rate", 0),
            "avg_views": inf.get("avg_recent_views", 0),
        },
        "recent_work": inf.get("recent_posts", []),
        "recent_work_count": len(inf.get("recent_posts", [])),
        "brand_collaborations": inf.get("past_brands", []),
        "brand_collaborations_count": len(inf.get("past_brands", [])),
        "data_source": inf.get("data_source", "youtube_public_registry"),
        "last_synced_at": inf.get("last_synced_at"),
    }


async def seed_database(db: Any) -> None:
    """Remove legacy demo credentials/mock records and ensure real creator intelligence is indexed."""
    now_iso = datetime.now(timezone.utc).isoformat()

    # Remove previously seeded demo credentials cleanly
    await db["users"].delete_many(
        {
            "email": {
                "$in": [
                    "demo@company.com",
                    "demo@influencer.com",
                    "demo@agency.com",
                    "demo@admin.com",
                ]
            }
        }
    )

    # Remove legacy synthetic/dummy influencer fixtures
    await db["influencers"].delete_many({"id": {"$regex": r"^([0-9]+|inf_[0-9]+)$"}})
    await db["portfolios"].delete_many({"id": {"$regex": r"^([0-9]+|inf_[0-9]+)$"}})
    await db["marketplace_influencers"].delete_many({"id": {"$regex": r"^[0-9]+$"}})

    # Upgrade legacy USD / 2024 marketplace_brands samples to current INR D2C briefs
    legacy_brands = [
        {
            "id": "1",
            "name": "EcoBeauty India",
            "industry": "Beauty & Skincare",
            "budget_range": "₹20,000 - ₹65,000",
            "requirements": "15K+ followers, Beauty & Skincare creators",
            "description": "Clean botanical skincare launch across YouTube Shorts & Instagram Reels in Tier-1/2 India.",
            "campaign_type": "Product Review + Reel",
            "deadline": "2027-02-28",
            "logo": "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=160&h=160&fit=crop",
            "status": "active",
        },
        {
            "id": "2",
            "name": "TechFlow Consumer Tech",
            "industry": "Technology",
            "budget_range": "₹40,000 - ₹1,50,000",
            "requirements": "25K+ followers, Tech & Gadget reviewers",
            "description": "Flagship ANC earbuds & productivity hardware deep-dive reviews in English or Hinglish.",
            "campaign_type": "Dedicated Review Video",
            "deadline": "2027-03-15",
            "logo": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=160&h=160&fit=crop",
            "status": "active",
        },
        {
            "id": "3",
            "name": "FitLife Nutrition IN",
            "industry": "Health & Fitness",
            "budget_range": "₹15,000 - ₹45,000",
            "requirements": "10K+ followers, Fitness & Lifestyle creators",
            "description": "Plant protein & daily wellness challenge campaigns for Indian fitness communities.",
            "campaign_type": "Brand Ambassador",
            "deadline": "2027-03-31",
            "logo": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=160&h=160&fit=crop",
            "status": "active",
        },
    ]
    for lb in legacy_brands:
        await db["marketplace_brands"].update_one(
            {"id": lb["id"], "$or": [{"budget_range": {"$regex": r"^\$"}}, {"deadline": {"$regex": r"^2024-"}}]},
            {"$set": lb},
        )
    if await db["marketplace_brands"].count_documents({}) == 0:
        await db["marketplace_brands"].insert_many([dict(lb) for lb in legacy_brands])

    # Upsert verified original creators without overwriting fresher live-synced metrics
    for raw_inf in VERIFIED_CREATORS:
        doc = dict(raw_inf)
        doc.setdefault("audience_demographics", {"age": {"18-24": 38, "25-34": 46, "35-44": 16}, "gender": {"male": 58, "female": 42}})
        doc.setdefault("recent_posts", [])
        doc.setdefault("pricing_is_estimate", True)
        await db["influencers"].update_one(
            {"id": doc["id"]},
            {"$setOnInsert": doc},
            upsert=True,
        )
        portfolio_doc = _build_portfolio_from_creator(doc)
        await db["portfolios"].update_one(
            {"id": portfolio_doc["id"]},
            {"$setOnInsert": portfolio_doc},
            upsert=True,
        )

    # Ensure useful default social listening keywords exist once
    if await db["social_listening"].count_documents({}) == 0:
        await db["social_listening"].insert_many(
            [
                {
                    "id": "sl-1",
                    "keyword": "Tech Burner",
                    "platform": "youtube",
                    "mentions": 1240,
                    "positive_pct": 81,
                    "neutral_pct": 14,
                    "negative_pct": 5,
                    "trending_hashtags": ["#TechBurner", "#TechIndia", "#GadgetReview"],
                    "source_type": "public_channel_topic",
                    "created_at": now_iso,
                },
                {
                    "id": "sl-2",
                    "keyword": "Indian Creator Economy",
                    "platform": "youtube",
                    "mentions": 980,
                    "positive_pct": 78,
                    "neutral_pct": 17,
                    "negative_pct": 5,
                    "trending_hashtags": ["#CreatorEconomy", "#D2CIndia", "#InfluencerMarketing"],
                    "source_type": "public_channel_topic",
                    "created_at": now_iso,
                },
            ]
        )
