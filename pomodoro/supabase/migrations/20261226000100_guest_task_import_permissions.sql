GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tasks TO authenticated;

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'tasks'
          AND policyname = 'tasks_select_own'
    ) THEN
        CREATE POLICY tasks_select_own ON public.tasks
            FOR SELECT TO authenticated
            USING ((SELECT auth.uid()) = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'tasks'
          AND policyname = 'tasks_insert_own'
    ) THEN
        CREATE POLICY tasks_insert_own ON public.tasks
            FOR INSERT TO authenticated
            WITH CHECK ((SELECT auth.uid()) = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'tasks'
          AND policyname = 'tasks_update_own'
    ) THEN
        CREATE POLICY tasks_update_own ON public.tasks
            FOR UPDATE TO authenticated
            USING ((SELECT auth.uid()) = user_id)
            WITH CHECK ((SELECT auth.uid()) = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'tasks'
          AND policyname = 'tasks_delete_own'
    ) THEN
        CREATE POLICY tasks_delete_own ON public.tasks
            FOR DELETE TO authenticated
            USING ((SELECT auth.uid()) = user_id);
    END IF;
END
$$;
