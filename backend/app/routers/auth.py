from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field

from ..database import get_db
from ..security import (
    create_access_token,
    get_current_user,
    hash_password,
    normalize_user_type,
    serialize_user,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    userType: Optional[str] = None
    type: Optional[str] = None
    company: Optional[str] = None
    city: Optional[str] = None
    phone: Optional[str] = None
    platform: Optional[str] = None
    platforms: Optional[List[str]] = None
    handle: Optional[str] = None
    followers: Optional[Any] = None
    niche: Optional[str] = None
    bio: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)
    userType: Optional[str] = None


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=120)
    company: Optional[str] = None
    city: Optional[str] = None
    phone: Optional[str] = None
    platform: Optional[str] = None
    platforms: Optional[List[str]] = None
    handle: Optional[str] = None
    followers: Optional[Any] = None
    niche: Optional[str] = None
    bio: Optional[str] = None
    avatar: Optional[str] = None


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(payload: RegisterRequest):
    """Register a new company or influencer account in MongoDB and issue JWT."""
    db = await get_db()
    email_norm = payload.email.strip().lower()

    existing = await db["users"].find_one({"email": email_norm})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user_type = normalize_user_type(payload.userType or payload.type or "company")
    user_id = str(uuid.uuid4())
    now_iso = datetime.now(timezone.utc).isoformat()

    user_doc: Dict[str, Any] = {
        "id": user_id,
        "name": payload.name.strip(),
        "email": email_norm,
        "password_hash": hash_password(payload.password),
        "userType": user_type,
        "company": payload.company or (f"{payload.name.strip()}" if user_type == "company" else None),
        "city": payload.city,
        "phone": payload.phone,
        "platform": payload.platform,
        "platforms": payload.platforms or ([] if not payload.platform else [payload.platform]),
        "handle": payload.handle,
        "followers": payload.followers,
        "niche": payload.niche,
        "bio": payload.bio,
        "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        "created_at": now_iso,
        "updated_at": now_iso,
    }

    await db["users"].insert_one(user_doc)
    token = create_access_token(subject=user_id, user_type=user_type, email=email_norm)

    return {
        "success": True,
        "message": "Account created successfully!",
        "token": token,
        "user": serialize_user(user_doc),
    }


@router.post("/login")
async def login_user(payload: LoginRequest):
    """Authenticate user credentials against MongoDB and issue JWT."""
    db = await get_db()
    email_norm = payload.email.strip().lower()

    user_doc = await db["users"].find_one({"email": email_norm})
    if not user_doc or not verify_password(payload.password, user_doc.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    actual_type = normalize_user_type(user_doc.get("userType"))
    if payload.userType:
        requested_type = normalize_user_type(payload.userType)
        if actual_type != requested_type:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"This account is registered as a {actual_type}. Please sign in under {actual_type}.",
            )

    token = create_access_token(subject=user_doc["id"], user_type=actual_type, email=email_norm)

    return {
        "success": True,
        "message": "Signed in successfully!",
        "token": token,
        "user": serialize_user(user_doc),
    }


@router.get("/me")
async def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    """Return the currently authenticated user profile."""
    return {"success": True, "user": current_user}


@router.put("/profile")
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Update profile fields for the authenticated user in MongoDB."""
    db = await get_db()
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        return {"success": True, "user": current_user}

    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db["users"].update_one({"id": current_user["id"]}, {"$set": updates})
    updated = await db["users"].find_one({"id": current_user["id"]})
    return {
        "success": True,
        "message": "Profile updated successfully!",
        "user": serialize_user(updated),
    }
