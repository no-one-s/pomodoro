import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'

function LoginBox() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    async function handleSubmit(event) {
        event.preventDefault()
        setErrorMessage('')

        if (!event.currentTarget.checkValidity()) {
            event.currentTarget.reportValidity()
            return
        }

        setIsLoading(true)
        try {
            await login(email.trim(), password)
            navigate('/', { replace: true })
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Unable to log in. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="login-title">
                <Link className="auth-brand" to="/">Pomodoro</Link>
                <p className="auth-eyebrow">Welcome back</p>
                <h1 id="login-title">Log in to your account</h1>
                <p className="auth-description">Sign in to continue to your focus space.</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="auth-field" htmlFor="login-email">
                        Email
                        <input
                            id="login-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value)
                                setErrorMessage('')
                            }}
                            disabled={isLoading}
                        />
                    </label>

                    <label className="auth-field" htmlFor="login-password">
                        Password
                        <span className="auth-password-control">
                            <input
                                id="login-password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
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

                    {errorMessage && <p className="auth-message error" role="alert">{errorMessage}</p>}

                    <button className="auth-submit" type="submit" disabled={isLoading}>
                        {isLoading ? 'Logging in…' : 'Log in'}
                    </button>
                </form>

                <p className="auth-switch">
                    Don’t have an account? <Link to="/signup">Sign up</Link>
                </p>
            </section>
        </main>
    )
}

export default LoginBox
