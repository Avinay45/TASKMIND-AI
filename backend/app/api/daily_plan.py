from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.api.auth import get_current_user
from app.schemas.daily_plan import DailyPlanResponse
from app.services.daily_plan import DailyPlannerService
from datetime import date
from typing import Optional

router = APIRouter()

@router.get("/daily-plan", response_model=DailyPlanResponse)
def get_daily_plan(
    plan_date: Optional[date] = Query(None, description="Plan date (YYYY-MM-DD), defaults to today"),
    current_user = Depends(get_current_user)
):
    """
    Retrieve the saved daily plan for the user and specified date.
    """
    target_date = plan_date or date.today()
    plan = DailyPlannerService.get_daily_plan(current_user.id, target_date)
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No daily plan found for {target_date.isoformat()}."
        )
    return plan

@router.post("/daily-plan", response_model=DailyPlanResponse, status_code=status.HTTP_201_CREATED)
async def generate_daily_plan(
    plan_date: Optional[date] = Query(None, description="Plan date (YYYY-MM-DD), defaults to today"),
    current_user = Depends(get_current_user)
):
    """
    Generate a new daily plan for the user and specified date using Qwen AI on OpenRouter.
    """
    target_date = plan_date or date.today()
    return await DailyPlannerService.generate_daily_plan(current_user.id, target_date)
