from pydantic import BaseModel, Field
from datetime import datetime
from typing import List

class BreakdownResponse(BaseModel):
    id: str
    task_id: str
    user_id: str
    generated_plan: List[str] = Field(..., description="Array of subtask step strings")
    created_at: datetime

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
