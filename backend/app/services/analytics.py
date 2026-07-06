from datetime import datetime, timezone, timedelta
from typing import Optional
from app.services.task import TaskService
from app.schemas.analytics import DashboardMetrics, DashboardInsights, DashboardResponse

class AnalyticsService:
    @staticmethod
    def parse_iso(dt_str: Optional[str]) -> Optional[datetime]:
        """
        Safely parses ISO timezone-aware string representation into UTC datetime object.
        """
        if not dt_str:
            return None
        try:
            # Handle trailing Z
            normalized = dt_str.replace('Z', '+00:00')
            return datetime.fromisoformat(normalized)
        except Exception:
            return None

    @staticmethod
    def get_dashboard_data(user_id: str) -> DashboardResponse:
        """
        Aggregates metrics and segments insights from task entries in a single pass.
        """
        tasks = TaskService.get_tasks(user_id)
        total = len(tasks)

        # 1. Compute Metrics
        pending = sum(1 for t in tasks if t.get('status') == 'pending')
        in_progress = sum(1 for t in tasks if t.get('status') == 'in_progress')
        completed = sum(1 for t in tasks if t.get('status') == 'completed')
        high_priority = sum(1 for t in tasks if t.get('priority') == 'high')
        completion_rate = round((completed / total * 100), 1) if total > 0 else 0.0

        metrics = DashboardMetrics(
            total_tasks=total,
            pending_tasks=pending,
            in_progress_tasks=in_progress,
            completed_tasks=completed,
            high_priority_tasks=high_priority,
            completion_rate=completion_rate
        )

        # 2. Segregate Insights
        now = datetime.now(timezone.utc)
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        today_end = today_start + timedelta(days=1)
        week_end = today_start + timedelta(days=7)

        due_today = []
        due_this_week = []
        overdue = []

        for t in tasks:
            due_dt = AnalyticsService.parse_iso(t.get("due_date"))
            status = t.get("status")

            if due_dt and status != "completed":
                if due_dt < now:
                    overdue.append(t)
                
                # Check if due calendar day is today
                if today_start <= due_dt < today_end:
                    due_today.append(t)
                
                # Check if due in the upcoming 7 days
                if today_start <= due_dt < week_end:
                    due_this_week.append(t)

        # Get the 5 most recently created/updated tasks
        recent_tasks = sorted(
            tasks,
            key=lambda x: x.get('created_at', ''),
            reverse=True
        )[:5]

        insights = DashboardInsights(
            due_today=due_today,
            due_this_week=due_this_week,
            overdue=overdue,
            recent_tasks=recent_tasks
        )

        return DashboardResponse(
            metrics=metrics,
            insights=insights
        )
