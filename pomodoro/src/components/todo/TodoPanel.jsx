import { useCallback, useEffect, useState } from 'react'

import TaskInput from './TaskInput'
import TaskItem from './TaskItem'
import { useAuth } from '../../context/AuthContext'

import {
    getTasksForDate,
    carryForwardIncompleteTasks,
    createTask,
    updateTaskTitle,
    completeTask,
    reopenTask,
    cancelTask
} from '../../services/taskService'
import * as guestTasks from '../../services/guestTaskService'


function getLocalDate() {
    const now = new Date()

    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}


export default function TodoPanel() {
    const { isAuthenticated, loading: authLoading } = useAuth()
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [filter, setFilter] = useState('all')
    const [taskDate, setTaskDate] = useState(getLocalDate)

    const fetchTasks = useCallback(() => {
        if (authLoading) return Promise.resolve(false)

        const load = isAuthenticated
            ? carryForwardIncompleteTasks(taskDate).then(() => getTasksForDate(taskDate))
            : Promise.resolve().then(() => {
                guestTasks.carryForwardIncompleteTasks(taskDate)
                return guestTasks.getTasksForDate(taskDate)
            })

        return load
            .then(data => {
                setTasks(data)
                return true
            })
            .catch(err => {
                setError(
                    err instanceof Error
                        ? `Unable to load your tasks: ${err.message}`
                        : 'Unable to load your tasks. Check your connection and try again.'
                )
                return false
            })
            .finally(() => setLoading(false))
    }, [taskDate, isAuthenticated, authLoading])


    useEffect(() => {
        fetchTasks()
    }, [fetchTasks])

    useEffect(() => {
        if (isAuthenticated) return undefined

        function syncGuestTasks(event) {
            if (event.key === guestTasks.guestTasksStorageKey()) void fetchTasks()
        }

        window.addEventListener('storage', syncGuestTasks)
        return () => window.removeEventListener('storage', syncGuestTasks)
    }, [isAuthenticated, fetchTasks])

    useEffect(() => {
        if (isAuthenticated) return undefined
        const timer = window.setInterval(() => {
            const currentDate = guestTasks.getLocalDate()
            if (currentDate !== taskDate) setTaskDate(currentDate)
        }, 30000)
        return () => window.clearInterval(timer)
    }, [isAuthenticated, taskDate, fetchTasks])


    async function handleAction(action) {
        try {
            setSaving(true)
            setError('')

            await action()

            return await fetchTasks()
        } catch (err) {
            setError(
                err instanceof Error
                    ? `Unable to save your task: ${err.message}`
                    : 'Unable to save your task. Check your connection and try again.'
            )
            return false
        } finally {
            setSaving(false)
        }
    }


    function handleAdd(title) {
        return handleAction(() => isAuthenticated
            ? createTask({ title, taskDate })
            : Promise.resolve(guestTasks.createTask({ title, taskDate })))
    }


    function handleEdit(id, title) {
        return handleAction(() => isAuthenticated
            ? updateTaskTitle(id, title)
            : Promise.resolve(guestTasks.updateTaskTitle(id, title)))
    }


    function handleComplete(id) {
        return handleAction(() => isAuthenticated
            ? completeTask(id)
            : Promise.resolve(guestTasks.completeTask(id)))
    }


    function handleReopen(id) {
        return handleAction(() => isAuthenticated
            ? reopenTask(id)
            : Promise.resolve(guestTasks.reopenTask(id)))
    }


    function handleCancel(id) {
        return handleAction(() => isAuthenticated
            ? cancelTask(id)
            : Promise.resolve(guestTasks.cancelTask(id)))
    }

    function handleRetry() {
        setLoading(true)
        setError('')
        void fetchTasks()
    }


    const completedCount = tasks.filter(
        task => task.status === 'completed'
    ).length

    const remainingCount = tasks.length - completedCount
    const visibleTasks = tasks.filter(task =>
        filter === 'all' ||
        (filter === 'pending' && task.status === 'pending') ||
        (filter === 'completed' && task.status === 'completed')
    )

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
                <div className="todo-summary" role="group" aria-label="Task counts">
                    <div className="todo-stat">
                        <span className="todo-count">{tasks.length}</span>
                        <span className="todo-count-label">total</span>
                    </div>
                    <div className="todo-stat">
                        <span className="todo-count">{completedCount}</span>
                        <span className="todo-count-label">completed</span>
                    </div>
                    <div className="todo-stat">
                        <span className="todo-count">{remainingCount}</span>
                        <span className="todo-count-label">remaining</span>
                    </div>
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

            <div className="todo-filters" role="group" aria-label="Filter tasks">
                {['all', 'pending', 'completed'].map(option => (
                    <button
                        key={option}
                        type="button"
                        className={filter === option ? 'is-selected' : ''}
                        aria-pressed={filter === option}
                        onClick={() => setFilter(option)}
                    >
                        {option[0].toUpperCase() + option.slice(1)}
                    </button>
                ))}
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
                ) : visibleTasks.length === 0 ? (
                    <div className="todo-empty">
                        <p>No {filter} tasks right now.</p>
                        <button
                            type="button"
                            className="todo-reset-filter"
                            onClick={() => setFilter('all')}
                        >
                            Show all tasks
                        </button>
                    </div>
                ) : (
                    visibleTasks.map(task => (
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