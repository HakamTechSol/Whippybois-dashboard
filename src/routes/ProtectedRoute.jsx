import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import FullPageLoader from '../components/FullPageLoader'

export default function ProtectedRoute() {
  const { token, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader />

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
