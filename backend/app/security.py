from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import settings
from .database import get_db

bearer_scheme = HTTPBearer(auto_error=False)


def normalize_user_type(raw_type: Optional[str]) -> str:
    """Normalize legacy role names ('brand' -> 'company', 'creator' -> 'influencer')."""
    val = (raw_type or "company").strip().lower()
    if val in ("brand", "company", "agency"):
        return "company"
    if val in ("creator", "influencer"):
        return "influencer"
    return "company"


def hash_password(password: str) -> str:
    """Hash a plaintext password using bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against its bcrypt hash."""
    if not hashed_password:
        return False
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False


def create_access_token(
    subject: str,
    user_type: str,
    email: str,
    expires_delta: Optional[timedelta] = None,
) -> str:
    """Create a signed JWT access token."""
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload = {
        "sub": subject,
        "userType": normalize_user_type(user_type),
        "email": email,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> Dict[str, Any]:
    """Decode and validate a JWT access token."""
    try:
        return jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )


def serialize_user(doc: Dict[str, Any]) -> Dict[str, Any]:
    """Strip sensitive fields and normalize user shape for API responses."""
    user_type = normalize_user_type(doc.get("userType") or doc.get("role"))
    return {
        "id": str(doc.get("id") or doc.get("_id")),
        "name": doc.get("name", ""),
        "email": doc.get("email", ""),
        "userType": user_type,
        "company": doc.get("company"),
        "city": doc.get("city"),
        "phone": doc.get("phone"),
        "platform": doc.get("platform"),
        "platforms": doc.get("platforms") or [],
        "handle": doc.get("handle"),
        "followers": doc.get("followers"),
        "niche": doc.get("niche"),
        "bio": doc.get("bio"),
        "avatar": doc.get("avatar")
        or "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        "created_at": doc.get("created_at"),
    }


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> Optional[Dict[str, Any]]:
    """Return the authenticated user if a valid Bearer token is provided, else None."""
    if not credentials or not credentials.credentials:
        return None
    payload = decode_access_token(credentials.credentials)
    user_id = payload.get("sub")
    if not user_id:
        return None
    db = await get_db()
    user_doc = await db["users"].find_one({"id": user_id})
    if not user_doc:
        return None
    return serialize_user(user_doc)


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> Dict[str, Any]:
    """Require a valid Bearer token and return the authenticated user."""
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    user = await get_optional_user(credentials)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or session invalid.",
        )
    return user
