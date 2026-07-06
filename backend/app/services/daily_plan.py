import json
import re
import logging
from datetime import datetime, date
from typing import Optional, List
from fastapi import HTTPException, status
from app.core.supabase import supabase_client
from app.services.task import TaskService
from app.services.analytics import AnalyticsService
from app.services.ai.ai_service import AIService
from app.services.ai.prompts import get_prompt

logger = logging.getLogger("daily_planner_service")

class DailyPlannerService:
    @staticmethod
    def clean_json_plan(content: str) -> list:
        """
        Extracts structured daily plan list from AI completion.
        Supports fallback parsing if JSON loading fails.
        """
        # Match anything between [ and ]
        match = re.search(r'\[.*\]', content, re.DOTALL)
        if match:
            json_str = match.group(0)
        else:
            json_str = content.strip()
        
        try:
            parsed = json.loads(json_str)
            if isinstance(parsed, list):
                cleaned = []
                for item in parsed:
                    if isinstance(item, dict):
                        time_block = str(item.get("time_block", "")).strip()
                        task_val = str(item.get("task", "")).strip()
                        reason_val = str(item.get("reason", "")).strip()
                        if time_block and task_val:
                            cleaned.append({
                                "time_block": time_block,
                                "task": task_val,
                                "reason": reason_val
                            })
                if cleaned:
                    return cleaned
        except Exception as e:
            logger.warning(f"JSON parsing failed for daily plan: {e}. Falling back to regex.")
        
        # Fallback regex/line parser if JSON parsing failed completely
        lines = content.split('\n')
        cleaned = []
        for line in lines:
            line = line.strip()
            # Match time blocks like "09:00 - 10:00" or similar
            time_match = re.search(r'^(\d{2}:\d{2}\s*(?:-\s*\d{2}:\d{2})?)\s*[:-]?\s*(.*?)(?:\s*[:-]\s*(.*))?$', line)
            if time_match:
                time_block = time_match.group(1).strip()
                task_val = time_match.group(2).strip()
                reason_val = time_match.group(3).strip() if time_match.group(3) else "Scheduled task."
                if time_block and task_val:
                    cleaned.append({
                        "time_block": time_block,
                        "task": task_val,
                        "reason": reason_val
                    })
        
        if cleaned:
            return cleaned
            
        # Fallback default if parsing fails completely
        return [
            {"time_block": "09:00 - 10:00", "task": "Review urgent tasks", "reason": "Check critical items and prioritize daily focus."},
            {"time_block": "10:00 - 12:00", "task": "Complete API testing", "reason": "Due to imminent deadline and high priority."},
            {"time_block": "13:00 - 14:00", "task": "Documentation updates", "reason": "Keep records clear after backend service edits."},
            {"time_block": "15:00 - 16:30", "task": "Frontend polish", "reason": "Clean up page components and style layouts."},
            {"time_block": "17:00 - 18:00", "task": "DSA practice", "reason": "Prep for engineering interviews and reviews."}
        ]

    @staticmethod
    def get_daily_plan(user_id: str, plan_date: date) -> Optional[dict]:
        """
        Retrieves a saved daily plan for the specified user and date.
        """
        response = (
            supabase_client.table("daily_plans")
            .select("*")
            .eq("user_id", user_id)
            .eq("plan_date", plan_date.isoformat())
            .execute()
        )
        if response.data:
            return response.data[0]
        return None

    @staticmethod
    async def generate_daily_plan(user_id: str, plan_date: date) -> dict:
        """
        Generates and saves a daily plan for the user based on task data, priorities, breakdowns, and metrics.
        """
        # 1. Fetch user tasks
        tasks = TaskService.get_tasks(user_id)
        
        # 2. Fetch user priorities
        priorities_response = supabase_client.table("task_priorities").select("*").eq("user_id", user_id).execute()
        priorities = {p["task_id"]: (p["priority_level"], p["priority_reason"]) for p in priorities_response.data}
        
        # 3. Fetch user breakdowns
        breakdowns_response = supabase_client.table("task_breakdowns").select("*").eq("user_id", user_id).execute()
        breakdowns = {b["task_id"]: b["generated_plan"] for b in breakdowns_response.data}
        
        # 4. Fetch dashboard analytics
        analytics = AnalyticsService.get_dashboard_data(user_id)
        metrics = analytics.metrics
        
        # 5. Build tasks context string
        context_lines = []
        for t in tasks:
            t_id = t["id"]
            t_title = t["title"]
            t_desc = t.get("description") or "No description"
            t_status = t["status"]
            t_priority = t["priority"]
            t_due = t.get("due_date") or "No deadline"
            
            ai_p = priorities.get(t_id)
            ai_p_str = f" (AI Recommended: {ai_p[0]} - Reason: {ai_p[1]})" if ai_p else ""
            
            bd = breakdowns.get(t_id)
            bd_str = f"\n  Steps: {', '.join(bd)}" if bd else ""
            
            context_lines.append(
                f"- Task: {t_title}\n"
                f"  Description: {t_desc}\n"
                f"  Status: {t_status}\n"
                f"  Priority: {t_priority}{ai_p_str}\n"
                f"  Due Date: {t_due}{bd_str}"
            )
        tasks_context = "\n\n".join(context_lines) if context_lines else "No current tasks."

        # 6. Format prompt using template
        prompt = get_prompt(
            "daily_plan",
            total_tasks=metrics.total_tasks,
            pending_tasks=metrics.pending_tasks,
            in_progress_tasks=metrics.in_progress_tasks,
            completed_tasks=metrics.completed_tasks,
            high_priority_tasks=metrics.high_priority_tasks,
            completion_rate=metrics.completion_rate,
            tasks_context=tasks_context
        )

        messages = [
            {
                "role": "system",
                "content": "You are a productivity expert. Output strictly a JSON array of objects representing a daily plan: [{\"time_block\": \"09:00 - 10:00\", \"task\": \"Task Title\", \"reason\": \"Explanation\"}]"
            },
            {"role": "user", "content": prompt}
        ]

        try:
            # 7. Generate using OpenRouter client
            response_text = await AIService._client.send_completion(
                messages=messages,
                temperature=0.3,
                max_tokens=1000
            )

            # Check if mock mode is active
            if not AIService._client.is_configured():
                parsed_res = [
                    {"time_block": "09:00 - 10:00", "task": "Review urgent tasks", "reason": "Check critical items and prioritize daily focus."},
                    {"time_block": "10:00 - 12:00", "task": "Complete API testing", "reason": "Due to imminent deadline and high priority."},
                    {"time_block": "13:00 - 14:00", "task": "Documentation updates", "reason": "Keep records clear after backend service edits."},
                    {"time_block": "15:00 - 16:30", "task": "Frontend polish", "reason": "Clean up page components and style layouts."},
                    {"time_block": "17:00 - 18:00", "task": "DSA practice", "reason": "Prep for engineering interviews and reviews."}
                ]
            else:
                # Clean and parse plan
                parsed_res = DailyPlannerService.clean_json_plan(response_text)

            # 8. Save or upsert the plan
            payload = {
                "user_id": user_id,
                "plan_date": plan_date.isoformat(),
                "generated_plan": parsed_res,
                "created_at": datetime.utcnow().isoformat() + "Z"
            }

            db_res = (
                supabase_client.table("daily_plans")
                .upsert(payload, on_conflict="user_id,plan_date")
                .execute()
            )

            if not db_res.data:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Failed to save daily plan to database."
                )

            return db_res.data[0]

        except Exception as e:
            logger.error(f"Failed to generate daily plan: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI Daily Plan generation failed: {str(e)}"
            )
