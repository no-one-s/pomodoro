import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'

function SignupBox() {
    const { signup } = useAuth()
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [successMessage, setSuccessMessage] = useState('')

    async function handleSubmit(event) {
        event.preventDefault()
        setErrorMessage('')
        setSuccessMessage('')

        if (!name.trim()) {
            setErrorMessage('Please enter your full name.')
            return
        }

        if (!event.currentTarget.checkValidity()) {
            event.currentTarget.reportValidity()
            return
        }

        if (password !== confirmPassword) {
            setErrorMessage('Passwords do not match.')
            return
        }

        setIsLoading(true)
        try {
            const data = await signup(email.trim(), password, name.trim())

            if (data.session) {
                navigate('/', { replace: true })
                return
            }

            setSuccessMessage(`Account created. Check ${email.trim()} for a verification link to finish signing up.`)
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Unable to create your account. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="signup-title">
                <Link className="auth-brand" to="/">Pomodoro</Link>
                <p className="auth-eyebrow">Start with a fresh focus</p>
                <h1 id="signup-title">Create your account</h1>
                <p className="auth-description">Set up an account to make your focus space yours.</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="auth-field" htmlFor="signup-name">
                        Full name
                        <input
                            id="signup-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            required
                            value={name}
                            onChange={(event) => {
                                setName(event.target.value)
                                setErrorMessage('')
                            }}
                            disabled={isLoading}
                        />
                    </label>

                    <label className="auth-field" htmlFor="signup-email">
                        Email
                        <input
                            id="signup-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value)
                                setErrorMessage('')
                                setSuccessMessage('')
                            }}
                            disabled={isLoading}
                        />
                    </label>

                    <label className="auth-field" htmlFor="signup-password">
                        Password
                        <span className="auth-password-control">
                            <input
                                id="signup-password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                minLength={6}
                                required
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value)
                                    setErrorMessage('')
                                }}
                                disabled={isLoading}
                            />
                            <button
                                className="auth-visibility-button"
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                aria-pressed={showPassword}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </span>
                    </label>

                    <label className="auth-field" htmlFor="signup-confirm-password">
                        Confirm password
                        <span className="auth-password-control">
                            <input
                                id="signup-confirm-password"
                                name="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                value={confirmPassword}
                                onChange={(event) => {
                                    setConfirmPassword(event.target.value)
                                    setErrorMessage('')
                                }}
                                disabled={isLoading}
                            />
                            <button
                                className="auth-visibility-button"
                                type="button"
                                onClick={() => setShowConfirmPassword((visible) => !visible)}
                                aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                                aria-pressed={showConfirmPassword}
                            >
                                {showConfirmPassword ? 'Hide' : 'Show'}
                            </button>
                        </span>
                    </label>

                    {errorMessage && <p className="auth-message error" role="alert">{errorMessage}</p>}
                    {successMessage && <p className="auth-message success" role="status">{successMessage}</p>}

                    <button className="auth-submit" type="submit" disabled={isLoading}>
                        {isLoading ? 'Creating account…' : 'Create account'}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Log in</Link>
                </p>
            </section>
        </main>
    )
}

export default SignupBox
