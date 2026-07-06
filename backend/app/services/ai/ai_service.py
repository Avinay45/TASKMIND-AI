import logging
from app.services.ai.provider import OpenRouterClient
from app.services.ai.prompts import get_prompt

logger = logging.getLogger("ai_service")

class AIService:
    _client = OpenRouterClient()

    @classmethod
    def is_mock_mode(cls) -> bool:
        """
        Returns true if the provider client is running in mock fallback mode.
        """
        return not cls._client.is_configured()

    @classmethod
    async def test_connectivity(cls) -> bool:
        """
        Tests connectivity to OpenRouter by sending a low-token prompt.
        Returns True on success, or raises an exception on failure.
        """
        test_prompt = get_prompt("connectivity_test")
        messages = [
            {"role": "user", "content": test_prompt}
        ]
        
        try:
            response = await cls._client.send_completion(
                messages=messages,
                temperature=0.0,
                max_tokens=10
            )
            
            # Verify response is valid
            if response and len(response.strip()) > 0:
                logger.info(f"AI Connectivity check passed: {response.strip()}")
                return True
            else:
                logger.error("AI check failed: Received empty response.")
                return False
                
        except Exception as e:
            logger.error(f"AI Connectivity check failed: {e}")
            raise e

    @classmethod
    def get_config_info(cls) -> dict:
        """
        Returns details of active configurations.
        """
        return {
            "provider": "openrouter",
            "model": cls._client.model,
            "configured": cls._client.is_configured()
        }
