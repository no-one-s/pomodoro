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

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function isUuid(value) {
    return typeof value === 'string' && UUID_PATTERN.test(value)
}

function isMissingMigrationColumn(error) {
    return error?.message?.includes('guest_migration_id') &&
        error.message.includes('does not exist')
}

export async function importGuestTasksToAccount(userId) {
    const tasks = [...getGuestTasks().tasks]
    if (!tasks.length) return { importedIds: [], failures: [] }

    const taskById = new Map(tasks.map(task => [task.id, task]))
    function depth(task, seen = new Set()) {
        if (!task.carried_from_task_id || !taskById.has(task.carried_from_task_id) || seen.has(task.id)) return 0
        seen.add(task.id)
        return 1 + depth(taskById.get(task.carried_from_task_id), seen)
    }
    tasks.sort((a, b) => depth(a) - depth(b))

    const importedIds = []
    const failures = []
    const databaseIdsByGuestId = new Map()

    for (const task of tasks) {
        const mappedParentId = task.carried_from_task_id
            ? databaseIdsByGuestId.get(task.carried_from_task_id) ?? null
            : null

        const payload = {
            user_id: userId,
            title: task.title,
            task_date: task.task_date,
            status: task.status,
            completed_at: task.completed_at,
            carried_from_task_id: mappedParentId,
            guest_migration_id: task.id,
            created_at: task.created_at,
            updated_at: task.updated_at
        }

        const { data: existing, error: lookupError } = await supabase
            .from('tasks')
            .select(TASK_COLUMNS)
            .eq('user_id', userId)
            .eq('guest_migration_id', task.id)
            .maybeSingle()

        if (isMissingMigrationColumn(lookupError)) {
            return importWithoutMigrationColumn(tasks, userId)
        }

        if (lookupError) {
            failures.push({ task, error: lookupError })
            continue
        }

        if (existing) {
            databaseIdsByGuestId.set(task.id, existing.id)
            importedIds.push(task.id)
            continue
        }

        const { data, error } = await supabase
            .from('tasks')
            .insert(payload)
            .select(TASK_COLUMNS)
            .maybeSingle()

        if (error) {
            const { data: confirmed, error: confirmError } = await supabase
                .from('tasks')
                .select(TASK_COLUMNS)
                .eq('guest_migration_id', task.id)
                .eq('user_id', userId)
                .maybeSingle()

            if (!confirmError && confirmed) {
                databaseIdsByGuestId.set(task.id, confirmed.id)
                importedIds.push(task.id)
            } else {
                failures.push({ task, error: confirmError ?? error })
            }
            continue
        }

        if (data) {
            databaseIdsByGuestId.set(task.id, data.id)
            importedIds.push(task.id)
        } else {
            const { data: confirmed, error: confirmError } = await supabase
                .from('tasks')
                .select(TASK_COLUMNS)
                .eq('guest_migration_id', task.id)
                .eq('user_id', userId)
                .maybeSingle()
            if (!confirmError && confirmed) {
                databaseIdsByGuestId.set(task.id, confirmed.id)
                importedIds.push(task.id)
            } else {
                failures.push({ task, error: confirmError ?? new Error('Import could not be confirmed.') })
            }
        }
    }

    if (importedIds.length) removeGuestTasks(importedIds)
    return { importedIds, failures }
}

async function importWithoutMigrationColumn(tasks, userId) {
    const importedIds = []
    const failures = []
    const databaseIdsByGuestId = new Map()
    const taskById = new Map(tasks.map(task => [task.id, task]))

    tasks.sort((a, b) => {
        const depth = task => task?.carried_from_task_id && taskById.has(task.carried_from_task_id)
            ? 1 + depth(taskById.get(task.carried_from_task_id))
            : 0
        return depth(a) - depth(b)
    })

    for (const task of tasks) {
        if (!isUuid(task.id)) {
            failures.push({
                task,
                error: new Error('This guest task ID is not a UUID. Apply the guest import migration to enable import.')
            })
            continue
        }

        const parentId = task.carried_from_task_id
            ? databaseIdsByGuestId.get(task.carried_from_task_id)
            : null

        const { data: existing, error: lookupError } = await supabase
            .from('tasks')
            .select(TASK_COLUMNS)
            .eq('id', task.id)
            .eq('user_id', userId)
            .maybeSingle()

        if (lookupError) {
            failures.push({ task, error: lookupError })
            continue
        }

        if (existing) {
            databaseIdsByGuestId.set(task.id, existing.id)
            importedIds.push(task.id)
            continue
        }

        const { data, error } = await supabase
            .from('tasks')
            .insert({
                id: task.id,
                user_id: userId,
                title: task.title,
                task_date: task.task_date,
                status: task.status,
                completed_at: task.completed_at,
                carried_from_task_id: parentId ?? null,
                created_at: task.created_at,
                updated_at: task.updated_at
            })
            .select(TASK_COLUMNS)
            .maybeSingle()

        if (error) {
            const { data: confirmed, error: confirmError } = await supabase
                .from('tasks')
                .select(TASK_COLUMNS)
                .eq('id', task.id)
                .eq('user_id', userId)
                .maybeSingle()

            if (!confirmError && confirmed) {
                databaseIdsByGuestId.set(task.id, confirmed.id)
                importedIds.push(task.id)
            } else {
                failures.push({ task, error: confirmError ?? error })
            }
            continue
        }

        if (data) {
            databaseIdsByGuestId.set(task.id, data.id)
            importedIds.push(task.id)
        } else {
            failures.push({ task, error: new Error('Import could not be confirmed.') })
        }
    }

    if (importedIds.length) removeGuestTasks(importedIds)
    return { importedIds, failures }
}
