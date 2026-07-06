from typing import Dict, Any

# Dict storing prompts by name and version
PROMPTS: Dict[str, Dict[str, str]] = {
    "connectivity_test": {
        "v1": "You are a health checker. Respond with exactly the word: OK",
    },
    "task_breakdown": {
        "v1": (
            "Break down the task titled '{title}' with description '{description}' into logical, actionable subtasks. "
            "Return the subtasks strictly as a JSON array of strings: [\"Subtask 1\", \"Subtask 2\", ...]."
        )
    },
    "priority_recommendation": {
        "v1": (
            "Given a task with title '{title}' and description '{description}', recommend a priority level ('low', 'medium', 'high') "
            "and provide a short, clear reason. Return strictly in JSON format: {\"priority\": \"...\", \"reason\": \"...\"}."
        ),
        "v2": (
            "Task Title: {title}\n"
            "Task Description: {description}\n"
            "Current Status: {status}\n"
            "Current Priority: {current_priority}\n"
            "Due Date: {due_date}\n\n"
            "Given the above details, recommend a priority level ('low', 'medium', 'high') and provide a short, clear reason explaining why. "
            "Consider how close the due date is, the current status, and complexity.\n"
            "Return strictly in JSON format: {{\"priority\": \"low|medium|high\", \"reason\": \"your short explanation here\"}}"
        )
    },
    "daily_plan": {
        "v1": (
            "You are a productivity expert. Generate a realistic and actionable daily execution plan based on the user's tasks, priorities, breakdowns, and dashboard analytics.\n\n"
            "Dashboard Analytics:\n"
            "- Total Tasks: {total_tasks}\n"
            "- Pending Tasks: {pending_tasks}\n"
            "- In Progress Tasks: {in_progress_tasks}\n"
            "- Completed Tasks: {completed_tasks}\n"
            "- High Priority Tasks: {high_priority_tasks}\n"
            "- Completion Rate: {completion_rate:.1f}%\n\n"
            "Tasks Context (including existing AI priorities and breakdowns):\n"
            "{tasks_context}\n\n"
            "Requirements:\n"
            "1. Allocate time blocks throughout the day (e.g., 09:00 - 10:00) for specific tasks.\n"
            "2. Prioritize urgent tasks (e.g. tasks due today, overdue tasks, or high priority tasks).\n"
            "3. Be realistic. Avoid impossible schedules. Fit in breaks if necessary.\n"
            "4. For each time block, specify the Time Block, the Task, and the Reason why it is scheduled.\n"
            "5. Output must be strictly a JSON array of objects: "
            "[{{\"time_block\": \"09:00 - 10:00\", \"task\": \"Task Title\", \"reason\": \"Explanation\"}}, ...]"
        )
    }
}

def get_prompt(prompt_name: str, version: str = "v1", **kwargs: Any) -> str:
    """
    Retrieves and renders a prompt template with provided variables.
    Supports future version swapping.
    """
    templates = PROMPTS.get(prompt_name)
    if not templates:
        raise ValueError(f"Prompt template '{prompt_name}' is not registered.")
    
    template = templates.get(version)
    if not template:
        raise ValueError(f"Prompt template '{prompt_name}' does not have version '{version}'.")
    
    try:
        return template.format(**kwargs)
    except KeyError as e:
        raise ValueError(f"Missing required formatting key {e} for prompt '{prompt_name}' (v:{version}).")
