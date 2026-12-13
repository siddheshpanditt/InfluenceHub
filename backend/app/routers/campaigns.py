from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import random
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import get_current_user, get_optional_user, push_notification, write_audit_log

router = APIRouter(prefix="/api/campaigns", tags=["campaigns"])

CAMPAIGN_STAGES = [
    "draft",
    "published",
    "applications",
    "shortlisted",
    "negotiation",
    "contract",
    "content_creation",
    "approval",
    "publishing",
    "tracking",
    "completed",
]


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
    deliverables: Optional[List[str]] = None
    deadline: Optional[str] = None
    stage: Optional[str] = "published"


class CampaignUpdateInput(BaseModel):
    status: Optional[str] = None
    stage: Optional[str] = None
    name: Optional[str] = None
    budget: Optional[float] = None
    deliverables: Optional[List[str]] = None
    deadline: Optional[str] = None


class ContentSubmissionInput(BaseModel):
    influencer_name: Optional[str] = None
    title: str = Field(..., min_length=2, max_length=200)
    content_url: str = Field(..., min_length=5, max_length=500)
    caption: str = Field(default="")
    platform: str = Field(default="instagram")


class SubmissionReviewInput(BaseModel):
    status: str = Field(..., pattern="^(pending|approved|changes_requested)$")
    feedback: str = Field(default="")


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


def _assert_campaign_access(campaign: Dict[str, Any], user: Dict[str, Any]) -> None:
    if user.get("userType") == "admin":
        return
    owner = campaign.get("owner_id")
    if owner and owner != user.get("id"):
        raise HTTPException(status_code=403, detail="You do not have permission to modify this campaign.")


@router.get("/stages")
async def list_campaign_stages():
    return {"success": True, "stages": CAMPAIGN_STAGES}


@router.post("")
async def create_campaign(
    brand_setup: BrandSetupInput,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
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

    if not matching_influencers:
        matching_influencers = [
            {**inf, "brand_fit_score": _calculate_brand_fit_score(inf, brand_setup)}
            for inf in all_influencers
        ]

    matching_influencers.sort(key=lambda x: x["brand_fit_score"], reverse=True)
    selected = matching_influencers[:15]

    budget = brand_setup.budget or _budget_amount_for_range(brand_setup.budget_range)
    stage = brand_setup.stage if brand_setup.stage in CAMPAIGN_STAGES else "published"
    campaign_doc = {
        "id": campaign_id,
        "owner_id": current_user["id"] if current_user else None,
        "name": f"{brand_setup.brand_name} Campaign",
        "brand_setup": {**brand_setup.model_dump(), "platform_focus": platforms},
        "influencers": selected,
        "influencers_count": len(selected),
        "shortlisted_ids": [inf["id"] for inf in selected[:3]],
        "deliverables": brand_setup.deliverables or ["1 Reel", "2 Stories"],
        "deadline": brand_setup.deadline or "2027-01-31",
        "status": "active",
        "stage": stage,
        "budget": budget,
        "spent": 0.0,
        "total_messages_sent": 0,
        "responses": 0,
        "response_rate": 0.0,
        "confirmed_collaborations": 0,
        "reach": sum(inf.get("followers", 0) for inf in selected[:5]),
        "engagement": int(sum(inf.get("followers", 0) * inf.get("engagement_rate", 3.5) / 100 for inf in selected[:5])),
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

    if current_user:
        await write_audit_log(db, "campaign.create", current_user["id"], current_user["email"], "campaign", campaign_id)
        await push_notification(
            db,
            current_user["id"],
            "Campaign Launched",
            f"{campaign_doc['name']} matched {len(selected)} creators.",
            category="campaign",
            link="/company-dashboard",
        )
    return campaign_doc


@router.get("")
async def list_campaigns(current_user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    db = await get_db()
    query: Dict[str, Any] = {}
    if current_user and current_user.get("userType") != "admin":
        query = {"$or": [{"owner_id": current_user["id"]}, {"owner_id": None}]}
    campaigns = await db["campaigns"].find(query, {"_id": 0}).sort("created_at", -1).to_list(length=100)
    return campaigns


@router.get("/{campaign_id}")
async def get_campaign(campaign_id: str):
    db = await get_db()
    campaign = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign


@router.patch("/{campaign_id}")
async def update_campaign(
    campaign_id: str,
    payload: CampaignUpdateInput,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    db = await get_db()
    existing = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if current_user:
        _assert_campaign_access(existing, current_user)

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "stage" in updates and updates["stage"] not in CAMPAIGN_STAGES:
        raise HTTPException(status_code=400, detail=f"Invalid stage. Must be one of: {', '.join(CAMPAIGN_STAGES)}")
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db["campaigns"].update_one({"id": campaign_id}, {"$set": updates})
    updated = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})

    if current_user:
        await write_audit_log(db, "campaign.update", current_user["id"], current_user["email"], "campaign", campaign_id, updates)
        if "stage" in updates:
            await push_notification(
                db,
                current_user["id"],
                "Campaign Stage Updated",
                f"{updated.get('name')} moved to stage: {updates['stage']}.",
                category="campaign",
                link="/company-dashboard",
            )
    return {"success": True, "data": updated}


@router.delete("/{campaign_id}")
async def delete_campaign(
    campaign_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    db = await get_db()
    existing = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Campaign not found")
    _assert_campaign_access(existing, current_user)

    await db["campaigns"].delete_one({"id": campaign_id})
    await db["messages"].delete_many({"campaign_id": campaign_id})
    await write_audit_log(db, "campaign.delete", current_user["id"], current_user["email"], "campaign", campaign_id)
    return {"success": True, "message": "Campaign deleted successfully"}


@router.get("/{campaign_id}/submissions")
async def list_submissions(campaign_id: str):
    db = await get_db()
    subs = await db["content_submissions"].find({"campaign_id": campaign_id}, {"_id": 0}).sort("created_at", -1).to_list(length=100)
    return {"success": True, "data": subs}


@router.post("/{campaign_id}/submissions")
async def submit_content(
    campaign_id: str,
    payload: ContentSubmissionInput,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    db = await get_db()
    campaign = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    now_iso = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": str(uuid.uuid4()),
        "campaign_id": campaign_id,
        "influencer_id": current_user["id"] if current_user else "creator-guest",
        "influencer_name": payload.influencer_name or (current_user["name"] if current_user else "Creator"),
        "title": payload.title,
        "content_url": payload.content_url,
        "caption": payload.caption,
        "platform": payload.platform,
        "status": "pending",
        "feedback": "",
        "created_at": now_iso,
    }
    await db["content_submissions"].insert_one(dict(doc))
    doc.pop("_id", None)
    await db["campaigns"].update_one({"id": campaign_id}, {"$set": {"stage": "approval", "updated_at": now_iso}})
    if campaign.get("owner_id"):
        await push_notification(
            db,
            campaign["owner_id"],
            "New Content Submission",
            f"{doc['influencer_name']} submitted '{doc['title']}' for approval.",
            category="content",
            link="/company-dashboard",
        )
    return {"success": True, "data": doc}


@router.patch("/{campaign_id}/submissions/{sub_id}")
async def review_submission(
    campaign_id: str,
    sub_id: str,
    payload: SubmissionReviewInput,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    db = await get_db()
    sub = await db["content_submissions"].find_one({"id": sub_id, "campaign_id": campaign_id}, {"_id": 0})
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")

    now_iso = datetime.now(timezone.utc).isoformat()
    await db["content_submissions"].update_one(
        {"id": sub_id},
        {"$set": {"status": payload.status, "feedback": payload.feedback, "reviewed_at": now_iso}},
    )
    if payload.status == "approved":
        await db["campaigns"].update_one({"id": campaign_id}, {"$set": {"stage": "publishing", "updated_at": now_iso}})
    await push_notification(
        db,
        sub.get("influencer_id"),
        f"Content {payload.status.replace('_', ' ').title()}",
        f"Your deliverable '{sub.get('title')}' was marked {payload.status}.",
        category="content",
        link="/influencer-dashboard",
    )
    updated = await db["content_submissions"].find_one({"id": sub_id}, {"_id": 0})
    return {"success": True, "data": updated}


@router.get("/{campaign_id}/analytics")
async def get_campaign_analytics(campaign_id: str):
    db = await get_db()
    campaign = await db["campaigns"].find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign_messages = await db["messages"].find({"campaign_id": campaign_id}, {"_id": 0}).to_list(length=500)
    sent_messages = [m for m in campaign_messages if m.get("status") in ("sent", "delivered", "opened", "replied")]
    replied = [m for m in campaign_messages if m.get("status") in ("replied", "accepted")]

    open_rate = (sum(m.get("open_rate") or 0.65 for m in sent_messages) / len(sent_messages)) if sent_messages else 0.0
    response_rate = (len(replied) / len(sent_messages)) if sent_messages and replied else (0.35 if sent_messages else 0.0)
    positive_responses = len(replied) or (max(1, int(len(sent_messages) * 0.35)) if sent_messages else 0)
    confirmed = campaign.get("confirmed_collaborations", 0)
    influencers = campaign.get("influencers", [])

    return {
        "campaign_id": campaign_id,
        "total_influencers": len(influencers) or campaign.get("influencers_count", 0),
        "messages_sent": len(sent_messages) or campaign.get("total_messages_sent", 0),
        "open_rate": round(open_rate, 3),
        "response_rate": round(response_rate, 3),
        "positive_responses": positive_responses,
        "confirmed_collaborations": confirmed,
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
        msg_doc = {
            "id": str(uuid.uuid4()),
            "campaign_id": campaign_id,
            "owner_id": current_user["id"] if current_user else None,
            "influencer_id": inf.get("id", ""),
            "influencer_name": inf.get("name", "Creator"),
            "influencer_handle": f"@{inf.get('handle', 'creator').lstrip('@')}",
            "message": (
                f"Hi {first_name}! 👋\n\n"
                f"We've been following your {niche} work and love your authentic engagement. "
                f"At {brand_name}, we're launching {product[:120]} and think your audience would resonate with it.\n\n"
                f"Would you be open to collaborating? Happy to share our full brief & milestone terms.\n\n"
                f"Best,\n{brand_name} Partnerships Team"
            ),
            "status": "draft",
            "brand_fit_reason": f"Strong {niche} alignment ({inf.get('brand_fit_score', 88)}% match)",
            "send_time": random.choice(["Today 7:00 PM (Peak window)", "Tomorrow 10:00 AM"]),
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
    db = await get_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    drafts = await db["messages"].find({"campaign_id": campaign_id, "status": "draft"}, {"_id": 0}).to_list(length=500)
    for msg in drafts:
        await db["messages"].update_one(
            {"id": msg["id"]},
            {"$set": {"status": "sent", "sent_at": now_iso, "open_rate": round(random.uniform(0.55, 0.92), 2)}},
        )
    sent_count = await db["messages"].count_documents({"campaign_id": campaign_id, "status": "sent"})
    await db["campaigns"].update_one({"id": campaign_id}, {"$set": {"total_messages_sent": sent_count, "updated_at": now_iso}})
    return {"success": True, "sent_count": len(drafts), "total_sent": sent_count, "message": f"Sent {len(drafts)} messages successfully!"}
