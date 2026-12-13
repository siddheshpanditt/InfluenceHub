from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Iterable, Optional
import uuid

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import settings
from .database import get_db

bearer_scheme = HTTPBearer(auto_error=False)
VALID_ROLES = {"company", "influencer", "agency", "admin"}


def normalize_user_type(raw_type: Optional[str]) -> str:
    """Normalize role names ('brand' -> 'company', 'creator' -> 'influencer')."""
    val = (raw_type or "company").strip().lower()
    if val in ("brand", "company"):
        return "company"
    if val in ("creator", "influencer"):
        return "influencer"
    if val == "agency":
        return "agency"
    if val in ("admin", "superadmin", "super_admin"):
        return "admin"
    return "company"


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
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
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload = {
        "sub": subject,
        "type": "access",
        "userType": normalize_user_type(user_type),
        "email": email,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(subject: str, user_type: str, email: str) -> tuple[str, str, str]:
    """Return (encoded_jwt, jti, expires_iso)."""
    jti = str(uuid.uuid4())
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {
        "sub": subject,
        "jti": jti,
        "type": "refresh",
        "userType": normalize_user_type(user_type),
        "email": email,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    token = jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return token, jti, expire.isoformat()


def decode_token(token: str, expected_type: Optional[str] = "access") -> Dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        tok_type = payload.get("type", "access")
        if expected_type and tok_type != expected_type:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type.",
            )
        return payload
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
    user_type = normalize_user_type(doc.get("userType") or doc.get("role"))
    return {
        "id": str(doc.get("id") or doc.get("_id")),
        "name": doc.get("name", ""),
        "email": doc.get("email", ""),
        "userType": user_type,
        "company": doc.get("company"),
        "city": doc.get("city"),
        "country": doc.get("country", "India"),
        "phone": doc.get("phone"),
        "platform": doc.get("platform"),
        "platforms": doc.get("platforms") or [],
        "social_accounts": doc.get("social_accounts") or [],
        "handle": doc.get("handle"),
        "followers": doc.get("followers"),
        "niche": doc.get("niche"),
        "bio": doc.get("bio"),
        "plan": doc.get("plan", "starter"),
        "is_active": doc.get("is_active", True),
        "avatar": doc.get("avatar")
        or "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        "created_at": doc.get("created_at"),
    }


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> Optional[Dict[str, Any]]:
    if not credentials or not credentials.credentials:
        return None
    payload = decode_token(credentials.credentials, expected_type="access")
    user_id = payload.get("sub")
    if not user_id:
        return None
    db = await get_db()
    user_doc = await db["users"].find_one({"id": user_id})
    if not user_doc or user_doc.get("is_active") is False:
        return None
    return serialize_user(user_doc)


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> Dict[str, Any]:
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


def require_roles(*allowed_roles: str):
    allowed = {normalize_user_type(r) for r in allowed_roles}

    async def _guard(current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
        if current_user["userType"] not in allowed and current_user["userType"] != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission denied. Required role: {', '.join(sorted(allowed))}",
            )
        return current_user

    return _guard


async def write_audit_log(
    db: Any,
    action: str,
    actor_id: Optional[str],
    actor_email: Optional[str],
    resource_type: str,
    resource_id: Optional[str] = None,
    details: Optional[Dict[str, Any]] = None,
) -> None:
    """Persist security and state-change audit logs in MongoDB."""
    try:
        await db["audit_logs"].insert_one(
            {
                "id": str(uuid.uuid4()),
                "action": action,
                "actor_id": actor_id,
                "actor_email": actor_email,
                "resource_type": resource_type,
                "resource_id": resource_id,
                "details": details or {},
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )
    except Exception:
        pass


async def push_notification(
    db: Any,
    user_id: Optional[str],
    title: str,
    message: str,
    category: str = "system",
    link: Optional[str] = None,
) -> Dict[str, Any]:
    """Store a persistent notification and broadcast via WebSocket manager if online."""
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user_id or "all",
        "title": title,
        "message": message,
        "category": category,
        "link": link,
        "read": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db["notifications"].insert_one(dict(doc))
    doc.pop("_id", None)
    try:
        from .realtime import ws_manager

        await ws_manager.send_to_user(doc["user_id"], {"type": "notification", "data": doc})
    except Exception:
        pass
    return doc
