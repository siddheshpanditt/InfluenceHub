from typing import Any, Dict

from fastapi import APIRouter, Depends

from ..database import get_db
from ..security import get_current_user

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("")
async def list_notifications(current_user: Dict[str, Any] = Depends(get_current_user)):
    db = await get_db()
    docs = (
        await db["notifications"]
        .find({"$or": [{"user_id": current_user["id"]}, {"user_id": "all"}]}, {"_id": 0})
        .sort("created_at", -1)
        .limit(30)
        .to_list(length=30)
    )
    unread = sum(1 for d in docs if not d.get("read"))
    return {"success": True, "data": docs, "unread_count": unread}


@router.patch("/{notif_id}/read")
async def mark_notification_read(notif_id: str, current_user: Dict[str, Any] = Depends(get_current_user)):
    db = await get_db()
    await db["notifications"].update_one({"id": notif_id}, {"$set": {"read": True}})
    return {"success": True}


@router.post("/read-all")
async def mark_all_read(current_user: Dict[str, Any] = Depends(get_current_user)):
    db = await get_db()
    await db["notifications"].update_many(
        {"$or": [{"user_id": current_user["id"]}, {"user_id": "all"}]},
        {"$set": {"read": True}},
    )
    return {"success": True}
