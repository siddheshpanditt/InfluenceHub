from datetime import datetime, timezone
from typing import Any, Dict, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import require_roles, serialize_user, write_audit_log

router = APIRouter(tags=["agency", "admin"])


class AgencyClientCreate(BaseModel):
    brand_name: str = Field(..., min_length=2, max_length=120)
    industry: str = Field(..., min_length=2, max_length=100)
    monthly_retainer: float = Field(..., ge=0)
    contact_email: str = Field(..., min_length=5)


class UserStatusUpdate(BaseModel):
    is_active: bool


@router.get("/api/agency/clients")
async def list_agency_clients(
    current_user: Dict[str, Any] = Depends(require_roles("agency", "company")),
):
    db = await get_db()
    query: Dict[str, Any] = {}
    if current_user.get("userType") != "admin":
        query = {"$or": [{"agency_id": current_user["id"]}, {"agency_id": "demo-agency-1"}]}
    clients = await db["agency_clients"].find(query, {"_id": 0}).sort("created_at", -1).to_list(length=100)
    return {"success": True, "data": clients}


@router.post("/api/agency/clients")
async def create_agency_client(
    payload: AgencyClientCreate,
    current_user: Dict[str, Any] = Depends(require_roles("agency", "company")),
):
    db = await get_db()
    doc = {
        "id": f"cli-{str(uuid.uuid4())[:6]}",
        "agency_id": current_user["id"],
        "brand_name": payload.brand_name,
        "industry": payload.industry,
        "monthly_retainer": payload.monthly_retainer,
        "active_campaigns": 0,
        "total_creators": 0,
        "status": "active",
        "contact_email": payload.contact_email,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db["agency_clients"].insert_one(dict(doc))
    doc.pop("_id", None)
    await write_audit_log(db, "agency.client_create", current_user["id"], current_user["email"], "agency_client", doc["id"])
    return {"success": True, "data": doc}


@router.get("/api/admin/overview")
async def get_admin_overview(
    current_user: Dict[str, Any] = Depends(require_roles("admin")),
):
    db = await get_db()
    users_count = await db["users"].count_documents({})
    campaigns_count = await db["campaigns"].count_documents({})
    influencers_count = await db["influencers"].count_documents({})
    contracts_count = await db["contracts"].count_documents({})
    invoices_count = await db["invoices"].count_documents({})
    audit_logs = await db["audit_logs"].find({}, {"_id": 0}).sort("created_at", -1).limit(25).to_list(length=25)
    users = await db["users"].find({}, {"_id": 0}).sort("created_at", -1).to_list(length=100)
    return {
        "success": True,
        "stats": {
            "total_users": users_count,
            "total_campaigns": campaigns_count,
            "total_influencers": influencers_count,
            "total_contracts": contracts_count,
            "total_invoices": invoices_count,
        },
        "users": [serialize_user(u) for u in users],
        "audit_logs": audit_logs,
    }


@router.patch("/api/admin/users/{user_id}/status")
async def toggle_user_status(
    user_id: str,
    payload: UserStatusUpdate,
    current_user: Dict[str, Any] = Depends(require_roles("admin")),
):
    if user_id == current_user["id"]:
        raise HTTPException(status_code=400, detail="Admins cannot suspend their own account.")
    db = await get_db()
    res = await db["users"].update_one({"id": user_id}, {"$set": {"is_active": payload.is_active}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    await write_audit_log(
        db,
        "admin.user_status",
        current_user["id"],
        current_user["email"],
        "user",
        user_id,
        {"is_active": payload.is_active},
    )
    updated = await db["users"].find_one({"id": user_id})
    return {"success": True, "user": serialize_user(updated)}
