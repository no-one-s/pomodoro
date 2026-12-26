import { supabase } from '../lib/supabaseClient'

const TASK_COLUMNS = `
    id,
    user_id,
    title,
    task_date,
    status,
    completed_at,
    carried_from_task_id,
    created_at,
    updated_at
`

// Validate task title
function validateTitle(title) {
    if (typeof title !== 'string') {
        throw new Error('Task title must be a string.')
    }

    const trimmedTitle = title.trim()

    if (!trimmedTitle) {
        throw new Error('Task title cannot be empty.')
    }

    if (trimmedTitle.length > 200) {
        throw new Error('Task title cannot exceed 200 characters.')
    }

    return trimmedTitle
}

// Validate date format (YYYY-MM-DD)
function validateTaskDate(taskDate) {
    if (typeof taskDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(taskDate)) {
        throw new Error('Invalid date format. Use YYYY-MM-DD.')
    }

    const date = new Date(`${taskDate}T00:00:00.000Z`)

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== taskDate
    ) {
        throw new Error('Invalid calendar date.')
    }
}

// Fetch tasks for a particular date
export async function getTasksForDate(
    taskDate,
    { includeCancelled = false } = {}
) {
    validateTaskDate(taskDate)

    let query = supabase
        .from('tasks')
        .select(TASK_COLUMNS)
        .eq('task_date', taskDate)
        .order('created_at', { ascending: true })

    if (!includeCancelled) {
        query = query.neq('status', 'cancelled')
    }

    const { data, error } = await query

    if (error) throw error

    return data ?? []
}

// Carry forward prior incomplete tasks once, retaining each task as history.
export async function carryForwardIncompleteTasks(taskDate) {
    validateTaskDate(taskDate)

    const { data: incompleteTasks, error: fetchError } = await supabase
        .from('tasks')
        .select('id, title')
        .lt('task_date', taskDate)
        .eq('status', 'pending')

    if (fetchError) throw fetchError
    if (!incompleteTasks?.length) return

    const carriedTasks = incompleteTasks.map(task => ({
        title: task.title,
        task_date: taskDate,
        status: 'pending',
        carried_from_task_id: task.id
    }))

    const { error: carryError } = await supabase
        .from('tasks')
        .upsert(carriedTasks, {
            onConflict: 'carried_from_task_id',
            ignoreDuplicates: true
        })

    if (carryError) throw carryError
}

// Create a new task
export async function createTask({ title, taskDate }) {
    const trimmedTitle = validateTitle(title)

    validateTaskDate(taskDate)

    const { data, error } = await supabase
        .from('tasks')
        .insert({
            title: trimmedTitle,
            task_date: taskDate
        })
        .select(TASK_COLUMNS)
        .single()

    if (error) throw error

    return data
}

// Internal helper for updating tasks
async function updateTask(taskId, updates) {
    if (typeof taskId !== 'string' || !taskId.trim()) {
        throw new Error('Invalid task ID.')
    }

    const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', taskId)
        .select(TASK_COLUMNS)
        .maybeSingle()

    if (error) throw error

    if (!data) {
        throw new Error('Task not found or you do not have permission to update it.')
    }

    return data
}

// Edit task title
export async function updateTaskTitle(taskId, title) {
    const trimmedTitle = validateTitle(title)

    return updateTask(taskId, {
        title: trimmedTitle
    })
}

// Mark task as completed
export async function completeTask(taskId) {
    return updateTask(taskId, {
        status: 'completed'
    })
}

// Reopen a completed task
export async function reopenTask(taskId) {
    return updateTask(taskId, {
        status: 'pending'
    })
}

// Soft-delete a task
export async function cancelTask(taskId) {
    return updateTask(taskId, {
        status: 'cancelled'
    })
}