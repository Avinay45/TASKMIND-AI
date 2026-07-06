import pg8000.dbapi
import sys

def main():
    print("Connecting to Supabase PostgreSQL database...")
    try:
        conn = pg8000.dbapi.connect(
            user="postgres",
            password="55NgZeF10gRi8ZHU",
            host="db.ugofuwzrdgdgmhryelxh.supabase.co",
            port=5432,
            database="postgres"
        )
        cursor = conn.cursor()
        print("Connected! Creating tables...")

        sql_commands = [
            # Create tasks table
            """
            CREATE TABLE IF NOT EXISTS public.tasks (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id UUID NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed')),
                priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
                due_date TIMESTAMPTZ,
                created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
            );
            """,
            # Create task_breakdowns table
            """
            CREATE TABLE IF NOT EXISTS public.task_breakdowns (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                task_id UUID NOT NULL UNIQUE REFERENCES public.tasks(id) ON DELETE CASCADE,
                user_id UUID NOT NULL,
                generated_plan JSONB NOT NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT now()
            );
            """,
            # Create task_priorities table
            """
            CREATE TABLE IF NOT EXISTS public.task_priorities (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                task_id UUID NOT NULL UNIQUE REFERENCES public.tasks(id) ON DELETE CASCADE,
                user_id UUID NOT NULL,
                priority_level TEXT NOT NULL CHECK (priority_level IN ('low', 'medium', 'high')),
                priority_reason TEXT NOT NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT now()
            );
            """,
            # Create daily_plans table
            """
            CREATE TABLE IF NOT EXISTS public.daily_plans (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id UUID NOT NULL,
                plan_date DATE NOT NULL DEFAULT CURRENT_DATE,
                generated_plan JSONB NOT NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                CONSTRAINT daily_plans_user_id_plan_date_key UNIQUE (user_id, plan_date)
            );
            """,
            # Enable RLS
            "ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;",
            "ALTER TABLE public.task_breakdowns ENABLE ROW LEVEL SECURITY;",
            "ALTER TABLE public.task_priorities ENABLE ROW LEVEL SECURITY;",
            "ALTER TABLE public.daily_plans ENABLE ROW LEVEL SECURITY;",
            # Enable public schema queries via service role
            "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;",
            "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;",
            "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO anon;",
            "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO authenticated;",
            # Create/Update RLS Policies
            """
            DROP POLICY IF EXISTS "Users can CRUD their own tasks" ON public.tasks;
            CREATE POLICY "Users can CRUD their own tasks" ON public.tasks
                FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
            """,
            """
            DROP POLICY IF EXISTS "Users can CRUD their own breakdowns" ON public.task_breakdowns;
            CREATE POLICY "Users can CRUD their own breakdowns" ON public.task_breakdowns
                FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
            """,
            """
            DROP POLICY IF EXISTS "Users can CRUD their own priorities" ON public.task_priorities;
            CREATE POLICY "Users can CRUD their own priorities" ON public.task_priorities
                FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
            """,
            """
            DROP POLICY IF EXISTS "Users can CRUD their own daily plans" ON public.daily_plans;
            CREATE POLICY "Users can CRUD their own daily plans" ON public.daily_plans
                FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
            """
        ]

        for command in sql_commands:
            print(f"Executing command: {command.strip()[:100]}...")
            cursor.execute(command)

        conn.commit()
        cursor.close()
        conn.close()
        print("Database migrations applied successfully!")

    except Exception as e:
        print(f"Error executing database migrations: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()
