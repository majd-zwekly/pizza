import { Navigate, useLocation } from 'react-router-dom'

function ProtectedRoute({ session, isAuthLoading, children }) {
    const location = useLocation()

    if (isAuthLoading) return null

    if (!session) {
        return <Navigate to="/login" state={{ from: location.pathname }} replace />
    }

    return children
}

export default ProtectedRoute
