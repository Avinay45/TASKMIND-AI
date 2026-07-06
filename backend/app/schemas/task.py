from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Literal

TaskStatus = Literal['pending', 'in_progress', 'completed']
TaskPriority = Literal['low', 'medium', 'high']

class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="The title of the task")
    description: Optional[str] = Field(None, description="Optional task details")
    status: TaskStatus = Field('pending', description="Current state of completion")
    priority: TaskPriority = Field('medium', description="Priority rank of importance")
    due_date: Optional[datetime] = Field(None, description="Optional date and time when task is due")

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[datetime] = None

class TaskResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    status: TaskStatus
    priority: TaskPriority
    due_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {
        "from_attributes": True,
        "json_schema_extra": {
            "example": {
                "id": "764958f2-8495-46fd-b6be-247514fa1a3a",
                "user_id": "8432a5fa-1234-4567-8910-abcdef012345",
                "title": "Complete Sprint 2 Tasks",
                "description": "Establish PostgreSQL migrations and API routes",
                "status": "in_progress",
                "priority": "high",
                "due_date": "2026-06-30T17:00:00Z",
                "created_at": "2026-06-23T14:40:00Z",
                "updated_at": "2026-06-23T14:45:00Z"
            }
        }
    }
