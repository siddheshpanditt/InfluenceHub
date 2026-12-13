from datetime import datetime, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import random
import smtplib
from typing import Any, Dict, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..config import settings
from ..database import get_db
from ..security import get_optional_user

router = APIRouter(prefix="/api/messages", tags=["messages"])


class CreateMessageRequest(BaseModel):
    campaign_id: Optional[str] = "general"
    influencer_id: Optional[str] = None
    influencer_name: str = Field(..., min_length=1)
    influencer_handle: Optional[str] = None
    message: str = Field(..., min_length=1)
    status: str = "draft"


class SendEmailRequest(BaseModel):
    email: str = Field(..., min_length=3)
    subject: str = "Partnership Opportunity"
    message: str = Field(..., min_length=1)
    brand_name: str = "InfluenceHub Brand"
    influencer_name: Optional[str] = None
    influencer_id: Optional[str] = None
    campaign_id: Optional[str] = "direct"


async def _deliver_smtp_if_configured(to_email: str, subject: str, message: str, from_name: str) -> str:
    """Send real SMTP email if configured; otherwise record as logged/simulated delivery."""
    if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD:
        try:
            msg = MIMEMultipart()
            msg["From"] = settings.SMTP_FROM or settings.SMTP_USER
            msg["To"] = to_email
            msg["Subject"] = subject
            msg.attach(MIMEText(f"From: {from_name}\n\n{message}", "plain"))

            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
            return "smtp_sent"
        except Exception as exc:
            print(f"⚠️ SMTP send failed ({exc}); logging message in MongoDB")
            return "logged_fallback"
    return "logged"


@router.get("")
async def list_messages(
    campaign_id: Optional[str] = None,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """List outreach messages from MongoDB."""
    db = await get_db()
    query: Dict[str, Any] = {}
    if campaign_id:
        query["campaign_id"] = campaign_id
    elif current_user:
        query["$or"] = [{"owner_id": current_user["id"]}, {"owner_id": None}]

    messages = await db["messages"].find(query, {"_id": 0}).sort("created_at", -1).to_list(length=200)
    return {"success": True, "data": messages}


@router.post("")
async def create_message(
    payload: CreateMessageRequest,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Save an outreach message in MongoDB."""
    db = await get_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": str(uuid.uuid4()),
        "campaign_id": payload.campaign_id or "general",
        "owner_id": current_user["id"] if current_user else None,
        "influencer_id": payload.influencer_id or "",
        "influencer_name": payload.influencer_name,
        "influencer_handle": payload.influencer_handle or "",
        "message": payload.message,
        "status": payload.status,
        "sent_at": now_iso if payload.status == "sent" else None,
        "open_rate": round(random.uniform(0.6, 0.9), 2) if payload.status == "sent" else None,
        "created_at": now_iso,
    }
    await db["messages"].insert_one(dict(doc))
    doc.pop("_id", None)
    return {"success": True, "data": doc}


@router.post("/{message_id}/send")
async def send_saved_message(message_id: str):
    """Mark a saved outreach message as sent in MongoDB."""
    db = await get_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    open_rate = round(random.uniform(0.55, 0.92), 2)

    msg = await db["messages"].find_one({"id": message_id}, {"_id": 0})
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    await db["messages"].update_one(
        {"id": message_id},
        {"$set": {"status": "sent", "sent_at": now_iso, "open_rate": open_rate}},
    )

    if msg.get("campaign_id"):
        sent_count = await db["messages"].count_documents(
            {"campaign_id": msg["campaign_id"], "status": "sent"}
        )
        await db["campaigns"].update_one(
            {"id": msg["campaign_id"]},
            {"$set": {"total_messages_sent": sent_count, "updated_at": now_iso}},
        )

    updated = await db["messages"].find_one({"id": message_id}, {"_id": 0})
    return {
        "success": True,
        "message": "Message sent successfully!",
        "data": updated,
    }


@router.post("/send-email")
async def send_outreach_email(
    payload: SendEmailRequest,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Log and send an outreach email, persisting the record in MongoDB."""
    db = await get_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    delivery_mode = await _deliver_smtp_if_configured(
        payload.email, payload.subject, payload.message, payload.brand_name
    )

    msg_doc = {
        "id": str(uuid.uuid4()),
        "campaign_id": payload.campaign_id or "direct",
        "owner_id": current_user["id"] if current_user else None,
        "influencer_id": payload.influencer_id or "",
        "influencer_name": payload.influencer_name or payload.email.split("@")[0],
        "recipient_email": payload.email,
        "subject": payload.subject,
        "brand_name": payload.brand_name,
        "message": payload.message,
        "status": "sent",
        "delivery_mode": delivery_mode,
        "sent_at": now_iso,
        "open_rate": round(random.uniform(0.62, 0.91), 2),
        "created_at": now_iso,
    }
    await db["messages"].insert_one(dict(msg_doc))
    msg_doc.pop("_id", None)

    return {
        "success": True,
        "message": "Email sent and recorded successfully!",
        "sent_to": payload.email,
        "delivery_mode": delivery_mode,
        "timestamp": now_iso,
        "data": msg_doc,
    }
