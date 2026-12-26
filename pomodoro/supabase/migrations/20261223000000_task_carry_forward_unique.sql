CREATE UNIQUE INDEX IF NOT EXISTS tasks_carried_from_task_id_unique_idx
    ON public.tasks (carried_from_task_id)
    WHERE carried_from_task_id IS NOT NULL;