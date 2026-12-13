from typing import Any, Dict, Optional

from fastapi import APIRouter, HTTPException

from ..database import get_db

router = APIRouter(tags=["influencers"])


@router.get("/api/influencers")
async def search_influencers(
    niche: Optional[str] = None,
    platform: Optional[str] = None,
    min_followers: Optional[int] = None,
    max_followers: Optional[int] = None,
    min_engagement: Optional[float] = None,
    q: Optional[str] = None,
):
    """Search and filter influencers from MongoDB."""
    db = await get_db()
    query: Dict[str, Any] = {}

    if platform:
        query["platform"] = {"$regex": f"^{platform.strip()}$", "$options": "i"}
    if niche:
        query["niche"] = {"$regex": niche.strip(), "$options": "i"}

    followers_filter: Dict[str, Any] = {}
    if min_followers is not None:
        followers_filter["$gte"] = min_followers
    if max_followers is not None:
        followers_filter["$lte"] = max_followers
    if followers_filter:
        query["followers"] = followers_filter

    if min_engagement is not None:
        query["engagement_rate"] = {"$gte": min_engagement}

    if q:
        regex = {"$regex": q.strip(), "$options": "i"}
        query["$or"] = [{"name": regex}, {"handle": regex}, {"niche": regex}, {"location": regex}]

    docs = await db["influencers"].find(query, {"_id": 0}).sort("followers", -1).to_list(length=50)

    results = []
    for inf in docs:
        score = 72.0
        if inf.get("engagement_rate", 0) >= 4.5:
            score += 12.0
        if inf.get("authenticity_score", 0) >= 0.9:
            score += 10.0
        results.append({**inf, "brand_fit_score": round(min(score, 98.0), 1)})

    return {
        "success": True,
        "message": f"Found {len(results)} influencers",
        "data": results,
    }


@router.get("/api/portfolios")
async def get_all_portfolios():
    """Get all creator portfolios from MongoDB."""
    db = await get_db()
    docs = await db["portfolios"].find({}, {"_id": 0}).to_list(length=100)

    summaries = [
        {
            "id": p["id"],
            "name": p["name"],
            "handle": p["handle"],
            "niche": p.get("niche", "Creator"),
            "followers": p.get("stats", {}).get("followers", 0),
            "engagement_rate": p.get("stats", {}).get("engagement_rate", 0),
            "avatar": p.get("avatar", ""),
            "cover_image": p.get("cover_image", ""),
            "recent_work_count": p.get("recent_work_count", len(p.get("recent_work", []))),
            "brand_collaborations_count": p.get(
                "brand_collaborations_count", len(p.get("brand_collaborations", []))
            ),
        }
        for p in docs
    ]
    return {"success": True, "data": summaries}


@router.get("/api/portfolio/{influencer_id}")
async def get_influencer_portfolio(influencer_id: str):
    """Get full portfolio details for an influencer from MongoDB."""
    db = await get_db()
    portfolio = await db["portfolios"].find_one({"id": influencer_id}, {"_id": 0})
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    return {"success": True, "data": portfolio}
