from datetime import datetime, timezone
from typing import Any, Dict, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import get_optional_user

router = APIRouter(prefix="/api/marketplace", tags=["marketplace"])


class CreateBrandOpportunityRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    industry: str = Field(..., min_length=1, max_length=100)
    budget_range: str = Field(..., min_length=1, max_length=60)
    requirements: str = Field(..., min_length=1, max_length=300)
    description: str = Field(..., min_length=5, max_length=1000)
    campaign_type: str = Field(default="Sponsored Content")
    deadline: str = Field(default="2027-01-31")
    logo: Optional[str] = None


class ApplyRequest(BaseModel):
    brand_id: str = Field(..., min_length=1)
    influencer_id: Optional[str] = None
    message: str = Field(default="")


class ApplicationStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(pending|accepted|rejected)$")


@router.get("/brands")
async def get_marketplace_brands():
    """Get available brand collaboration opportunities from MongoDB."""
    db = await get_db()
    brands = await db["marketplace_brands"].find({}, {"_id": 0}).to_list(length=100)
    return {"success": True, "data": brands}


@router.post("/brands")
async def create_marketplace_brand(
    payload: CreateBrandOpportunityRequest,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Publish a new brand campaign opportunity to the marketplace."""
    db = await get_db()
    doc = {
        "id": str(uuid.uuid4()),
        "owner_id": current_user["id"] if current_user else None,
        "name": payload.name,
        "industry": payload.industry,
        "budget_range": payload.budget_range,
        "requirements": payload.requirements,
        "description": payload.description,
        "logo": payload.logo
        or "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=100&h=100&fit=crop",
        "campaign_type": payload.campaign_type,
        "deadline": payload.deadline,
        "status": "active",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db["marketplace_brands"].insert_one(dict(doc))
    doc.pop("_id", None)
    return {"success": True, "message": "Opportunity posted!", "data": doc}


@router.get("/influencers")
async def get_marketplace_influencers():
    """Get available verified creators in the marketplace from MongoDB with INR rate estimates."""
    db = await get_db()
    custom_entries = await db["marketplace_influencers"].find({}, {"_id": 0}).to_list(length=50)
    verified = await db["influencers"].find({}, {"_id": 0}).sort("followers", -1).to_list(length=30)

    seen_ids = {c.get("id") for c in custom_entries}
    merged = list(custom_entries)
    for inf in verified:
        if inf.get("id") in seen_ids:
            continue
        followers = int(inf.get("followers", 0) or 0)
        est_min = max(3500, min(250000, round((followers / 1000) * 180 / 500) * 500))
        est_max = max(est_min + 2500, round(est_min * 1.8 / 500) * 500)
        merged.append(
            {
                "id": inf["id"],
                "name": inf.get("name", "Creator"),
                "handle": inf.get("handle", "@creator"),
                "platform": inf.get("platform", "youtube"),
                "niche": inf.get("niche", "Creator"),
                "location": inf.get("location") or inf.get("country", "India"),
                "followers": followers,
                "engagement_rate": round(float(inf.get("engagement_rate", 4.2) or 4.2), 2),
                "bio": inf.get("bio")
                or f"Verified {inf.get('niche', 'Digital')} creator sharing engaging content for {inf.get('country', 'India')} audiences.",
                "avatar": inf.get("avatar", ""),
                "contact_email": inf.get("contact_email"),
                "official_url": inf.get("official_url", ""),
                "rate": f"₹{est_min:,} - ₹{est_max:,} / deliverable",
                "verified": True,
                "available": True,
            }
        )
    return {"success": True, "data": merged}


@router.post("/apply")
async def apply_to_brand(
    payload: ApplyRequest,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Submit a creator application to a brand opportunity and persist in MongoDB."""
    db = await get_db()
    brand = await db["marketplace_brands"].find_one({"id": payload.brand_id}, {"_id": 0})
    now_iso = datetime.now(timezone.utc).isoformat()

    applicant_id = (
        str(current_user["id"])
        if current_user
        else str(payload.influencer_id or "guest-creator")
    )
    applicant_name = current_user["name"] if current_user else "Creator Applicant"

    application = {
        "id": str(uuid.uuid4()),
        "brand_id": payload.brand_id,
        "brand_name": brand.get("name", "Brand Opportunity") if brand else "Brand Opportunity",
        "campaign_type": brand.get("campaign_type", "Collaboration") if brand else "Collaboration",
        "influencer_id": applicant_id,
        "influencer_name": applicant_name,
        "message": payload.message,
        "status": "pending",
        "applied_at": now_iso,
    }
    await db["applications"].insert_one(dict(application))
    application.pop("_id", None)

    return {
        "success": True,
        "message": "Application submitted successfully!",
        "data": application,
    }


@router.get("/applications")
async def list_applications(current_user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    """List marketplace applications from MongoDB."""
    db = await get_db()
    query: Dict[str, Any] = {}
    if current_user and current_user.get("userType") == "influencer":
        query["influencer_id"] = current_user["id"]

    apps = await db["applications"].find(query, {"_id": 0}).sort("applied_at", -1).to_list(length=100)
    return {"success": True, "data": apps}


@router.patch("/applications/{app_id}")
async def update_application_status(app_id: str, payload: ApplicationStatusUpdate):
    """Accept or reject an application; accepted applications create a collaboration."""
    db = await get_db()
    app_doc = await db["applications"].find_one({"id": app_id}, {"_id": 0})
    if not app_doc:
        raise HTTPException(status_code=404, detail="Application not found")

    await db["applications"].update_one(
        {"id": app_id},
        {"$set": {"status": payload.status, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )

    if payload.status == "accepted":
        collab_doc = {
            "id": str(uuid.uuid4()),
            "influencer_id": app_doc.get("influencer_id"),
            "brand": app_doc.get("brand_name", "Brand Partner"),
            "campaign": app_doc.get("campaign_type", "Marketplace Collaboration"),
            "status": "active",
            "payment": 15000,
            "deliverables": ["1 Reel", "2 Stories"],
            "deadline": "2027-01-31",
            "engagement_target": 25000,
            "current_engagement": 0,
            "brand_rating": 4.8,
            "performance": [],
        }
        await db["collaborations"].insert_one(collab_doc)

    updated = await db["applications"].find_one({"id": app_id}, {"_id": 0})
    return {"success": True, "data": updated}
