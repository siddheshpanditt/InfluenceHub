from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..config import settings
from ..database import get_db
from ..security import get_current_user, get_optional_user, push_notification, write_audit_log

router = APIRouter(tags=["contracts", "billing"])


class ContractCreateRequest(BaseModel):
    campaign_id: Optional[str] = ""
    campaign_name: str = Field(..., min_length=2, max_length=200)
    influencer_name: str = Field(..., min_length=2, max_length=120)
    influencer_id: Optional[str] = "demo-influencer-1"
    amount: float = Field(..., gt=0)
    currency: str = Field(default="INR")
    deliverables: List[str] = Field(default_factory=lambda: ["1 Reel", "2 Stories"])
    usage_days: int = Field(default=30, ge=0, le=365)


class InvoiceCreateRequest(BaseModel):
    contract_id: Optional[str] = ""
    recipient_name: str = Field(..., min_length=2, max_length=120)
    subtotal: float = Field(..., gt=0)
    tax_rate: float = Field(default=0.18, ge=0, le=0.5)
    currency: str = Field(default="INR")


class SandboxCheckoutRequest(BaseModel):
    gateway: str = Field(default="razorpay", pattern="^(razorpay|stripe)$")


@router.get("/api/contracts")
async def list_contracts(current_user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    db = await get_db()
    query: Dict[str, Any] = {}
    if current_user and current_user.get("userType") != "admin":
        query = {
            "$or": [
                {"brand_id": current_user["id"]},
                {"influencer_id": current_user["id"]},
                {"brand_id": "demo-company-1"},
            ]
        }
    docs = await db["contracts"].find(query, {"_id": 0}).sort("created_at", -1).to_list(length=100)
    return {"success": True, "data": docs}


@router.post("/api/contracts")
async def create_contract(
    payload: ContractCreateRequest,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Generate an AI-assisted creator agreement and persist it in MongoDB."""
    db = await get_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    brand_name = (current_user.get("company") or current_user.get("name")) if current_user else "InfluenceHub Brand"
    contract_id = f"ctr-{str(uuid.uuid4())[:8]}"
    half = round(payload.amount / 2, 2)

    terms = (
        f"Creator ({payload.influencer_name}) agrees to deliver {', '.join(payload.deliverables)} "
        f"for '{payload.campaign_name}' by {brand_name}. Brand receives {payload.usage_days}-day digital usage rights. "
        f"Creator must include #ad / Paid Partnership disclosure per ASCI/FTC guidelines. "
        f"Payouts release in two milestones: 50% on script approval, 50% on final live post verification."
    )

    doc = {
        "id": contract_id,
        "campaign_id": payload.campaign_id,
        "campaign_name": payload.campaign_name,
        "brand_id": current_user["id"] if current_user else "demo-company-1",
        "brand_name": brand_name,
        "influencer_id": payload.influencer_id or "demo-influencer-1",
        "influencer_name": payload.influencer_name,
        "amount": payload.amount,
        "currency": payload.currency,
        "deliverables": payload.deliverables,
        "milestones": [
            {"id": "m1", "title": "Concept & Draft Approval", "amount": half, "status": "pending"},
            {"id": "m2", "title": "Final Deliverable Live", "amount": round(payload.amount - half, 2), "status": "pending"},
        ],
        "terms": terms,
        "status": "pending_signatures",
        "brand_signed": bool(current_user and current_user.get("userType") in ("company", "agency")),
        "influencer_signed": False,
        "created_at": now_iso,
    }
    await db["contracts"].insert_one(dict(doc))
    doc.pop("_id", None)
    if current_user:
        await write_audit_log(db, "contract.create", current_user["id"], current_user["email"], "contract", contract_id)
    return {"success": True, "data": doc}


@router.post("/api/contracts/{contract_id}/sign")
async def sign_contract(
    contract_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    db = await get_db()
    ctr = await db["contracts"].find_one({"id": contract_id}, {"_id": 0})
    if not ctr:
        raise HTTPException(status_code=404, detail="Contract not found")

    role = current_user.get("userType")
    updates: Dict[str, Any] = {}
    if role == "influencer":
        updates["influencer_signed"] = True
    else:
        updates["brand_signed"] = True

    brand_signed = updates.get("brand_signed", ctr.get("brand_signed", False))
    inf_signed = updates.get("influencer_signed", ctr.get("influencer_signed", False))
    updates["status"] = "signed" if (brand_signed and inf_signed) else "partially_signed"
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()

    await db["contracts"].update_one({"id": contract_id}, {"$set": updates})
    updated = await db["contracts"].find_one({"id": contract_id}, {"_id": 0})
    await write_audit_log(db, "contract.sign", current_user["id"], current_user["email"], "contract", contract_id)
    await push_notification(
        db,
        ctr.get("brand_id") if role == "influencer" else ctr.get("influencer_id"),
        "Contract Signed",
        f"{current_user['name']} signed contract for {ctr.get('campaign_name')}.",
        category="contract",
        link="/billing",
    )
    return {"success": True, "data": updated}


@router.get("/api/invoices")
async def list_invoices(current_user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    db = await get_db()
    docs = await db["invoices"].find({}, {"_id": 0}).sort("created_at", -1).to_list(length=100)
    return {
        "success": True,
        "data": docs,
        "payment_gateways": {
            "razorpay_configured": bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET),
            "stripe_configured": bool(settings.STRIPE_SECRET_KEY),
            "mode": "sandbox",
        },
    }


@router.post("/api/invoices")
async def create_invoice(
    payload: InvoiceCreateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    db = await get_db()
    tax_amount = round(payload.subtotal * payload.tax_rate, 2)
    total = round(payload.subtotal + tax_amount, 2)
    inv_id = f"inv-{str(uuid.uuid4())[:6]}"
    doc = {
        "id": inv_id,
        "invoice_number": f"IH-2026-{str(uuid.uuid4().int)[:4]}",
        "contract_id": payload.contract_id,
        "owner_id": current_user["id"],
        "recipient_id": "demo-influencer-1",
        "recipient_name": payload.recipient_name,
        "subtotal": payload.subtotal,
        "tax_rate": payload.tax_rate,
        "tax_amount": tax_amount,
        "total": total,
        "currency": payload.currency,
        "status": "pending",
        "gateway": "sandbox",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "paid_at": None,
    }
    await db["invoices"].insert_one(dict(doc))
    doc.pop("_id", None)
    await write_audit_log(db, "invoice.create", current_user["id"], current_user["email"], "invoice", inv_id)
    return {"success": True, "data": doc}


@router.post("/api/invoices/{invoice_id}/sandbox-checkout")
async def create_sandbox_checkout(
    invoice_id: str,
    payload: SandboxCheckoutRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """
    Create a Sandbox payment session interface.
    Never simulates real-money settlement without verified gateway credentials + webhooks.
    """
    db = await get_db()
    inv = await db["invoices"].find_one({"id": invoice_id}, {"_id": 0})
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")

    gateway_ready = (
        bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET)
        if payload.gateway == "razorpay"
        else bool(settings.STRIPE_SECRET_KEY)
    )
    session_id = f"sbx_{payload.gateway}_{str(uuid.uuid4())[:8]}"
    await db["invoices"].update_one(
        {"id": invoice_id},
        {
            "$set": {
                "status": "sandbox_authorized",
                "gateway": payload.gateway,
                "sandbox_session_id": session_id,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        },
    )
    await write_audit_log(
        db,
        "billing.sandbox_checkout",
        current_user["id"],
        current_user["email"],
        "invoice",
        invoice_id,
        {"gateway": payload.gateway, "gateway_keys_configured": gateway_ready},
    )

    updated = await db["invoices"].find_one({"id": invoice_id}, {"_id": 0})
    return {
        "success": True,
        "mode": "sandbox",
        "gateway": payload.gateway,
        "gateway_keys_configured": gateway_ready,
        "session_id": session_id,
        "message": (
            f"Sandbox {payload.gateway.title()} checkout intent created ({session_id}). "
            + (
                "Live gateway keys detected."
                if gateway_ready
                else "Add RAZORPAY_KEY_ID/SECRET or STRIPE_SECRET_KEY in backend/.env to enable live settlement."
            )
        ),
        "data": updated,
    }
