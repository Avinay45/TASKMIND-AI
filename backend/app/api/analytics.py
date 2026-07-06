from fastapi import APIRouter, Depends
from app.api.auth import get_current_user
from app.schemas.analytics import DashboardResponse
from app.services.analytics import AnalyticsService

router = APIRouter()

@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard_summary(current_user = Depends(get_current_user)):
    """
    Exposes aggregated statistics and structured insights for the dashboard page.
    Requires authentication token.
    """
    return AnalyticsService.get_dashboard_data(current_user.id)
