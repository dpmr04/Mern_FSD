import { Navigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export default function PublicOnlyRoute({ children }) {
  const { status } = useAuth()

  if (status === 'loading') return <p>Checking session...</p>
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />
  return children
}
