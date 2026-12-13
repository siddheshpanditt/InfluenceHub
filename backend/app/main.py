from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .database import close_mongo_connection, connect_to_mongo, db_manager
from .middleware import RateLimitMiddleware
from .realtime import ws_manager
from .routers import (
    agency_admin,
    ai,
    auth,
    campaigns,
    contracts_billing,
    dashboard,
    events,
    influencers,
    marketplace,
    messages,
    notifications,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await connect_to_mongo()
    try:
        yield
    finally:
        await close_mongo_connection()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description=settings.DESCRIPTION,
    lifespan=lifespan,
)

app.add_middleware(RateLimitMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.onrender\.com",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(_request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"success": False, "detail": f"Internal server error: {str(exc) if settings.DEBUG else 'unexpected error'}"},
    )


app.include_router(auth.router)
app.include_router(campaigns.router)
app.include_router(influencers.router)
app.include_router(messages.router)
app.include_router(events.router)
app.include_router(marketplace.router)
app.include_router(dashboard.router)
app.include_router(ai.router)
app.include_router(contracts_billing.router)
app.include_router(agency_admin.router)
app.include_router(notifications.router)


@app.websocket("/ws/notifications/{user_id}")
async def notifications_ws(websocket: WebSocket, user_id: str):
    await ws_manager.connect(user_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(user_id, websocket)


@app.get("/")
async def root():
    return {
        "message": "🎯 InfluenceHub - AI-First Influencer Marketing SaaS API",
        "version": settings.PROJECT_VERSION,
        "status": "running",
        "database": "connected" if db_manager.is_connected else "disconnected",
        "endpoints": {
            "docs": "/docs",
            "health": "/api/health",
            "auth": "/api/auth",
            "campaigns": "/api/campaigns",
            "influencers": "/api/influencers",
            "copilot": "/api/ai/copilot",
            "contracts": "/api/contracts",
            "invoices": "/api/invoices",
            "agency": "/api/agency/clients",
            "admin": "/api/admin/overview",
        },
    }


@app.get("/api/health")
async def health_check():
    db_status = "connected" if db_manager.is_connected else "disconnected"
    counts = {}
    if db_manager.is_connected and db_manager.db is not None:
        try:
            counts = {
                "users": await db_manager.db["users"].count_documents({}),
                "influencers": await db_manager.db["influencers"].count_documents({}),
                "portfolios": await db_manager.db["portfolios"].count_documents({}),
                "campaigns": await db_manager.db["campaigns"].count_documents({}),
                "messages": await db_manager.db["messages"].count_documents({}),
                "events": await db_manager.db["events"].count_documents({}),
                "contracts": await db_manager.db["contracts"].count_documents({}),
                "invoices": await db_manager.db["invoices"].count_documents({}),
            }
        except Exception as exc:
            db_status = f"error: {exc}"

    return {
        "status": "healthy" if db_manager.is_connected else "degraded",
        "database": db_status,
        "database_name": settings.DATABASE_NAME,
        "database_error": db_manager.last_error,
        "collections": counts,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "version": settings.PROJECT_VERSION,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
