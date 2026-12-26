import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { clearGuestTasks, getGuestTasks, hasGuestTasks } from '../../services/guestTaskService'
import { importGuestTasksToAccount } from '../../services/taskMigrationService'

function getGuestTaskFingerprint() {
    return getGuestTasks().tasks
        .map(task => task.id)
        .sort()
        .join('|')
}

export default function GuestTaskImportDialog() {
    const { isAuthenticated, user } = useAuth()
    const [open, setOpen] = useState(false)
    const [importing, setImporting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [confirmDiscard, setConfirmDiscard] = useState(false)
    const importButtonRef = useRef(null)

    useEffect(() => {
        if (!isAuthenticated || !user?.id) return
        let hasTasks = false
        try {
            hasTasks = hasGuestTasks()
        } catch {
            return
        }
        const fingerprint = getGuestTaskFingerprint()
        const dismissedFingerprint = sessionStorage.getItem(`pomodoro:guest-import-dismissed:${user.id}`)
        setOpen(hasTasks && dismissedFingerprint !== fingerprint)
    }, [isAuthenticated, user?.id])

    useEffect(() => {
        if (open) importButtonRef.current?.focus()
    }, [open])

    function closeForNow() {
        if (user?.id) {
            sessionStorage.setItem(
                `pomodoro:guest-import-dismissed:${user.id}`,
                getGuestTaskFingerprint()
            )
        }
        setOpen(false)
    }

    async function handleImport() {
        if (!user?.id) return
        setImporting(true)
        setError('')
        setSuccess('')
        try {
            const result = await importGuestTasksToAccount(user.id)
            if (result.failures.length) {
                const detail = result.failures[0]?.error?.message
                setError(detail
                    ? `${detail} ${result.failures.length} task(s) could not be imported.`
                    : `${result.failures.length} task(s) could not be imported. You can retry.`)
            } else {
                setSuccess('Your guest tasks were imported.')
                setOpen(false)
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to import guest tasks.')
        } finally {
            setImporting(false)
        }
    }

    function handleDiscard() {
        if (!confirmDiscard) {
            setConfirmDiscard(true)
            return
        }
        clearGuestTasks()
        setConfirmDiscard(false)
        setOpen(false)
    }

    if (!open) return success ? <div className="todo-import-success" role="status">{success}</div> : null

    return (
        <div className="todo-import-backdrop" role="presentation">
            <section className="todo-import-dialog" role="dialog" aria-modal="true" aria-labelledby="guest-import-title">
                <h2 id="guest-import-title">Import your guest tasks?</h2>
                <p>You have tasks saved on this device. Would you like to add them to your account?</p>
                {error && <p role="alert">{error}</p>}
                {confirmDiscard && <p>Discarding permanently removes guest tasks from this device.</p>}
                <div className="todo-import-actions">
                    <button ref={importButtonRef} type="button" onClick={handleImport} disabled={importing}>
                        {importing ? 'Importing...' : 'Import tasks'}
                    </button>
                    <button type="button" onClick={closeForNow} disabled={importing}>Not now</button>
                    <button type="button" onClick={handleDiscard} disabled={importing}>
                        {confirmDiscard ? 'Confirm discard' : 'Discard guest tasks'}
                    </button>
                </div>
            </section>
        </div>
    )
}
