import uuid
import logging
from datetime import datetime
from typing import Any, List
from supabase import create_client, Client
from app.core.config import settings

logger = logging.getLogger("supabase_client")

class MockExecuteResult:
    def __init__(self, data):
        self.data = data

class MockSupabaseAuth:
    def get_user(self, token: str):
        class MockUserResponse:
            def __init__(self):
                class MockUser:
                    def __init__(self):
                        self.id = "8432a5fa-1234-4567-8910-abcdef012345"
                        self.email = "developer@taskmind.ai"
                        self.role = "authenticated"
                        self.last_sign_in_at = datetime.utcnow().isoformat() + "Z"
                        self.app_metadata = {}
                        self.user_metadata = {}
                self.user = MockUser()
        return MockUserResponse()

class MockTableBuilder:
    def __init__(self, name: str, db: dict):
        self.name = name
        self.db = db
        self.filters = {}
        self.order_by = None
        self.order_desc = False

    def select(self, query: str = "*"):
        return self

    def eq(self, field: str, value: str):
        self.filters[field] = value
        return self

    def order(self, field: str, desc: bool = False):
        self.order_by = field
        self.order_desc = desc
        return self

    def insert(self, payload: dict):
        self.insert_payload = payload
        return self

    def update(self, payload: dict):
        self.update_payload = payload
        return self

    def upsert(self, payload: dict, on_conflict: str = None):
        self.upsert_payload = payload
        return self

    def delete(self):
        self.is_delete = True
        return self

    def execute(self):
        rows = self.db.get(self.name, [])

        # Handle insert
        if hasattr(self, 'insert_payload'):
            new_row = {
                "id": self.insert_payload.get("id") or str(uuid.uuid4()),
                "created_at": datetime.utcnow().isoformat() + "Z",
                "updated_at": datetime.utcnow().isoformat() + "Z",
                **self.insert_payload
            }
            self.db[self.name].append(new_row)
            return MockExecuteResult([new_row])
        
        # Apply filters
        matched = []
        unmatched = []
        for r in rows:
            matches = True
            for k, v in self.filters.items():
                if str(r.get(k)) != str(v):
                    matches = False
                    break
            if matches:
                matched.append(r)
            else:
                unmatched.append(r)

        # Handle update
        if hasattr(self, 'update_payload'):
            for r in matched:
                r.update(self.update_payload)
                r["updated_at"] = datetime.utcnow().isoformat() + "Z"
            return MockExecuteResult(matched)

        # Handle upsert
        if hasattr(self, 'upsert_payload'):
            payload = self.upsert_payload
            existing = None
            if self.name == "task_breakdowns" or self.name == "task_priorities":
                for r in rows:
                    if r.get("task_id") == payload.get("task_id"):
                        existing = r
                        break
            elif self.name == "daily_plans":
                for r in rows:
                    if r.get("user_id") == payload.get("user_id") and r.get("plan_date") == payload.get("plan_date"):
                        existing = r
                        break

            if existing:
                existing.update(payload)
                return MockExecuteResult([existing])
            else:
                new_row = {
                    "id": payload.get("id") or str(uuid.uuid4()),
                    "created_at": datetime.utcnow().isoformat() + "Z",
                    **payload
                }
                self.db[self.name].append(new_row)
                return MockExecuteResult([new_row])

        # Handle delete
        if hasattr(self, 'is_delete') and self.is_delete:
            self.db[self.name] = unmatched
            return MockExecuteResult(matched)

        # Handle select and sort
        if self.order_by:
            matched.sort(key=lambda x: x.get(self.order_by, ""), reverse=self.order_desc)

        return MockExecuteResult(matched)

class MockSupabaseClient:
    _db = {
        "tasks": [
            {
                "id": "764958f2-8495-46fd-b6be-247514fa1a3a",
                "user_id": "8432a5fa-1234-4567-8910-abcdef012345",
                "title": "Build Portfolio Website",
                "description": "Due tomorrow, high career importance",
                "status": "pending",
                "priority": "high",
                "due_date": datetime.utcnow().isoformat() + "Z",
                "created_at": datetime.utcnow().isoformat() + "Z",
                "updated_at": datetime.utcnow().isoformat() + "Z"
            }
        ],
        "task_breakdowns": [],
        "task_priorities": [],
        "daily_plans": []
    }

    def __init__(self):
        self.auth = MockSupabaseAuth()

    def table(self, name: str):
        return MockTableBuilder(name, self._db)

# Initialize Client conditionally
is_placeholder = (
    not settings.SUPABASE_URL or
    "placeholder" in settings.SUPABASE_URL or
    not settings.SUPABASE_SERVICE_ROLE_KEY or
    "placeholder" in settings.SUPABASE_SERVICE_ROLE_KEY
)

if is_placeholder:
    logger.info("TaskMind AI Backend: Operating in Local Mock Database Mode")
    supabase_client: Any = MockSupabaseClient()
else:
    supabase_client: Client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_SERVICE_ROLE_KEY
    )
