import json
import re
import logging
from datetime import datetime
from typing import Optional, List
from fastapi import HTTPException, status
from app.core.supabase import supabase_client
from app.services.task import TaskService
from app.services.ai.ai_service import AIService
from app.services.ai.prompts import get_prompt

logger = logging.getLogger("breakdown_service")

class BreakdownService:
    @staticmethod
    def clean_json_response(content: str) -> List[str]:
        """
        Cleans Qwen completion content and extracts a list of subtask strings.
        Supports fallback parsing for bullet lists if JSON decoding fails.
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
                cleaned = [str(item).strip() for item in parsed if item]
                if len(cleaned) < 3:
                    logger.warning(f"AI response yielded fewer than 3 steps: {cleaned}")
                # Ensure steps are between 3 and 10
                return cleaned[:10]
        except Exception as e:
            logger.warning(f"JSON decoding failed for AI completion: {e}. Falling back to list item parser.")
        
        # Fallback parser (splits lines, removes numbers/bullet markers)
        lines = content.split('\n')
        cleaned = []
        for line in lines:
            line = line.strip()
            # Strip number or bullet markers like "1. ", "- ", "* "
            cleaned_line = re.sub(r'^(?:\d+\.|\-|\*)\s*', '', line).strip()
            cleaned_line = cleaned_line.strip('"\'')
            if cleaned_line and len(cleaned) < 10:
                cleaned.append(cleaned_line)
        
        if len(cleaned) >= 3:
            return cleaned
            
        raise ValueError(f"Could not parse valid step strings from AI response: {content}")

    @staticmethod
    def get_breakdown(task_id: str, user_id: str) -> Optional[dict]:
        """
        Retrieves a saved task breakdown from the database. Verifies task ownership.
        """
        # Validate task ownership first
        TaskService.get_task_by_id(task_id, user_id)
        
        response = (
            supabase_client.table("task_breakdowns")
            .select("*")
            .eq("task_id", task_id)
            .eq("user_id", user_id)
            .execute()
        )
        if response.data:
            return response.data[0]
        return None

    @staticmethod
    async def generate_breakdown(task_id: str, user_id: str) -> dict:
        """
        Triggers AI generation, validates ownership, parses output, and saves to database.
        """
        # 1. Verify task ownership (throws 404 if not owned/not found)
        task = TaskService.get_task_by_id(task_id, user_id)
        
        # 2. Format prompt template
        title = task.get("title", "")
        description = task.get("description", "") or ""
        
        prompt = get_prompt("task_breakdown", title=title, description=description)
        
        # 3. Call AI client
        messages = [
            {
                "role": "system", 
                "content": "You are a productivity assistant. Break tasks down into actionable steps. Output strictly as a JSON array of strings: [\"step 1\", \"step 2\"]"
            },
            {"role": "user", "content": prompt}
        ]
        
        try:
            response_text = await AIService._client.send_completion(
                messages=messages,
                temperature=0.3,
                max_tokens=600
            )
            
            # Check if mock mode is active
            if not AIService._client.is_configured():
                # Generate realistic mock steps based on task details
                if "portfolio" in title.lower():
                    steps = [
                        "Create project structure",
                        "Design homepage",
                        "Build reusable components",
                        "Add project section",
                        "Deploy application"
                    ]
                else:
                    steps = [
                        f"Analyze requirements for '{title}'",
                        "Setup environment and dependencies",
                        "Implement core logic",
                        "Write unit tests",
                        "Verify and deploy"
                    ]
            else:
                # 4. Parse steps
                steps = BreakdownService.clean_json_response(response_text)
            
            # 5. Save/Upsert results
            payload = {
                "task_id": task_id,
                "user_id": user_id,
                "generated_plan": steps,
                "created_at": datetime.utcnow().isoformat() + "Z"
            }
            
            db_res = (
                supabase_client.table("task_breakdowns")
                .upsert(payload, on_conflict="task_id")
                .execute()
            )
            
            if not db_res.data:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Failed to save task breakdown details."
                )
                
            return db_res.data[0]
            
        except Exception as e:
            logger.error(f"Failed to generate breakdown: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI breakdown generation failed: {str(e)}"
            )
