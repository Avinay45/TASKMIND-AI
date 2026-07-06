from fastapi import APIRouter, Depends, HTTPException, status
from app.api.auth import get_current_user
from app.schemas.breakdown import BreakdownResponse
from app.services.breakdown import BreakdownService

router = APIRouter()

@router.get("/{task_id}/breakdown", response_model=BreakdownResponse)
def get_task_breakdown(task_id: str, current_user = Depends(get_current_user)):
    """
    Retrieve the saved AI breakdown for a given task.
    Returns 404 if no breakdown has been generated yet.
    """
    breakdown = BreakdownService.get_breakdown(task_id, current_user.id)
    if not breakdown:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No breakdown found for this task."
        )
    return breakdown

@router.post("/{task_id}/breakdown", response_model=BreakdownResponse, status_code=status.HTTP_201_CREATED)
async def generate_task_breakdown(task_id: str, current_user = Depends(get_current_user)):
    """
    Generate a new subtask breakdown plan using Qwen AI on OpenRouter and save it.
    """
    return await BreakdownService.generate_breakdown(task_id, current_user.id)
