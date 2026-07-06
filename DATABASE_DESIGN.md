# Database Design

TaskMind AI uses a relational schema stored in **Supabase PostgreSQL**. This document outlines the tables, column constraints, relationships, and security policies.

---

## 🗄️ Relational Schema

```mermaid
erDiagram
    users ||--o{ tasks : owns
    users ||--o{ task_breakdowns : owns
    users ||--o{ task_priorities : owns
    users ||--o{ daily_plans : owns
    tasks ||--o| task_breakdowns : breaks_down
    tasks ||--o| task_priorities : prioritizes
```

### 1. `tasks` Table
Stores basic task metadata.
* **Columns**:
  * `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `user_id`: `UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
  * `title`: `TEXT NOT NULL`
  * `description`: `TEXT`
  * `status`: `TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed'))`
  * `priority`: `TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high'))`
  * `due_date`: `TIMESTAMPTZ`
  * `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
  * `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

### 2. `task_breakdowns` Table
Caches AI subtask breakdown checklists.
* **Columns**:
  * `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `task_id`: `UUID NOT NULL UNIQUE REFERENCES public.tasks(id) ON DELETE CASCADE`
  * `user_id`: `UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
  * `generated_plan`: `JSONB NOT NULL` (List of strings)
  * `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

### 3. `task_priorities` Table
Caches AI priority advisories.
* **Columns**:
  * `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `task_id`: `UUID NOT NULL UNIQUE REFERENCES public.tasks(id) ON DELETE CASCADE`
  * `user_id`: `UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
  * `priority_level`: `TEXT NOT NULL CHECK (priority_level IN ('low', 'medium', 'high'))`
  * `priority_reason`: `TEXT NOT NULL`
  * `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

### 4. `daily_plans` Table
Caches AI-generated daily planners.
* **Columns**:
  * `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  * `user_id`: `UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
  * `plan_date`: `DATE NOT NULL DEFAULT CURRENT_DATE`
  * `generated_plan`: `JSONB NOT NULL` (List of DailyPlanItems)
  * `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
  * **Constraint**: `UNIQUE (user_id, plan_date)`

---

## 🔒 Row Level Security (RLS)

All tables must have RLS enabled to prevent unauthorized cross-tenant read/writes.

### Configured SQL Policies

```sql
-- Enable RLS
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_breakdowns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_priorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_plans ENABLE ROW LEVEL SECURITY;

-- Enforce User Isolation Constraints (auth.uid() = user_id)
CREATE POLICY "Users can CRUD their own tasks" ON public.tasks
    FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own breakdowns" ON public.task_breakdowns
    FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own priorities" ON public.task_priorities
    FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own daily plans" ON public.daily_plans
    FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
```
