from datetime import datetime, timezone
from typing import Any, Dict, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import get_optional_user

router = APIRouter(prefix="/api/events", tags=["events"])


class EventPayload(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = ""
    date: str = Field(..., min_length=1)
    time: str = Field(..., min_length=1)
    type: str = Field(default="meeting")
    status: str = Field(default="scheduled")


@router.get("")
async def get_events(current_user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    """Get calendar events from MongoDB."""
    db = await get_db()
    query: Dict[str, Any] = {}
    if current_user:
        query = {"$or": [{"user_id": current_user["id"]}, {"user_id": None}]}
    events = await db["events"].find(query, {"_id": 0}).sort("date", 1).to_list(length=200)
    return {"success": True, "data": events}


@router.post("")
async def create_event(
    payload: EventPayload,
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    """Create a calendar event in MongoDB."""
    db = await get_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": str(uuid.uuid4()),
        "title": payload.title,
        "description": payload.description or "",
        "date": payload.date,
        "time": payload.time,
        "type": payload.type,
        "status": payload.status,
        "user_id": current_user["id"] if current_user else None,
        "created_at": now_iso,
        "updated_at": now_iso,
    }
    await db["events"].insert_one(dict(doc))
    doc.pop("_id", None)
    return {"success": True, "data": doc}


@router.put("/{event_id}")
async def update_event(event_id: str, payload: EventPayload):
    """Update a calendar event in MongoDB."""
    db = await get_db()
    updates = {
        "title": payload.title,
        "description": payload.description or "",
        "date": payload.date,
        "time": payload.time,
        "type": payload.type,
        "status": payload.status,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await db["events"].update_one({"id": event_id}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    updated = await db["events"].find_one({"id": event_id}, {"_id": 0})
    return {"success": True, "data": updated}


@router.delete("/{event_id}")
async def delete_event(event_id: str):
    """Delete a calendar event from MongoDB."""
    db = await get_db()
    result = await db["events"].delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"success": True, "message": "Event deleted successfully"}
