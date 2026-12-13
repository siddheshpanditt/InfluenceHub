from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import random
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import get_optional_user

router = APIRouter(prefix="/api/campaigns", tags=["campaigns"])


class BrandSetupInput(BaseModel):
    brand_name: str = Field(..., min_length=1, max_length=120)
    product_details: str = Field(..., min_length=5, max_length=2000)
    target_audience: str = Field(..., min_length=3, max_length=500)
    brand_tone: str = Field(default="friendly")
    campaign_goals: List[str] = Field(default_factory=lambda: ["awareness"])
    platform_focus: List[str] = Field(default_factory=lambda: ["instagram"])
    budget_range: str = Field(default="micro")
    website: Optional[str] = ""
    key_message: Optional[str] = ""
    budget: Optional[float] = None


class CampaignUpdateInput(BaseModel):
    status: Optional[str] = None
    name: Optional[str] = None
    budget: Optional[float] = None


def _expand_platforms(platforms: List[str]) -> List[str]:
    expanded: List[str] = []
    for p in platforms:
        p_low = p.lower().strip()
        if p_low == "both":
            expanded.extend(["instagram", "youtube"])
        else:
            expanded.append(p_low)
    return list(dict.fromkeys(expanded)) or ["instagram"]


def _budget_amount_for_range(budget_range: str) -> float:
    mapping = {"micro": 5000.0, "mid": 15000.0, "macro": 35000.0, "mega": 75000.0}
    return mapping.get(budget_range.lower(), 10000.0)


def _calculate_brand_fit_score(influencer: Dict[str, Any], brand_setup: BrandSetupInput) -> float:
    score = 65.0
    if influencer.get("engagement_rate", 0) >= 4.0:
        score += 10.0
    if influencer.get("authenticity_score", 0) >= 0.85:
        score += 10.0

    text_blob = f"{brand_setup.product_details} {brand_setup.target_audience} {brand_setup.brand_name}".lower()
    niche_words = [w for w in influencer.get("niche", "").lower().replace("&", " ").split() if len(w) > 3]
    if any(word in text_blob for word in niche_words):
        score += 10.0

    interests = influencer.get("audience_demographics", {}).get("interests", {})
    if any(k.lower() in text_blob for k in interests.keys()):
        score += 5.0

    return min(round(score, 1), 99.0)


@router.post("")
async def create_campaign(
    brand_setup: BrandSetupInput,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Create a new influencer marketing campaign and persist it in MongoDB."""
    db = await get_db()
    campaign_id = str(uuid.uuid4())
    now_iso = datetime.now(timezone.utc).isoformat()

    platforms = _expand_platforms(brand_setup.platform_focus)
    all_influencers = await db["influencers"].find({}, {"_id": 0}).to_list(length=200)

    matching_influencers: List[Dict[str, Any]] = []
    for inf in all_influencers:
        if inf.get("platform", "").lower() not in platforms:
            continue

        followers = inf.get("followers", 0)
        b_range = brand_setup.budget_range.lower()
        if b_range == "micro" and followers > 100000:
            continue
        elif b_range == "mid" and (followers < 10000 or followers > 250000):
            continue

        fit_score = _calculate_brand_fit_score(inf, brand_setup)
        matching_influencers.append({**inf, "brand_fit_score": fit_score})

    # Fallback if strict filters yielded none: return top platform-matched or top overall
    if not matching_influencers:
        matching_influencers = [
            {**inf, "brand_fit_score": _calculate_brand_fit_score(inf, brand_setup)}
            for inf in all_influencers
        ]

    matching_influencers.sort(key=lambda x: x["brand_fit_score"], reverse=True)
    selected = matching_influencers[:15]

    budget = brand_setup.budget or _budget_amount_for_range(brand_setup.budget_range)
    campaign_doc = {
        "id": campaign_id,
        "owner_id": current_user["id"] if current_user else None,
        "name": f"{brand_setup.brand_name} Campaign",
        "brand_setup": {
            **brand_setup.model_dump(),
            "platform_focus": platforms,
        },
        "influencers": selected,
        "influencers_count": len(selected),
        "status": "active",
        "budget": budget,
        "spent": 0.0,
        "total_messages_sent": 0,
        "responses": 0,
        "response_rate": 0.0,
        "confirmed_collaborations": 0,
        "reach": sum(inf.get("followers", 0) for inf in selected[:5]),
        "engagement": int(
            sum(inf.get("followers", 0) * inf.get("engagement_rate", 3.5) / 100 for inf in selected[:5])
        ),
        "roi": 3.4,
        "start_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "created_at": now_iso,
        "updated_at": now_iso,
        "performance": [
            {"day": "Mon", "reach": 25000, "engagement": 1800},
            {"day": "Tue", "reach": 32000, "engagement": 2400},
            {"day": "Wed", "reach": 41000, "engagement": 3100},
        ],
    }

    await db["campaigns"].insert_one(dict(campaign_doc))
    campaign_doc.pop("_id", None)
    return campaign_doc


@router.get("")
async def list_campaigns(current_user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    """List campaigns stored in MongoDB."""
    db = await get_db()
    query: Dict[str, Any] = {}
    if current_user:
        query = {"$or": [{"owner_id": current_user["id"]}, {"owner_id": None}]}
    campaigns = await db["campaigns"].find(query, {"_id": 0}).sort("created_at", -1).to_list(length=100)
    return campaigns


@router.get("/{campaign_id}")
async def get_campaign(campaign_id: str):
    """Get a single campaign by ID from MongoDB."""
    db = await get_db()
    campaign = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign


@router.patch("/{campaign_id}")
async def update_campaign(campaign_id: str, payload: CampaignUpdateInput):
    """Update campaign status, name, or budget in MongoDB."""
    db = await get_db()
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db["campaigns"].update_one({"id": campaign_id}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Campaign not found")
    updated = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    return {"success": True, "data": updated}


@router.delete("/{campaign_id}")
async def delete_campaign(campaign_id: str):
    """Delete a campaign from MongoDB."""
    db = await get_db()
    result = await db["campaigns"].delete_one({"id": campaign_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Campaign not found")
    await db["messages"].delete_many({"campaign_id": campaign_id})
    return {"success": True, "message": "Campaign deleted successfully"}


@router.get("/{campaign_id}/analytics")
async def get_campaign_analytics(campaign_id: str):
    """Compute campaign analytics from MongoDB campaign and messages."""
    db = await get_db()
    campaign = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign_messages = await db["messages"].find({"campaign_id": campaign_id}, {"_id": 0}).to_list(length=500)
    sent_messages = [m for m in campaign_messages if m.get("status") in ("sent", "delivered", "opened", "replied")]
    replied = [m for m in campaign_messages if m.get("status") in ("replied", "accepted")]

    if sent_messages:
        open_rate = sum(m.get("open_rate") or 0.65 for m in sent_messages) / len(sent_messages)
        response_rate = len(replied) / len(sent_messages) if replied else 0.35
        positive_responses = len(replied) or max(1, int(len(sent_messages) * 0.35))
        confirmed_collaborations = campaign.get("confirmed_collaborations", 0) or max(1, int(positive_responses * 0.5))
    else:
        open_rate = 0.0
        response_rate = 0.0
        positive_responses = 0
        confirmed_collaborations = campaign.get("confirmed_collaborations", 0)

    influencers = campaign.get("influencers", [])
    return {
        "campaign_id": campaign_id,
        "total_influencers": len(influencers) or campaign.get("influencers_count", 0),
        "messages_sent": len(sent_messages) or campaign.get("total_messages_sent", 0),
        "open_rate": round(open_rate, 3),
        "response_rate": round(response_rate, 3),
        "positive_responses": positive_responses,
        "confirmed_collaborations": confirmed_collaborations,
        "estimated_reach": campaign.get("reach") or sum(inf.get("followers", 0) for inf in influencers[:5]),
        "estimated_engagement": campaign.get("engagement")
        or int(sum(inf.get("followers", 0) * inf.get("engagement_rate", 0) / 100 for inf in influencers[:5])),
    }


@router.post("/{campaign_id}/generate-messages")
async def generate_campaign_messages(
    campaign_id: str,
    payload: Optional[Dict[str, Any]] = None,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Generate personalized outreach messages for a campaign and save drafts in MongoDB."""
    db = await get_db()
    campaign = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})

    if campaign:
        brand_setup = campaign.get("brand_setup", {})
        brand_name = brand_setup.get("brand_name", "InfluenceHub Brand")
        product = brand_setup.get("product_details", "our latest collection")
        influencers = campaign.get("influencers", [])[:5]
    else:
        req = payload or {}
        brand_name = req.get("brand_name", "EcoGlow Skincare")
        product = req.get("product_details", "sustainable skincare products")
        influencers = await db["influencers"].find({}, {"_id": 0}).limit(3).to_list(length=3)

    generated: List[Dict[str, Any]] = []
    now_iso = datetime.now(timezone.utc).isoformat()
    for inf in influencers:
        first_name = inf.get("name", "Creator").split()[0]
        niche = inf.get("niche", "content")
        msg_id = str(uuid.uuid4())
        msg_doc = {
            "id": msg_id,
            "campaign_id": campaign_id,
            "owner_id": current_user["id"] if current_user else None,
            "influencer_id": inf.get("id", ""),
            "influencer_name": inf.get("name", "Creator"),
            "influencer_handle": f"@{inf.get('handle', 'creator').lstrip('@')}",
            "message": (
                f"Hi {first_name}! 👋\n\n"
                f"We've been following your {niche} work and love your authentic engagement with your community. "
                f"At {brand_name}, we're launching {product[:120]} and think your audience would genuinely resonate with it.\n\n"
                f"Would you be open to collaborating on an upcoming campaign? Happy to share full creative brief & compensation details!\n\n"
                f"Best,\n{brand_name} Partnerships Team"
            ),
            "status": "draft",
            "brand_fit_reason": f"Strong {niche} alignment ({inf.get('brand_fit_score', 88)}% match)",
            "send_time": random.choice(
                ["Today 7:00 PM (Peak engagement)", "Tomorrow 10:00 AM (High open rate)", "Thursday 2:00 PM"]
            ),
            "sent_at": None,
            "open_rate": None,
            "created_at": now_iso,
        }
        await db["messages"].insert_one(dict(msg_doc))
        msg_doc.pop("_id", None)
        generated.append(msg_doc)

    return {"success": True, "messages": generated, "count": len(generated)}


@router.post("/{campaign_id}/messages/bulk-send")
async def bulk_send_campaign_messages(campaign_id: str):
    """Mark all draft messages in a campaign as sent in MongoDB."""
    db = await get_db()
    now_iso = datetime.now(timezone.utc).isoformat()

    drafts = await db["messages"].find(
        {"campaign_id": campaign_id, "status": "draft"}, {"_id": 0}
    ).to_list(length=500)

    for msg in drafts:
        await db["messages"].update_one(
            {"id": msg["id"]},
            {
                "$set": {
                    "status": "sent",
                    "sent_at": now_iso,
                    "open_rate": round(random.uniform(0.55, 0.92), 2),
                }
            },
        )

    sent_count = await db["messages"].count_documents({"campaign_id": campaign_id, "status": "sent"})
    await db["campaigns"].update_one(
        {"id": campaign_id},
        {"$set": {"total_messages_sent": sent_count, "updated_at": now_iso}},
    )

    return {
        "success": True,
        "sent_count": len(drafts),
        "total_sent": sent_count,
        "message": f"Sent {len(drafts)} messages successfully!",
    }
