import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [waiting, setWaiting] = useState(false)

  if (!user) return null

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      // Auth state is cleared by the context even when logout fails.
    } finally {
      navigate('/login', { replace: true })
    }
  }

  const handleReload = async () => {
    setWaiting(true)
    setMessage('')
    try {
      await reloadProfile()
    } catch (error) {
      if (!error.response) {
        setMessage('Cannot reach the server. Please try again.')
      } else {
        setMessage(error.response.data.message)
      }
    } finally {
      setWaiting(false)
    }
  }

  return (
    <main className="card">
      <h1>{user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}</h1>
      <h2>D.P Profile</h2>
      {message && <p className="error" role="alert">{message}</p>}
      <dl>
        <dt>Name</dt><dd>{user.name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Age</dt><dd>{user.age}</dd>
        <dt>Role</dt><dd>{user.role}</dd>
      </dl>
      <button type="button" onClick={handleReload} disabled={waiting}>
        {waiting ? 'Reloading...' : 'Reload profile'}
      </button>
      <button type="button" className="secondary" onClick={handleLogout}>Logout</button>
    </main>
  )
}
