import httpx
import asyncio
import logging
from typing import List, Dict, Any
from app.core.config import settings
from app.services.ai.exceptions import AITimeoutError, AIProviderError, AIRateLimitError

logger = logging.getLogger("ai_provider")
logging.basicConfig(level=logging.INFO)

class OpenRouterClient:
    def __init__(self):
        self.api_key = settings.OPENROUTER_API_KEY
        self.base_url = settings.OPENROUTER_API_URL
        self.model = settings.OPENROUTER_MODEL

    def is_configured(self) -> bool:
        """
        Check if valid keys are defined. Returns false if missing or placeholder.
        """
        if not self.api_key:
            return False
        if self.api_key == "your-openrouter-api-key" or self.api_key.strip() == "":
            return False
        return True

    async def send_completion(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 1000
    ) -> str:
        """
        Fires a POST request to OpenRouter. Includes a 3-attempt exponential backoff.
        """
        if not self.is_configured():
            logger.warning("OpenRouter API key is missing or set to placeholder. Operating in MOCK mode.")
            # Simple mocked responses based on user prompt to mimic actual outputs
            user_message = messages[-1]["content"] if messages else ""
            if "health check" in user_message.lower() or "healthchecker" in user_message.lower() or "ok" in user_message.lower():
                return "OK"
            return f"Mocked Qwen AI completion response for: '{user_message}'"

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com/taskmind-ai",
            "X-Title": "TaskMind AI Platform"
        }

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens
        }

        max_retries = 3
        backoff = 1.0

        for attempt in range(max_retries):
            try:
                logger.info(f"Posting completion request to OpenRouter (attempt {attempt + 1}/{max_retries}) using model: {self.model}")
                async with httpx.AsyncClient(timeout=30.0) as client:
                    response = await client.post(
                        f"{self.base_url}/chat/completions",
                        json=payload,
                        headers=headers
                    )
                    
                    if response.status_code == 429:
                        raise AIRateLimitError("OpenRouter rate limit exceeded.")
                    
                    if response.status_code != 200:
                        raise AIProviderError(f"OpenRouter error {response.status_code}: {response.text}")
                    
                    data = response.json()
                    logger.info("Successfully received response from OpenRouter.")
                    return data["choices"][0]["message"]["content"]

            except httpx.TimeoutException as e:
                logger.warning(f"Timeout on attempt {attempt + 1}: {e}")
                if attempt == max_retries - 1:
                    raise AITimeoutError(f"OpenRouter request timed out after {max_retries} attempts.")
            except (AIRateLimitError, AIProviderError) as e:
                logger.warning(f"Provider error on attempt {attempt + 1}: {e}")
                if attempt == max_retries - 1:
                    raise e
            except Exception as e:
                logger.warning(f"Unexpected request error on attempt {attempt + 1}: {e}")
                if attempt == max_retries - 1:
                    raise AIProviderError(f"Failed to communicate with OpenRouter: {e}")
            
            # Backoff before retrying
            await asyncio.sleep(backoff)
            backoff *= 2

        raise AIProviderError("Failed to complete request after retries.")
