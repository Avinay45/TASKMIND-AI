from fastapi import APIRouter, Depends, HTTPException, status
from app.api.auth import get_current_user
from app.schemas.priority import PriorityResponse
from app.services.priority import PriorityService

router = APIRouter()

@router.get("/{task_id}/priority", response_model=PriorityResponse)
def get_task_priority_recommendation(task_id: str, current_user = Depends(get_current_user)):
    """
    Retrieve the saved AI priority recommendation for a given task.
    Returns 404 if no recommendation has been generated yet.
    """
    recommendation = PriorityService.get_priority_recommendation(task_id, current_user.id)
    if not recommendation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No priority recommendation found for this task."
        )
    return recommendation

@router.post("/{task_id}/priority", response_model=PriorityResponse, status_code=status.HTTP_201_CREATED)
async def generate_task_priority_recommendation(task_id: str, current_user = Depends(get_current_user)):
    """
    Generate a new priority recommendation using Qwen AI on OpenRouter and save it.
    """
    return await PriorityService.generate_priority_recommendation(task_id, current_user.id)
