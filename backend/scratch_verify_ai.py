import sys
import os

# Add backend app directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "app")))
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from app.core.config import settings
from app.services.ai.ai_service import AIService
from app.core.supabase import supabase_client, MockSupabaseClient

def test_config():
    print("--- ENVIRONMENT VARIABLES CHECK ---")
    print(f"SUPABASE_URL: {settings.SUPABASE_URL}")
    print(f"SUPABASE_SERVICE_ROLE_KEY: {'[PRESENT]' if settings.SUPABASE_SERVICE_ROLE_KEY else '[MISSING]'}")
    print(f"SUPABASE_ANON_KEY: {'[PRESENT]' if settings.SUPABASE_ANON_KEY else '[MISSING]'}")
    print(f"OPENROUTER_API_KEY: {'[PRESENT]' if settings.OPENROUTER_API_KEY else '[MISSING]'}")
    print(f"OPENROUTER_API_URL: {settings.OPENROUTER_API_URL}")
    print(f"OPENROUTER_MODEL: {settings.OPENROUTER_MODEL}")
    print(f"CORS_ORIGINS: {settings.CORS_ORIGINS}")
    
    print("\n--- CLIENT AND MOCK DATABASE CHECK ---")
    is_mock = isinstance(supabase_client, MockSupabaseClient)
    print(f"Is Supabase client mocked? {is_mock}")
    
    print("\n--- AI SERVICE CHECK ---")
    config_info = AIService.get_config_info()
    print(f"AI Service Config Info: {config_info}")
    print(f"Is AI service in mock mode? {AIService.is_mock_mode()}")

if __name__ == "__main__":
    test_config()
