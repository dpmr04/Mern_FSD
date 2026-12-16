import { Navigate } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function RoleRoute({ role, children }) {
  const { user } = useAuth()
  if (user?.role !== role) return <Navigate to="/not-allowed" replace />
  return children
}
