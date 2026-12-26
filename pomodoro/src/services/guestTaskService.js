const STORAGE_KEY = 'pomodoro:guestTasks:v1'
const STORAGE_VERSION = 1

let memoryStore = null

function validateTitle(title) {
    if (typeof title !== 'string') throw new Error('Task title must be a string.')
    const trimmedTitle = title.trim()
    if (!trimmedTitle) throw new Error('Task title cannot be empty.')
    if (trimmedTitle.length > 200) throw new Error('Task title cannot exceed 200 characters.')
    return trimmedTitle
}

export function validateTaskDate(taskDate) {
    if (typeof taskDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(taskDate)) {
        throw new Error('Invalid date format. Use YYYY-MM-DD.')
    }
    const date = new Date(`${taskDate}T00:00:00Z`)
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== taskDate) {
        throw new Error('Invalid calendar date.')
    }
}

function emptyStore() {
    return { version: STORAGE_VERSION, tasks: [] }
}

function normalizeStoredStore(value) {
    if (!value || typeof value !== 'object' || value.version !== STORAGE_VERSION || !Array.isArray(value.tasks)) {
        throw new Error('Guest task storage has an unsupported format.')
    }
    return value
}

export function getGuestTasks() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return memoryStore ? normalizeStoredStore(memoryStore) : emptyStore()
        const parsed = normalizeStoredStore(JSON.parse(raw))
        memoryStore = parsed
        return parsed
    } catch (error) {
        if (memoryStore) return normalizeStoredStore(memoryStore)
        throw new Error(`Unable to read guest tasks: ${error.message}`)
    }
}

export function saveGuestTasks(store) {
    try {
        memoryStore = store
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch (error) {
        throw new Error(`Unable to save guest tasks: ${error.message}`)
    }
}

function newId() {
    return globalThis.crypto?.randomUUID?.() ??
        `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function getLocalDate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function nowIso() {
    return new Date().toISOString()
}

function compareDates(a, b) {
    return a.localeCompare(b)
}

export function carryForwardIncompleteTasks(taskDate) {
    validateTaskDate(taskDate)
    const store = getGuestTasks()
    const tasks = store.tasks
    const leaves = tasks.filter(task => !tasks.some(child => child.carried_from_task_id === task.id))
    const now = nowIso()
    let changed = false

    for (const leaf of leaves) {
        if (leaf.status !== 'pending') continue
        if (compareDates(leaf.task_date, taskDate) >= 0) continue
        if (tasks.some(task => task.task_date === taskDate &&
            task.carried_from_task_id === leaf.id)) continue

        tasks.push({
            id: newId(),
            title: leaf.title,
            task_date: taskDate,
            status: 'pending',
            completed_at: null,
            carried_from_task_id: leaf.id,
            created_at: now,
            updated_at: now
        })
        changed = true
    }

    if (changed) saveGuestTasks({ ...store, tasks })
}

export function getTasksForDate(taskDate) {
    validateTaskDate(taskDate)
    carryForwardIncompleteTasks(taskDate)
    return getGuestTasks().tasks
        .filter(task => task.task_date === taskDate && task.status !== 'cancelled')
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export function createTask({ title, taskDate }) {
    const trimmedTitle = validateTitle(title)
    validateTaskDate(taskDate)
    const store = getGuestTasks()
    const now = nowIso()
    const task = {
        id: newId(),
        title: trimmedTitle,
        task_date: taskDate,
        status: 'pending',
        completed_at: null,
        carried_from_task_id: null,
        created_at: now,
        updated_at: now
    }
    saveGuestTasks({ ...store, tasks: [...store.tasks, task] })
    return task
}

function updateTask(taskId, updates) {
    const store = getGuestTasks()
    const task = store.tasks.find(item => item.id === taskId)
    if (!task) throw new Error('Task not found.')
    const updated = { ...task, ...updates, updated_at: nowIso() }
    saveGuestTasks({
        ...store,
        tasks: store.tasks.map(item => item.id === taskId ? updated : item)
    })
    return updated
}

export function updateTaskTitle(taskId, title) {
    return updateTask(taskId, { title: validateTitle(title) })
}

export function completeTask(taskId) {
    return updateTask(taskId, { status: 'completed', completed_at: nowIso() })
}

export function reopenTask(taskId) {
    return updateTask(taskId, { status: 'pending', completed_at: null })
}

export function cancelTask(taskId) {
    return updateTask(taskId, { status: 'cancelled' })
}

export function removeGuestTasks(taskIds) {
    const idSet = new Set(taskIds)
    const store = getGuestTasks()
    saveGuestTasks({ ...store, tasks: store.tasks.filter(task => !idSet.has(task.id)) })
}

export function clearGuestTasks() {
    saveGuestTasks(emptyStore())
}

export function hasGuestTasks() {
    return getGuestTasks().tasks.length > 0
}

export function guestTasksStorageKey() {
    return STORAGE_KEY
}
