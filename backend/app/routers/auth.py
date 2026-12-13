from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field

from ..database import get_db
from ..security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user,
    hash_password,
    normalize_user_type,
    serialize_user,
    verify_password,
    write_audit_log,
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
    country: Optional[str] = "India"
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


class RefreshRequest(BaseModel):
    refresh_token: str = Field(..., min_length=10)


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=120)
    company: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    phone: Optional[str] = None
    platform: Optional[str] = None
    platforms: Optional[List[str]] = None
    social_accounts: Optional[List[Dict[str, Any]]] = None
    handle: Optional[str] = None
    followers: Optional[Any] = None
    niche: Optional[str] = None
    bio: Optional[str] = None
    avatar: Optional[str] = None


async def _issue_session_tokens(db: Any, user_doc: Dict[str, Any]) -> tuple[str, str]:
    user_type = normalize_user_type(user_doc.get("userType"))
    access_token = create_access_token(
        subject=user_doc["id"], user_type=user_type, email=user_doc["email"]
    )
    refresh_token, jti, expires_at = create_refresh_token(
        subject=user_doc["id"], user_type=user_type, email=user_doc["email"]
    )
    await db["refresh_tokens"].insert_one(
        {
            "jti": jti,
            "user_id": user_doc["id"],
            "revoked": False,
            "expires_at": expires_at,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return access_token, refresh_token


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(payload: RegisterRequest):
    """Register a new company, influencer, or agency account and issue JWT tokens."""
    db = await get_db()
    email_norm = payload.email.strip().lower()

    existing = await db["users"].find_one({"email": email_norm})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user_type = normalize_user_type(payload.userType or payload.type or "company")
    if user_type == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin accounts cannot be self-registered.",
        )

    user_id = str(uuid.uuid4())
    now_iso = datetime.now(timezone.utc).isoformat()
    social_accounts = []
    if payload.handle:
        social_accounts.append(
            {
                "platform": payload.platform or "instagram",
                "handle": payload.handle,
                "followers": payload.followers or "0",
                "verified": False,
            }
        )

    user_doc: Dict[str, Any] = {
        "id": user_id,
        "name": payload.name.strip(),
        "email": email_norm,
        "password_hash": hash_password(payload.password),
        "userType": user_type,
        "company": payload.company
        or (payload.name.strip() if user_type in ("company", "agency") else None),
        "city": payload.city,
        "country": payload.country or "India",
        "phone": payload.phone,
        "platform": payload.platform,
        "platforms": payload.platforms or ([] if not payload.platform else [payload.platform]),
        "social_accounts": social_accounts,
        "handle": payload.handle,
        "followers": payload.followers,
        "niche": payload.niche,
        "bio": payload.bio,
        "plan": "starter",
        "is_active": True,
        "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        "created_at": now_iso,
        "updated_at": now_iso,
    }

    await db["users"].insert_one(user_doc)
    token, refresh_token = await _issue_session_tokens(db, user_doc)
    await write_audit_log(db, "user.register", user_id, email_norm, "user", user_id, {"userType": user_type})

    return {
        "success": True,
        "message": "Account created successfully!",
        "token": token,
        "refresh_token": refresh_token,
        "user": serialize_user(user_doc),
    }


@router.post("/login")
async def login_user(payload: LoginRequest):
    """Authenticate user credentials against MongoDB and issue access + refresh JWTs."""
    db = await get_db()
    email_norm = payload.email.strip().lower()

    user_doc = await db["users"].find_one({"email": email_norm})
    if not user_doc or not verify_password(payload.password, user_doc.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if user_doc.get("is_active") is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been suspended. Contact support.",
        )

    actual_type = normalize_user_type(user_doc.get("userType"))
    if payload.userType:
        requested_type = normalize_user_type(payload.userType)
        if actual_type != requested_type:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"This account is registered as a {actual_type}. Please sign in under {actual_type}.",
            )

    token, refresh_token = await _issue_session_tokens(db, user_doc)
    await write_audit_log(db, "user.login", user_doc["id"], email_norm, "user", user_doc["id"])

    return {
        "success": True,
        "message": "Signed in successfully!",
        "token": token,
        "refresh_token": refresh_token,
        "user": serialize_user(user_doc),
    }


@router.post("/refresh")
async def refresh_session(payload: RefreshRequest):
    """Rotate refresh token and issue a fresh access token."""
    db = await get_db()
    decoded = decode_token(payload.refresh_token, expected_type="refresh")
    jti = decoded.get("jti")
    user_id = decoded.get("sub")

    stored = await db["refresh_tokens"].find_one({"jti": jti, "user_id": user_id})
    if not stored or stored.get("revoked"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token revoked or invalid.",
        )

    await db["refresh_tokens"].update_one({"jti": jti}, {"$set": {"revoked": True}})
    user_doc = await db["users"].find_one({"id": user_id})
    if not user_doc or user_doc.get("is_active") is False:
        raise HTTPException(status_code=401, detail="Account unavailable.")

    new_access, new_refresh = await _issue_session_tokens(db, user_doc)
    return {
        "success": True,
        "token": new_access,
        "refresh_token": new_refresh,
        "user": serialize_user(user_doc),
    }


@router.post("/logout")
async def logout_user(
    payload: Optional[RefreshRequest] = None,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Revoke refresh tokens and log user sign-out."""
    db = await get_db()
    if payload and payload.refresh_token:
        try:
            decoded = decode_token(payload.refresh_token, expected_type="refresh")
            await db["refresh_tokens"].update_one(
                {"jti": decoded.get("jti")}, {"$set": {"revoked": True}}
            )
        except HTTPException:
            pass
    else:
        await db["refresh_tokens"].update_many(
            {"user_id": current_user["id"]}, {"$set": {"revoked": True}}
        )

    await write_audit_log(db, "user.logout", current_user["id"], current_user["email"], "user", current_user["id"])
    return {"success": True, "message": "Signed out cleanly."}


@router.get("/me")
async def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    """Return the currently authenticated user profile."""
    return {"success": True, "user": current_user}


@router.put("/profile")
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Update profile and linked social accounts for the authenticated user."""
    db = await get_db()
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        return {"success": True, "user": current_user}

    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db["users"].update_one({"id": current_user["id"]}, {"$set": updates})
    updated = await db["users"].find_one({"id": current_user["id"]})
    await write_audit_log(
        db,
        "user.profile_updated",
        current_user["id"],
        current_user["email"],
        "user",
        current_user["id"],
        {"fields": list(updates.keys())},
    )
    return {
        "success": True,
        "message": "Profile updated successfully!",
        "user": serialize_user(updated),
    }
