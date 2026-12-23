import { useState } from 'react'

export default function TaskInput({ onAdd, disabled }) {
    const [title, setTitle] = useState('')

    async function handleSubmit(e) {
        e.preventDefault()

        if (!title.trim()) return

        const added = await onAdd(title.trim())
        if (added !== false) setTitle('')
    }

    return (
        <form onSubmit={handleSubmit} className="todo-input">
            <input
                type="text"
                aria-label="New task"
                placeholder="What do you need to get done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                disabled={disabled}
            />

            <button
                type="submit"
                disabled={disabled || !title.trim()}
            >
                <span aria-hidden="true">+</span>
                Add task
            </button>
        </form>
    )
}