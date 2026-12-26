import { useState } from 'react'

export default function TaskItem({
    task,
    onComplete,
    onReopen,
    onEdit,
    onCancel,
    disabled
}) {
    const [editing, setEditing] = useState(false)
    const [title, setTitle] = useState(task.title)

    const completed = task.status === 'completed'

    async function saveTitle() {
        if (!title.trim()) return

        const saved = await onEdit(task.id, title.trim())
        if (saved !== false) setEditing(false)
    }

    return (
        <div className={`task-item ${completed ? 'is-completed' : ''}`}>
            <input
                className="task-checkbox"
                type="checkbox"
                checked={completed}
                disabled={disabled}
                aria-label={`${completed ? 'Reopen' : 'Complete'} ${task.title}`}
                onChange={() =>
                    completed
                        ? onReopen(task.id)
                        : onComplete(task.id)
                }
            />

            {editing ? (
                <>
                    <input
                        className="task-edit-input"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={200}
                        aria-label="Edit task title"
                        disabled={disabled}
                    />

                    <button type="button" className="task-action task-save" onClick={saveTitle} disabled={disabled}>
                        Save
                    </button>

                    <button
                        type="button"
                        className="task-action"
                        onClick={() => {
                            setTitle(task.title)
                            setEditing(false)
                        }}
                        disabled={disabled}
                    >
                        Cancel
                    </button>
                </>
            ) : (
                <>
                    <span>{task.title}</span>
                    {task.carried_from_task_id && (
                        <small className="task-carry-badge">Carried forward</small>
                    )}

                    <button
                        type="button"
                        className="task-action"
                        onClick={() => setEditing(true)}
                        disabled={disabled}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        className="task-action task-delete"
                        onClick={() => {
                            if (window.confirm(`Cancel "${task.title}"?`)) {
                                onCancel(task.id)
                            }
                        }}
                        disabled={disabled}
                    >
                        Delete
                    </button>
                </>
            )}
        </div>
    )
}