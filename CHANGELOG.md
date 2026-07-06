# Changelog

All notable changes to the TaskMind AI platform will be documented in this file.

---

## [0.7.0] - 2026-06-23
### Added
* **AI Daily Planner (Sprint 7)**:
  * Exposes GET and POST `/api/ai/daily-plan` endpoints on the FastAPI backend.
  * Created `DailyPlannerService` that aggregates tasks, cached priority recommendations, custom breakdowns, and analytics to compile realistic time-block schedules.
  * Added `DailyPlannerModal` to the React client displaying responsive vertical planning timelines.
  * Created `frontend/src/services/plannerService.ts` to interface with the daily plan endpoints.
  * Mounted toggle states and button hooks in `DashboardPage.tsx` to trigger schedules.
* **Typing & Schema Resolutions**:
  * Fixed a Pydantic v2 validation startup issue inside `backend/app/schemas/task.py` by consolidating configuration values into a single `model_config` dictionary.
  * Created `frontend/src/vite-env.d.ts` to supply Vite client type declarations so `import.meta.env` compiles properly.

---

## [0.6.0] - 2026-06-23
### Added
* **AI Priority Engine (Sprint 6)**:
  * Backend endpoints GET/POST `/api/ai/tasks/{task_id}/priority` to generate and fetch priority advisories.
  * Centralized prompts (v2) evaluating title, description, status, current priority, and due dates.
  * JSON parser and fallback regex line scanner to process Qwen completions.
  * React `TaskPriorityModal` allowing users to generate and apply advisories.
  * Integrations in `TaskCard.tsx` and `TaskList.tsx` propagating priority triggers.

---

## [0.5.0] - 2026-06-23
### Added
* **AI Task Breakdown (Sprint 5)**:
  * Backend endpoints generating subtask checklist JSON arrays.
  * React `TaskBreakdownModal` showing actionable step lists.
  * Database table `task_breakdowns` with Row Level Security.

---

## [0.4.0] - 2026-06-23
### Added
* **AI Infrastructure (Sprint 4)**:
  * Core connection client interfaces targeting OpenRouter and the Qwen model.
  * 30s connection timeout and 3-attempt exponential backoff retry loops on transient provider failures.
  * AI connectivity health check endpoint `/api/ai/health`.

---

## [0.3.0] - 2026-06-23
### Added
* **Dashboard & Analytics (Sprint 3)**:
  * Endpoint `/api/analytics/dashboard` aggregating total counts, progress states, and completion rate metrics.
  * Insights panels for tasks due today, due this week, overdue items, and recent updates.
  * React metrics card board dashboard view.

---

## [0.2.0] - 2026-06-23
### Added
* **Task Management (Sprint 2)**:
  * SQL migrations and Row Level Security for the `tasks` table.
  * Backend task CRUD (GET, POST, PUT, DELETE) routes.
  * Frontend board with status filtering and date/priority sorting.

---

## [0.1.0] - 2026-06-23
### Added
* **Authentication (Sprint 1)**:
  * Supabase Auth integration (Sign Up, Log In, Log Out, session persistence).
  * Frontend protected routing middleware.
  * Backend HTTPBearer JWT validation.

---

## [0.0.0] - 2026-06-23
### Added
* **Project Foundation (Sprint 0)**:
  * Folder architecture created.
  * React + Vite and FastAPI instances initialized.
