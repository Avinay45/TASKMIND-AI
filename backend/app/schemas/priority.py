from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal

class PriorityResponse(BaseModel):
    id: str
    task_id: str
    user_id: str
    priority_level: Literal['low', 'medium', 'high'] = Field(..., description="Recommended priority level")
    priority_reason: str = Field(..., description="Explanation of why this priority is recommended")
    created_at: datetime

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
