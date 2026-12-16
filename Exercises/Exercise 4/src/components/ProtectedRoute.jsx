import { Navigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { status } = useAuth()

  if (status === 'loading') return <p>Checking session...</p>
  if (status !== 'authenticated') return <Navigate to="/login" replace />
  return children
}
