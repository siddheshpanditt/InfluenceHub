from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db
from ..services.live_creators import (
    lookup_and_upsert_creator,
    search_and_index_live_creators,
    sync_creators_with_live_feeds,
)

router = APIRouter(tags=["influencers"])


class LookupCreatorRequest(BaseModel):
    handle: str = Field(..., min_length=2, max_length=120)
    niche: str = Field(default="Creator")
    country: str = Field(default="India")


class RecommendationRequest(BaseModel):
    objective: str = Field(default="awareness")
    niche: str = Field(default="")
    target_audience: str = Field(default="")
    country: Optional[str] = None
    city: Optional[str] = None
    language: Optional[str] = None
    budget_inr: Optional[float] = None
    budget_usd: Optional[float] = None
    platform_focus: List[str] = Field(default_factory=lambda: ["instagram", "youtube"])
    preferred_content_types: List[str] = Field(default_factory=list)
    limit: int = Field(default=10, ge=1, le=30)


class CompareRequest(BaseModel):
    influencer_ids: List[str] = Field(..., min_length=1, max_length=6)


def _score_creator(inf: Dict[str, Any], req: RecommendationRequest) -> Dict[str, Any]:
    text_blob = f"{req.niche} {req.target_audience} {req.objective}".lower()
    inf_niche = inf.get("niche", "").lower()
    niche_tokens = [w for w in inf_niche.replace("&", " ").split() if len(w) > 3]
    niche_hits = sum(1 for t in niche_tokens if t in text_blob)
    content_relevance = min(100.0, 52.0 + niche_hits * 22.0)

    interests = inf.get("audience_demographics", {}).get("interests", {})
    interest_hits = sum(1 for k in interests.keys() if k.lower() in text_blob)
    audience_compat = min(100.0, 58.0 + interest_hits * 18.0)

    eng_rate = float(inf.get("engagement_rate", 3.5))
    auth = float(inf.get("authenticity_score", 0.85))
    engagement_score = min(100.0, round((min(eng_rate, 10.0) / 10.0) * 60 + auth * 40, 1))

    loc_match = 72.0
    if req.country:
        if req.country.lower() in (inf.get("country", "") + " " + inf.get("location", "")).lower():
            loc_match = 98.0
        else:
            loc_match = 45.0
    if req.city and req.city.lower() in inf.get("location", "").lower():
        loc_match = 100.0

    est_inr = float(inf.get("estimated_cost_inr") or (inf.get("estimated_cost", 100) * 83))
    est_usd = float(inf.get("estimated_cost") or round(est_inr / 83, 1))
    budget_compat = 82.0
    if req.budget_inr:
        budget_compat = 96.0 if est_inr <= req.budget_inr else max(25.0, round(90.0 - ((est_inr - req.budget_inr) / max(req.budget_inr, 1)) * 50, 1))
    elif req.budget_usd:
        budget_compat = 96.0 if est_usd <= req.budget_usd else max(25.0, round(90.0 - ((est_usd - req.budget_usd) / max(req.budget_usd, 1)) * 50, 1))

    plat_list = [p.lower() for p in req.platform_focus]
    plat_perf = 95.0 if inf.get("platform", "").lower() in plat_list else 55.0

    match_score = round(
        content_relevance * 0.25
        + audience_compat * 0.20
        + engagement_score * 0.20
        + loc_match * 0.12
        + budget_compat * 0.13
        + plat_perf * 0.10,
        1,
    )

    followers = int(inf.get("followers", 10000))
    expected_reach = int(followers * (0.28 + (eng_rate / 100) * 3.5))
    risk_score = round(max(4.0, (1.0 - auth) * 100), 1)

    reasons = []
    if niche_hits > 0:
        reasons.append(f"Strong niche alignment ({inf.get('niche')})")
    if eng_rate >= 5.0:
        reasons.append(f"High engagement rate ({eng_rate}%)")
    if req.country and loc_match >= 95:
        reasons.append(f"Matches target region ({inf.get('location')})")
    if req.budget_inr and est_inr <= req.budget_inr:
        reasons.append(f"Within budget (est. ₹{int(est_inr):,})")
    if not reasons:
        reasons.append(f"Consistent {inf.get('platform', 'social')} performance & {round(auth * 100)}% authenticity")

    return {
        **inf,
        "brand_fit_score": match_score,
        "match_score": match_score,
        "engagement_score": engagement_score,
        "audience_compatibility": round(audience_compat, 1),
        "estimated_cost": est_usd,
        "estimated_cost_inr": int(est_inr),
        "expected_reach": expected_reach,
        "risk_score": risk_score,
        "recommendation_explanation": " • ".join(reasons),
        "is_estimate": True,
        "pricing_is_estimate": inf.get("pricing_is_estimate", True),
        "data_source": inf.get("data_source", "youtube_public_registry"),
        "channel_id": inf.get("channel_id", ""),
        "official_url": inf.get("official_url", ""),
        "social_links": inf.get("social_links", {}),
        "platforms": inf.get("platforms") or [inf.get("platform", "youtube")],
        "instagram_handle": inf.get("instagram_handle"),
        "twitter_handle": inf.get("twitter_handle"),
        "facebook_handle": inf.get("facebook_handle"),
        "snapchat_handle": inf.get("snapchat_handle"),
        "followers_is_estimate": inf.get("followers_is_estimate", False),
        "sitelinks": inf.get("sitelinks"),
        "contact_email": inf.get("contact_email"),
        "recent_posts": inf.get("recent_posts", []),
        "last_synced_at": inf.get("last_synced_at"),
    }


@router.get("/api/influencers")
async def search_influencers(
    niche: Optional[str] = None,
    platform: Optional[str] = None,
    country: Optional[str] = None,
    city: Optional[str] = None,
    language: Optional[str] = None,
    content_type: Optional[str] = None,
    past_brand: Optional[str] = None,
    min_followers: Optional[int] = None,
    max_followers: Optional[int] = None,
    min_engagement: Optional[float] = None,
    max_cost_inr: Optional[float] = None,
    q: Optional[str] = None,
    live_search: bool = True,
    page: int = 1,
    limit: int = 24,
):
    """Search, filter, and paginate influencers from MongoDB with automatic live YouTube fallback."""
    db = await get_db()
    query: Dict[str, Any] = {}

    if platform and platform.lower() != "all":
        plat = platform.strip().lower()
        if plat in ("x", "twitter"):
            plat = "twitter"
        elif plat in ("fb", "meta", "facebook"):
            plat = "facebook"
        elif plat in ("snap", "snapchat"):
            plat = "snapchat"
        elif plat in ("ig", "instagram"):
            plat = "instagram"
        query["$and"] = query.get("$and", []) + [
            {
                "$or": [
                    {"platform": {"$regex": f"^{plat}$", "$options": "i"}},
                    {"platforms": plat},
                    {f"social_links.{plat}": {"$exists": True, "$ne": None, "$ne": ""}},
                ]
            }
        ]
    if niche and niche.lower() != "all":
        query["niche"] = {"$regex": niche.strip(), "$options": "i"}
    if country and country.lower() != "all":
        query["$and"] = query.get("$and", []) + [
            {"$or": [{"country": {"$regex": country.strip(), "$options": "i"}}, {"location": {"$regex": country.strip(), "$options": "i"}}]}
        ]
    if city and city.lower() != "all":
        query["location"] = {"$regex": city.strip(), "$options": "i"}
    if language and language.lower() != "all":
        query["language"] = {"$regex": language.strip(), "$options": "i"}
    if content_type and content_type.lower() != "all":
        query["content_type"] = {"$regex": content_type.strip(), "$options": "i"}
    if past_brand:
        query["past_brands"] = {"$regex": past_brand.strip(), "$options": "i"}

    followers_filter: Dict[str, Any] = {}
    if min_followers is not None:
        followers_filter["$gte"] = min_followers
    if max_followers is not None:
        followers_filter["$lte"] = max_followers
    if followers_filter:
        query["followers"] = followers_filter

    if min_engagement is not None:
        query["engagement_rate"] = {"$gte": min_engagement}
    if max_cost_inr is not None:
        query["estimated_cost_inr"] = {"$lte": max_cost_inr}

    if q:
        regex = {"$regex": q.strip(), "$options": "i"}
        query["$or"] = [
            {"name": regex},
            {"handle": regex},
            {"niche": regex},
            {"location": regex},
            {"country": regex},
        ]

    safe_limit = max(1, min(limit, 50))
    safe_page = max(1, page)
    skip = (safe_page - 1) * safe_limit

    total = await db["influencers"].count_documents(query)
    docs = (
        await db["influencers"]
        .find(query, {"_id": 0})
        .sort("followers", -1)
        .skip(skip)
        .limit(safe_limit)
        .to_list(length=safe_limit)
    )

    live_discovered = 0
    if q and q.strip() and live_search and len(docs) < 4 and safe_page == 1:
        try:
            newly_found = await search_and_index_live_creators(
                db,
                query_text=q.strip(),
                niche_hint=niche or "Creator",
                country_hint=country or "India",
                max_results=6,
            )
            if newly_found:
                live_discovered = len(newly_found)
                seen_ids = {d["id"] for d in docs}
                for nf in newly_found:
                    if nf["id"] not in seen_ids:
                        docs.append(nf)
                        seen_ids.add(nf["id"])
                total = max(total, len(docs))
        except Exception:
            pass

    dummy_req = RecommendationRequest()
    results = [_score_creator(inf, dummy_req) for inf in docs]

    return {
        "success": True,
        "message": f"Found {total} influencers",
        "data": results,
        "live_discovered": live_discovered,
        "pagination": {
            "total": total,
            "page": safe_page,
            "limit": safe_limit,
            "pages": max(1, (total + safe_limit - 1) // safe_limit),
        },
        "data_source": "youtube_public_live_feed" if any(r.get("data_source") == "youtube_public_live_feed" for r in results) else "youtube_public_registry",
    }


@router.get("/api/influencers/live-search")
async def universal_live_search(q: str, niche: str = "Creator", country: str = "India", limit: int = 6):
    """Explicit universal real-time creator search across YouTube Channels -> MongoDB."""
    db = await get_db()
    clean_q = (q or "").strip()
    if len(clean_q) < 2:
        raise HTTPException(status_code=400, detail="Enter at least 2 characters to search live creators")
    try:
        found = await search_and_index_live_creators(
            db, query_text=clean_q, niche_hint=niche, country_hint=country, max_results=min(max(limit, 1), 10)
        )
        dummy_req = RecommendationRequest()
        return {
            "success": True,
            "query": clean_q,
            "count": len(found),
            "data": [_score_creator(d, dummy_req) for d in found],
            "data_source": "youtube_public_live_feed",
        }
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Live creator search unavailable: {exc}")


@router.post("/api/influencers/live-sync")
async def live_sync_creators(limit: int = 18):
    """Refresh creator metrics, avatars, and latest videos live from YouTube public feeds."""
    db = await get_db()
    summary = await sync_creators_with_live_feeds(db, limit=min(max(limit, 1), 30))
    return {"success": True, **summary}


@router.post("/api/influencers/lookup")
async def lookup_real_creator(payload: LookupCreatorRequest):
    """Resolve and save any live YouTube creator handle or channel URL in real time."""
    db = await get_db()
    try:
        creator = await lookup_and_upsert_creator(
            db, handle_or_url=payload.handle, niche=payload.niche, country=payload.country
        )
        dummy_req = RecommendationRequest()
        return {"success": True, "creator": _score_creator(creator, dummy_req)}
    except Exception as exc:
        raise HTTPException(
            status_code=404,
            detail=f"Could not fetch live creator profile for '{payload.handle}': {exc}",
        )


@router.post("/api/influencers/recommend")
async def recommend_influencers(payload: RecommendationRequest):
    """AI Campaign-Fit Influencer Recommendation Engine with transparent scoring."""
    db = await get_db()
    docs = await db["influencers"].find({}, {"_id": 0}).to_list(length=200)
    scored = [_score_creator(inf, payload) for inf in docs]
    scored.sort(key=lambda x: x["match_score"], reverse=True)
    return {
        "success": True,
        "recommendations": scored[: payload.limit],
        "methodology": "Weighted multi-factor scoring (niche 25%, audience 20%, engagement quality 20%, budget 13%, location 12%, platform 10%).",
        "disclaimer": "Audience metrics reflect public creator channel feeds; campaign pricing & expected reach are algorithmic model estimates.",
    }


@router.post("/api/influencers/compare")
async def compare_influencers(payload: CompareRequest):
    """Compare up to 6 influencers side-by-side."""
    db = await get_db()
    docs = await db["influencers"].find(
        {"id": {"$in": payload.influencer_ids}}, {"_id": 0}
    ).to_list(length=10)
    if not docs:
        raise HTTPException(status_code=404, detail="No matching influencers found")
    dummy_req = RecommendationRequest()
    enriched = [_score_creator(d, dummy_req) for d in docs]
    return {"success": True, "data": enriched}


@router.get("/api/portfolios")
async def get_all_portfolios():
    db = await get_db()
    docs = await db["portfolios"].find({}, {"_id": 0}).to_list(length=100)
    summaries = [
        {
            "id": p["id"],
            "channel_id": p.get("channel_id", ""),
            "official_url": p.get("official_url", ""),
            "name": p["name"],
            "handle": p["handle"],
            "platform": p.get("platform", "youtube"),
            "niche": p.get("niche", "Creator"),
            "followers": p.get("stats", {}).get("followers", 0),
            "engagement_rate": p.get("stats", {}).get("engagement_rate", 0),
            "avg_views": p.get("stats", {}).get("avg_views", 0),
            "avatar": p.get("avatar", ""),
            "cover_image": p.get("cover_image", ""),
            "data_source": p.get("data_source", "youtube_public_registry"),
            "last_synced_at": p.get("last_synced_at"),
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
    db = await get_db()
    portfolio = await db["portfolios"].find_one({"id": influencer_id}, {"_id": 0})
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    creator = await db["influencers"].find_one({"id": influencer_id}, {"_id": 0})
    if creator:
        if not portfolio.get("contact_email") and creator.get("contact_email"):
            portfolio["contact_email"] = creator["contact_email"]
        if not portfolio.get("instagram_handle") and creator.get("instagram_handle"):
            portfolio["instagram_handle"] = creator["instagram_handle"]
        if not portfolio.get("social_links") and creator.get("social_links"):
            portfolio["social_links"] = creator["social_links"]
        if not portfolio.get("location") and creator.get("location"):
            portfolio["location"] = creator["location"]
    return {"success": True, "data": portfolio}
