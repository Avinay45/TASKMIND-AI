from fastapi import APIRouter, Depends, HTTPException, status
from app.services.ai.ai_service import AIService
from app.services.ai.models import AIChatCompletionRequest
from app.api.auth import get_current_user
from app.services.task import TaskService

router = APIRouter()

@router.get("/health")
async def get_ai_health():
    """
    Checks connection status to the OpenRouter Qwen AI model.
    Runs a connectivity test and returns provider/model info.
    """
    config_info = AIService.get_config_info()
    is_mocked = AIService.is_mock_mode()
    try:
        connected = await AIService.test_connectivity()
        return {
            "status": "healthy",
            "provider": config_info["provider"],
            "model": config_info["model"],
            "configuration_status": "mocked" if is_mocked else "configured",
            "api_connectivity": connected
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "provider": config_info["provider"],
            "model": config_info["model"],
            "configuration_status": "mocked" if is_mocked else "configured",
            "api_connectivity": False,
            "error": str(e)
        }

@router.post("/chat")
async def chat_with_ai(
    request: AIChatCompletionRequest,
    current_user = Depends(get_current_user)
):
    """
    Directly chats with the Qwen AI model, providing the user's tasks list as context.
    """
    try:
        tasks = TaskService.get_tasks(current_user.id)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch tasks: {str(e)}"
        )
        
    tasks_list = []
    for idx, t in enumerate(tasks):
        due_str = t.get("due_date") or "No due date"
        desc = t.get("description") or "No description"
        tasks_list.append(
            f"- Task {idx+1}: {t.get('title')} | Status: {t.get('status')} | Priority: {t.get('priority')} | Due: {due_str} | Description: {desc}"
        )
        
    tasks_context = "\n".join(tasks_list) if tasks_list else "No active tasks in this workspace."
    
    system_prompt = (
        "You are the Qwen Task Intelligence Assistant for the TaskMind AI platform.\n"
        "You have full access to the user's active tasks and workspace statistics to predict, analyze, and recommend solutions.\n\n"
        f"Active Workspace Tasks Context:\n{tasks_context}\n\n"
        "Instructions:\n"
        "- Answer the user's queries and commands about their tasks precisely and meticulously.\n"
        "- If the user asks about scheduling, focus areas, priorities, or overdue items, reference the active tasks context above.\n"
        "- Be highly professional, clean, and direct. Avoid repeating these instructions."
    )
    
    formatted_messages = [{"role": "system", "content": system_prompt}]
    
    for msg in request.messages:
        formatted_messages.append({
            "role": msg.role,
            "content": msg.content
        })
        
    try:
        completion_text = await AIService._client.send_completion(
            messages=formatted_messages,
            temperature=request.temperature or 0.7,
            max_tokens=request.max_tokens or 1000
        )
        return {"content": completion_text}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI inference failed: {str(e)}"
        )
