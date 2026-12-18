import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Message from '../components/Message'
import { useAuth } from '../context/useAuth'

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [waiting, setWaiting] = useState(false)
  const isAdmin = user.role === 'ADMIN'

  const handleReload = async () => {
    setWaiting(true)
    setMessage('')
    try {
      await reloadProfile()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
    } finally {
      setWaiting(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      setMessage('Cannot reach the server. Please try again.')
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" to="/dashboard">D.P BANK</Link>
        <nav><Link to="/requests">Requests</Link><button className="button-muted" onClick={handleLogout}>Logout</button></nav>
      </header>
      <section className="panel dashboard-panel">
        <div>
          <p className="eyebrow">ACCOUNT OVERVIEW</p>
          <h1>{isAdmin ? 'Admin Dashboard' : 'Customer Dashboard'}</h1>
        </div>
        <Message message={message} />
        <dl className="profile-grid">
          <dt>Name</dt><dd>{user.name}</dd>
          <dt>Email</dt><dd>{user.email}</dd>
          <dt>Age</dt><dd>{user.age}</dd>
          <dt>Role</dt><dd>{user.role}</dd>
        </dl>
        <div className="button-row">
          <Link className="button-link" to="/requests">View requests</Link>
          {!isAdmin && <Link className="button-link button-muted" to="/requests/new">New loan request</Link>}
          <button type="button" className="button-outline" disabled={waiting} onClick={handleReload}>
            {waiting ? 'Reloading...' : 'Reload profile'}
          </button>
        </div>
      </section>
    </main>
  )
}
