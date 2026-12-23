import { useCallback, useEffect, useState } from 'react'

import TaskInput from './TaskInput'
import TaskItem from './TaskItem'

import {
    getTasksForDate,
    createTask,
    updateTaskTitle,
    completeTask,
    reopenTask,
    cancelTask
} from '../../services/taskService'


function getLocalDate() {
    const now = new Date()

    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}


export default function TodoPanel() {
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const taskDate = getLocalDate()

    const fetchTasks = useCallback(() =>
        getTasksForDate(taskDate)
            .then(data => {
                setTasks(data)
                return true
            })
            .catch(err => {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Unable to load your tasks. Please try again.'
                )
                return false
            })
            .finally(() => setLoading(false)),
    [taskDate])


    useEffect(() => {
        fetchTasks()
    }, [fetchTasks])


    async function handleAction(action) {
        try {
            setSaving(true)
            setError('')

            await action()

            return await fetchTasks()
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to save your task. Please try again.'
            )
            return false
        } finally {
            setSaving(false)
        }
    }


    function handleAdd(title) {
        return handleAction(() =>
            createTask({
                title,
                taskDate
            })
        )
    }


    function handleEdit(id, title) {
        return handleAction(() =>
            updateTaskTitle(id, title)
        )
    }


    function handleComplete(id) {
        return handleAction(() =>
            completeTask(id)
        )
    }


    function handleReopen(id) {
        return handleAction(() =>
            reopenTask(id)
        )
    }


    function handleCancel(id) {
        return handleAction(() =>
            cancelTask(id)
        )
    }

    function handleRetry() {
        setLoading(true)
        setError('')
        void fetchTasks()
    }


    const completedCount = tasks.filter(
        task => task.status === 'completed'
    ).length


    const progress = tasks.length
        ? Math.round((completedCount / tasks.length) * 100)
        : 0

    return (
        <section className="todo-panel" aria-labelledby="todo-title">
            <div className="todo-header">
                <div>
                    <p className="todo-eyebrow">Daily plan</p>
                    <h2 id="todo-title">Today's tasks</h2>
                    <p className="todo-description">
                        Keep your next steps clear while you focus.
                    </p>
                </div>
                <div className="todo-summary">
                    <span className="todo-count">
                        {completedCount}<span>/{tasks.length}</span>
                    </span>
                    <span className="todo-count-label">completed</span>
                </div>
            </div>

            <div
                className="todo-progress"
                role="progressbar"
                aria-label="Today's tasks completed"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
            >
                <span style={{ width: `${progress}%` }} />
            </div>

            <TaskInput
                onAdd={handleAdd}
                disabled={saving}
            />

            {error && (
                <div className="todo-error" role="alert">
                    <span>{error}</span>
                    <button type="button" onClick={handleRetry} disabled={saving}>
                        Try again
                    </button>
                </div>
            )}

            <div className="todo-list">
                {loading ? (
                    <p className="todo-loading" role="status">Loading your tasks...</p>
                ) : tasks.length === 0 ? (
                    <div className="todo-empty">
                        <span className="todo-empty-mark" aria-hidden="true">✓</span>
                        <p>Your day is a blank page.</p>
                        <span>Add a task above to get started.</span>
                    </div>
                ) : (
                    tasks.map(task => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onComplete={handleComplete}
                            onReopen={handleReopen}
                            onEdit={handleEdit}
                            onCancel={handleCancel}
                            disabled={saving}
                        />
                    ))
                )}
            </div>
        </section>
    )
}