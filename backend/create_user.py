import sys
import os

# Add backend app directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "app")))
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from app.core.supabase import supabase_client
from gotrue.types import AdminUserAttributes
from gotrue.errors import AuthApiError

def main():
    if len(sys.argv) < 3:
        print("Usage: python create_user.py <email> <password>")
        sys.exit(1)
        
    email = sys.argv[1]
    password = sys.argv[2]
    
    print(f"Attempting to create pre-confirmed user {email} using Supabase admin API...")
    
    try:
        # Create user using admin API which bypasses email rate limits and auto-confirms
        res = supabase_client.auth.admin.create_user(
            AdminUserAttributes(
                email=email,
                password=password,
                email_confirm=True
            )
        )
        print("Success! User created successfully.")
        print(f"User ID: {res.user.id}")
        print("You can now log in directly from http://localhost:5173/login using:")
        print(f"Email: {email}")
        print(f"Password: {password}")
    except AuthApiError as e:
        print(f"Auth API Error: {e.message}")
    except Exception as e:
        print(f"An unexpected error occurred: {str(e)}")

if __name__ == "__main__":
    main()
