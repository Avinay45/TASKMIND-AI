# Architectural Decisions (ADR) - TaskMind AI

This document logs key architectural decisions, tradeoffs, and justifications.

---

## ADR 1: Monorepo Directory Structure

### Context
We need a layout that accommodates a React frontend (Vite) and a FastAPI backend without introducing complex package distribution mechanisms.

### Decision
Store both layers under a single repository with separated workspaces:
* `frontend/` (Node/npm/Vite ecosystem)
* `backend/` (Python/FastAPI/Uvicorn ecosystem)

### Consequences
* **Pros**: Simple atomic git commits for full-stack features; single repository to clone; unified documentation.
* **Cons**: Local execution requires running separate servers (React dev server on port 5173, FastAPI on port 8000). This is acceptable for MVP.

---

## ADR 2: Intermediate Backend vs. Direct Supabase
### Context
Supabase offers direct PostgreSQL and Auth connections from the browser. However, we also need to route requests to OpenRouter AI (using secrets).

### Decision
Use a hybrid model:
* The React frontend connects directly to Supabase Auth (for token management, session handling, and social login).
* Any custom business logic (e.g. daily schedule planning, AI task breakdowns, prioritization metrics) is routed through the **FastAPI Backend**.
* The Backend validates user JWTs from Supabase, then triggers AI calls and writes results back to Supabase using a service role client or proxy permissions.

### Consequences
* **Pros**: Secures API keys (OpenRouter keys are never exposed to browser); ensures compute-heavy AI orchestration logic is written in Python (ideal for data processing).
* **Cons**: Introduces extra network hops for AI-related operations.

---

## ADR 3: Row Level Security (RLS) as Primary Tenant Isolation
### Context
TaskMind AI is a multi-tenant application where users must never see or modify other users' tasks.

### Decision
Implement Row Level Security (RLS) on all tables (`profiles`, `tasks`, `ai_insights`, `daily_plans`) mapped to the authenticated user ID:
* Explicitly enforce `CREATE POLICY ... ON table FOR ALL TO authenticated USING (auth.uid() = user_id)`.

### Consequences
* **Pros**: Even if a security leak or code injection occurs in the backend, the database itself guarantees isolation at the query level.
* **Cons**: Database schema definition requires deliberate policy scripts during setup.

---

## ADR 4: Functional Components & Custom Hooks for State Isolation
### Context
Frontend business states (like fetch operations, authentication validation, and AI queues) should not pollute presentation components.

### Decision
* Use **React Functional Components** and isolate state orchestration within **Custom Hooks** (e.g. `useTasks.ts`, `useAuth.ts`).
* Presentation components should only receive props or call custom hook getters/setters.

### Consequences
* **Pros**: UI layouts can be tested and modified independently of data fetching libraries or service structures.
* **Cons**: Slightly higher initial file count.
