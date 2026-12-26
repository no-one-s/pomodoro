import { supabase } from '../lib/supabaseClient'
import { getGuestTasks, removeGuestTasks } from './guestTaskService'

const TASK_COLUMNS = `
    id,
    title,
    task_date,
    status,
    completed_at,
    carried_from_task_id,
    created_at,
    updated_at
`

export async function importGuestTasksToAccount(userId) {
    const tasks = [...getGuestTasks().tasks]
    if (!tasks.length) return []

    const taskById = new Map(tasks.map(task => [task.id, task]))
    function depth(task, seen = new Set()) {
        if (!task.carried_from_task_id || !taskById.has(task.carried_from_task_id) || seen.has(task.id)) return 0
        seen.add(task.id)
        return 1 + depth(taskById.get(task.carried_from_task_id), seen)
    }
    tasks.sort((a, b) => depth(a) - depth(b))

    const importedIds = []
    const failures = []

    for (const task of tasks) {
        const payload = {
            id: task.id,
            user_id: userId,
            title: task.title,
            task_date: task.task_date,
            status: task.status,
            completed_at: task.completed_at,
            carried_from_task_id: task.carried_from_task_id,
            guest_migration_id: task.id,
            created_at: task.created_at,
            updated_at: task.updated_at
        }

        const { data, error } = await supabase
            .from('tasks')
            .upsert(payload, { onConflict: 'user_id,guest_migration_id' })
            .select(TASK_COLUMNS)

        if (error) {
            failures.push({ task, error })
            continue
        }

        if (data?.length) {
            importedIds.push(task.id)
        } else {
            const { data: confirmed, error: confirmError } = await supabase
                .from('tasks')
                .select(TASK_COLUMNS)
                .eq('guest_migration_id', task.id)
                .eq('user_id', userId)
                .maybeSingle()
            if (!confirmError && confirmed) importedIds.push(task.id)
            else failures.push({ task, error: confirmError ?? new Error('Import could not be confirmed.') })
        }
    }

    if (importedIds.length) removeGuestTasks(importedIds)
    return { importedIds, failures }
}
