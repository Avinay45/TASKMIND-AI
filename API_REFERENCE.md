# API Reference Guide

All backend requests require JWT token verification. Include the header `Authorization: Bearer <JWT_TOKEN>` with all protected calls.

---

## 🔐 Authentication APIs

### GET `/api/auth/me`
Retrieves authenticated user details from the validation token.

* **Request Headers**:
  `Authorization: Bearer eyJhbGci...`
* **Response (200 OK)**:
  ```json
  {
    "id": "8432a5fa-1234-4567-8910-abcdef012345",
    "email": "user@example.com",
    "role": "authenticated",
    "last_sign_in_at": "2026-06-23T14:40:00Z"
  }
  ```
* **Error (401 Unauthorized)**:
  ```json
  {
    "detail": "Invalid user session or token validation failed"
  }
  ```

---

## 📋 Task APIs

### GET `/api/tasks`
Retrieves all tasks belonging to the authenticated tenant.

* **Response (200 OK)**:
  ```json
  [
    {
      "id": "764958f2-8495-46fd-b6be-247514fa1a3a",
      "user_id": "8432a5fa-1234-4567-8910-abcdef012345",
      "title": "Complete Sprint Documentation",
      "description": "Create API and ARCHITECTURE manuals",
      "status": "in_progress",
      "priority": "high",
      "due_date": "2026-06-30T17:00:00Z",
      "created_at": "2026-06-23T14:40:00Z",
      "updated_at": "2026-06-23T14:45:00Z"
    }
  ]
  ```

### POST `/api/tasks`
Creates a new task.

* **Request Body**:
  ```json
  {
    "title": "Setup PostgreSQL Database",
    "description": "Establish tables and enable RLS",
    "status": "pending",
    "priority": "high",
    "due_date": "2026-06-24T18:00:00Z"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "id": "87c4a520-293d-49f2-85f2-95f2aef00192",
    "user_id": "8432a5fa-1234-4567-8910-abcdef012345",
    "title": "Setup PostgreSQL Database",
    "description": "Establish tables and enable RLS",
    "status": "pending",
    "priority": "high",
    "due_date": "2026-06-24T18:00:00Z",
    "created_at": "2026-06-23T18:15:00Z",
    "updated_at": "2026-06-23T18:15:00Z"
  }
  ```

---

## 📊 Analytics APIs

### GET `/api/analytics/dashboard`
Retrieves task counts, progress statistics, and due date insights in a single pass.

* **Response (200 OK)**:
  ```json
  {
    "metrics": {
      "total_tasks": 10,
      "pending_tasks": 4,
      "in_progress_tasks": 3,
      "completed_tasks": 3,
      "high_priority_tasks": 2,
      "completion_rate": 30.0
    },
    "insights": {
      "due_today": [],
      "due_this_week": [],
      "overdue": [],
      "recent_tasks": []
    }
  }
  ```

---

## 🤖 AI APIs

### POST `/api/ai/tasks/{task_id}/breakdown`
Generates and caches subtask checklists.

* **Response (201 Created)**:
  ```json
  {
    "id": "e932a1fa-9485-4bfe-b6be-247514fa1a3a",
    "task_id": "c1f1025a-40a2-4a0d-b8fb-1811e59275cb",
    "user_id": "8432a5fa-1234-4567-8910-abcdef012345",
    "generated_plan": [
      "Create project folder structure",
      "Setup main FastAPI route files",
      "Write Pydantic models for validation"
    ],
    "created_at": "2026-06-23T17:40:00Z"
  }
  ```

### POST `/api/ai/tasks/{task_id}/priority`
Generates an AI recommended priority level and reasoning justification.

* **Response (201 Created)**:
  ```json
  {
    "id": "f5a021bc-29ab-4c3e-89a1-d8aef00192bc",
    "task_id": "c1f1025a-40a2-4a0d-b8fb-1811e59275cb",
    "user_id": "8432a5fa-1234-4567-8910-abcdef012345",
    "priority_level": "high",
    "priority_reason": "The deadline is tomorrow and it affects deployment deliverables.",
    "created_at": "2026-06-23T17:50:00Z"
  }
  ```

### POST `/api/ai/daily-plan`
Creates a daily scheduled timeline.

* **Query Parameters**:
  `plan_date=2026-06-24` (Optional, defaults to today)
* **Response (201 Created)**:
  ```json
  {
    "id": "bfa8925c-8a29-450f-a2e1-c89b25ef01a2",
    "user_id": "8432a5fa-1234-4567-8910-abcdef012345",
    "plan_date": "2026-06-24",
    "generated_plan": [
      {
        "time_block": "09:00 - 10:00",
        "task": "Review urgent tasks",
        "reason": "Identify blockages before starting coding sessions."
      }
    ],
    "created_at": "2026-06-23T18:10:00Z"
  }
  ```
