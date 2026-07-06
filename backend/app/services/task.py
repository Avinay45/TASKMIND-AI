from datetime import datetime
from typing import List, Optional
from fastapi import HTTPException, status
from app.core.supabase import supabase_client
from app.schemas.task import TaskCreate, TaskUpdate

class TaskService:
    @staticmethod
    def get_tasks(user_id: str) -> List[dict]:
        """
        Retrieves all tasks belonging to the specified user.
        """
        response = (
            supabase_client.table("tasks")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        return response.data

    @staticmethod
    def get_task_by_id(task_id: str, user_id: str) -> dict:
        """
        Retrieves a single task by ID. Verifies ownership.
        """
        response = (
            supabase_client.table("tasks")
            .select("*")
            .eq("id", task_id)
            .eq("user_id", user_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found or access denied"
            )
        return response.data[0]

    @staticmethod
    def create_task(task_data: TaskCreate, user_id: str) -> dict:
        """
        Creates a new task.
        """
        payload = task_data.model_dump()
        payload["user_id"] = user_id
        if payload.get("due_date"):
            payload["due_date"] = payload["due_date"].isoformat()
        
        response = supabase_client.table("tasks").insert(payload).execute()
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create task"
            )
        return response.data[0]

    @staticmethod
    def update_task(task_id: str, task_data: TaskUpdate, user_id: str) -> dict:
        """
        Updates an existing task if it belongs to the user.
        """
        # First verify ownership
        TaskService.get_task_by_id(task_id, user_id)

        payload = task_data.model_dump(exclude_unset=True)
        if payload.get("due_date"):
            payload["due_date"] = payload["due_date"].isoformat()
        payload["updated_at"] = datetime.utcnow().isoformat() + "Z"

        response = (
            supabase_client.table("tasks")
            .update(payload)
            .eq("id", task_id)
            .eq("user_id", user_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update task"
            )
        return response.data[0]

    @staticmethod
    def delete_task(task_id: str, user_id: str) -> dict:
        """
        Deletes a task if it belongs to the user.
        """
        # First verify ownership
        task = TaskService.get_task_by_id(task_id, user_id)

        response = (
            supabase_client.table("tasks")
            .delete()
            .eq("id", task_id)
            .eq("user_id", user_id)
            .execute()
        )
        return task
