import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

function GuestRoute() {

    const { isAuthenticated, loading } = useAuth()

    if (loading) {
        return <p>Loading...</p>
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}

export default GuestRoute