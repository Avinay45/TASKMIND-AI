from pydantic import BaseModel, Field
from typing import List
from app.schemas.task import TaskResponse

class DashboardMetrics(BaseModel):
    total_tasks: int = Field(0, description="Total count of all tasks")
    pending_tasks: int = Field(0, description="Count of tasks in pending state")
    in_progress_tasks: int = Field(0, description="Count of tasks in progress")
    completed_tasks: int = Field(0, description="Count of completed tasks")
    high_priority_tasks: int = Field(0, description="Count of high-priority tasks")
    completion_rate: float = Field(0.0, description="Percentage of completed tasks relative to total tasks")

class DashboardInsights(BaseModel):
    due_today: List[TaskResponse] = Field([], description="Tasks with a deadline today")
    due_this_week: List[TaskResponse] = Field([], description="Tasks with a deadline in the next 7 days")
    overdue: List[TaskResponse] = Field([], description="Uncompleted tasks whose deadlines have passed")
    recent_tasks: List[TaskResponse] = Field([], description="The 5 most recently created tasks")

class DashboardResponse(BaseModel):
    metrics: DashboardMetrics
    insights: DashboardInsights
