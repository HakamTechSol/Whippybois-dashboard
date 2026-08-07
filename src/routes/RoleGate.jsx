import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Restricts a route to admins only. Standard users are redirected to the
 * dashboard (their personal portal). Admin-only pages (Users, Settings,
 * full Quote Requests) must never render for regular users.
 */
export default function RoleGate({ children }) {
  const { isAdmin, loading } = useAuth()

  if (loading) return null

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
