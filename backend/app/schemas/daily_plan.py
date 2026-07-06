from pydantic import BaseModel, Field
from datetime import datetime, date
from typing import List

class DailyPlanItem(BaseModel):
    time_block: str = Field(..., description="Time allocation, e.g., 09:00 - 10:00")
    task: str = Field(..., description="The task description or title")
    reason: str = Field(..., description="Reason for scheduling at this time")

class DailyPlanResponse(BaseModel):
    id: str
    user_id: str
    plan_date: date
    generated_plan: List[DailyPlanItem]
    created_at: datetime

    model_config = {
        "from_attributes": True
    }
