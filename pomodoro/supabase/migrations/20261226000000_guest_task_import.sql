ALTER TABLE public.tasks
    ADD COLUMN IF NOT EXISTS guest_migration_id text;

CREATE UNIQUE INDEX IF NOT EXISTS tasks_user_guest_migration_unique_idx
    ON public.tasks (user_id, guest_migration_id)
    WHERE guest_migration_id IS NOT NULL;
