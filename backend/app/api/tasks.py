from fastapi import APIRouter, Depends, status
from typing import List
from app.api.auth import get_current_user
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from app.services.task import TaskService

router = APIRouter()

@router.get("", response_model=List[TaskResponse])
def get_all_tasks(current_user = Depends(get_current_user)):
    """
    Retrieve all tasks for the authenticated user.
    """
    return TaskService.get_tasks(current_user.id)

@router.get("/{id}", response_model=TaskResponse)
def get_task(id: str, current_user = Depends(get_current_user)):
    """
    Retrieve details of a specific task.
    """
    return TaskService.get_task_by_id(id, current_user.id)

@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(task_data: TaskCreate, current_user = Depends(get_current_user)):
    """
    Create a new task.
    """
    return TaskService.create_task(task_data, current_user.id)

@router.put("/{id}", response_model=TaskResponse)
def update_task(id: str, task_data: TaskUpdate, current_user = Depends(get_current_user)):
    """
    Modify an existing task.
    """
    return TaskService.update_task(id, task_data, current_user.id)

@router.delete("/{id}", response_model=TaskResponse)
def delete_task(id: str, current_user = Depends(get_current_user)):
    """
    Delete a task.
    """
    return TaskService.delete_task(id, current_user.id)
