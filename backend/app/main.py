from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.api.auth import get_current_user
from app.api.tasks import router as tasks_router
from app.api.analytics import router as analytics_router
from app.api.ai import router as ai_router
from app.api.breakdown import router as breakdown_router
from app.api.priority import router as priority_router
from app.api.daily_plan import router as daily_plan_router
from app.core.config import settings

app = FastAPI(
    title="TaskMind AI API",
    description="Backend service engine for TaskMind AI platform",
    version="0.1.0"
)

# Parse and configure CORS origins from settings
origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(tasks_router, prefix="/api/tasks", tags=["tasks"])
app.include_router(analytics_router, prefix="/api/analytics", tags=["analytics"])
app.include_router(ai_router, prefix="/api/ai", tags=["ai"])
app.include_router(breakdown_router, prefix="/api/ai/tasks", tags=["ai"])
app.include_router(priority_router, prefix="/api/ai/tasks", tags=["ai"])
app.include_router(daily_plan_router, prefix="/api/ai", tags=["ai"])

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "TaskMind AI Engine",
        "sprint": 6
    }


@app.get("/api/auth/me")
def get_me(current_user = Depends(get_current_user)):
    """
    Protected route to retrieve current logged-in user credentials.
    Requires Authorization: Bearer <JWT> header.
    """
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "last_sign_in_at": current_user.last_sign_in_at,
        "app_metadata": current_user.app_metadata,
        "user_metadata": current_user.user_metadata
    }




