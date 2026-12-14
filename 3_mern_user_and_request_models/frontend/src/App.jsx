import { useEffect, useState } from 'react'
import './App.css'

const api = async (path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  let payload = {}
  try {
    payload = await response.json()
  } catch {
    payload = { success: false, message: 'Unexpected server response' }
  }
  if (!response.ok) throw { ...payload, status: response.status }
  return payload
}

const money = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

function StatusBadge({ status }) {
  return <span className={`status status-${status?.toLowerCase()}`}>{status}</span>
}

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', age: 18 })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = mode === 'register'
        ? form
        : { email: form.email, password: form.password }
      const result = await api(`/api/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
      onLogin(result.data)
    } catch (err) {
      setError(err.message || 'Unable to continue')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <div className="brand-mark">T</div>
        <p className="eyebrow">T.I.M.E. Banking</p>
        <h1>Loan management<br />made simple.</h1>
        <p>Apply securely, track every decision, and manage customer requests in one place.</p>
      </section>
      <section className="auth-card">
        <div className="auth-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
        </div>
        <h2>{mode === 'login' ? 'Welcome back' : 'Create an account'}</h2>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
              <label>Age<input type="number" min="18" value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} required /></label>
            </>
          )}
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <button className="primary wide" type="submit" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? 'Login securely' : 'Create account'}</button>
        </form>
      </section>
    </main>
  )
}

function RequestForm({ request, onSaved, onCancel }) {
  const [form, setForm] = useState({
    loanType: request?.loanType || 'HOME',
    amount: request?.amount || 250000,
    tenureMonths: request?.tenureMonths || 60,
    purpose: request?.purpose || '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const payload = request
        ? await api(`/api/requests/${request._id}`, { method: 'PATCH', body: JSON.stringify(form) })
        : await api('/api/requests', { method: 'POST', body: JSON.stringify(form) })
      onSaved(payload)
    } catch (err) {
      setError(err.message || 'Unable to save request')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="request-form" onSubmit={submit}>
      {error && <div className="alert">{error}</div>}
      <label>Loan type
        <select value={form.loanType} onChange={(e) => setForm({ ...form, loanType: e.target.value })}>
          <option>HOME</option><option>PERSONAL</option><option>EDUCATION</option><option>VEHICLE</option>
        </select>
      </label>
      <label>Amount (INR)<input type="number" min="10000" max="10000000" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} required /></label>
      <label>Tenure (months)<input type="number" min="6" max="360" value={form.tenureMonths} onChange={(e) => setForm({ ...form, tenureMonths: Number(e.target.value) })} required /></label>
      <label>Purpose<textarea minLength="10" maxLength="200" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required /></label>
      <div className="form-actions">
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
        <button className="primary" type="submit" disabled={busy}>{busy ? 'Saving...' : request ? 'Save changes' : 'Submit request'}</button>
      </div>
    </form>
  )
}

function RequestTable({ requests, isAdmin, onAction, onView }) {
  if (!requests.length) return <div className="empty-state"><strong>No loan requests found</strong><span>Requests will appear here.</span></div>
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Request</th>{isAdmin && <th>Applicant</th>}<th>Loan type</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request._id}>
              <td><button className="link" onClick={() => onView(request)}>{request._id.slice(-8).toUpperCase()}</button></td>
              {isAdmin && <td>{typeof request.user === 'object' ? request.user?.name || request.user?.email : 'Customer'}</td>}
              <td>{request.loanType}</td>
              <td>{money(request.amount)}</td>
              <td><StatusBadge status={request.status} /></td>
              <td>
                <div className="row-actions">
                  {!isAdmin && request.status === 'PENDING' && <>
                    <button className="secondary" onClick={() => onAction('edit', request)}>Edit</button>
                    <button className="danger" onClick={() => onAction('cancel', request)}>Cancel</button>
                  </>}
                  {isAdmin && request.status === 'PENDING' && <>
                    <button className="approve" onClick={() => onAction('approve', request)}>Approve</button>
                    <button className="danger" onClick={() => onAction('reject', request)}>Reject</button>
                  </>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal"><header><h2>{title}</h2><button className="icon-button" onClick={onClose}>×</button></header>{children}</section>
    </div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [view, setView] = useState('requests')
  const [requests, setRequests] = useState([])
  const [users, setUsers] = useState([])
  const [modal, setModal] = useState(null)
  const [decision, setDecision] = useState({ status: '', remarks: '' })
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const loadRequests = async () => {
    const path = user?.role === 'ADMIN' ? '/api/requests' : '/api/requests/my'
    const result = await api(path)
    setRequests(result.data)
  }

  const loadUsers = async () => {
    const result = await api('/api/users')
    setUsers(result.data)
  }

  useEffect(() => {
    api('/api/auth/me').then((result) => setUser(result.data)).catch(() => setUser(null))
  }, [])

  useEffect(() => {
    if (!user) return
    if (view === 'requests') {
      api(user.role === 'ADMIN' ? '/api/requests' : '/api/requests/my')
        .then((result) => setRequests(result.data))
        .catch((err) => setError(err.message))
    }
    if (view === 'users') {
      api('/api/users')
        .then((result) => setUsers(result.data))
        .catch((err) => setError(err.message))
    }
  }, [view, user])

  const logout = async () => {
    await api('/api/auth/logout', { method: 'POST', body: '{}' })
    setUser(null)
  }

  const handleRequestSaved = () => {
    setModal(null)
    setNotice('Request saved successfully')
    loadRequests()
  }

  const handleAction = async (action, request) => {
    setError('')
    if (action === 'edit') {
      setModal({ type: 'edit', request })
      return
    }
    if (action === 'cancel') {
      if (!window.confirm('Cancel this loan request?')) return
      try {
        await api(`/api/requests/${request._id}/cancel`, { method: 'PATCH', body: '{}' })
        setNotice('Request cancelled successfully')
        loadRequests()
      } catch (err) { setError(err.message) }
    }
    if (action === 'approve' || action === 'reject') {
      setDecision({ status: action === 'approve' ? 'APPROVED' : 'REJECTED', remarks: '' })
      setModal({ type: 'decision', request })
    }
  }

  const submitDecision = async () => {
    try {
      await api(`/api/requests/${modal.request._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify(decision),
      })
      setNotice(decision.status === 'APPROVED' ? 'Request approved successfully' : 'Request rejected successfully')
      setModal(null)
      loadRequests()
    } catch (err) { setError(err.message) }
  }

  const deleteUser = async (selected) => {
    if (!window.confirm(`Delete ${selected.name} and all their requests?`)) return
    try {
      const result = await api(`/api/users/${selected._id}`, { method: 'DELETE' })
      setNotice(`${result.message} (${result.deletedRequests} requests removed)`)
      loadUsers()
    } catch (err) { setError(err.message) }
  }

  if (!user) return <AuthPage onLogin={(loggedIn) => setUser(loggedIn)} />

  const isAdmin = user.role === 'ADMIN'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><div className="brand-mark small">T</div><span>T.I.M.E. Bank</span></div>
        <nav>
          <button className={view === 'requests' ? 'active' : ''} onClick={() => setView('requests')}>Loan requests</button>
          {isAdmin && <button className={view === 'users' ? 'active' : ''} onClick={() => setView('users')}>Customers</button>}
        </nav>
        <div className="profile"><div className="avatar">{user.name?.charAt(0).toUpperCase()}</div><div><strong>{user.name}</strong><span>{user.role}</span></div><button onClick={logout} title="Logout">↪</button></div>
      </aside>
      <main className="content">
        <header className="topbar"><div><p className="eyebrow">Loan portal</p><h1>{view === 'users' ? 'Customers' : 'Loan requests'}</h1></div>{!isAdmin && view === 'requests' && <button className="primary" onClick={() => setModal({ type: 'create' })}>+ New request</button>}</header>
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}>×</button></div>}
        {error && <div className="alert">{error}</div>}
        {view === 'requests' && <RequestTable requests={requests} isAdmin={isAdmin} onAction={handleAction} onView={(request) => setModal({ type: 'view', request })} />}
        {view === 'users' && (
          <div className="table-wrap">
            <table><thead><tr><th>Name</th><th>Email</th><th>Age</th><th>Role</th><th>Action</th></tr></thead>
              <tbody>{users.map((selected) => <tr key={selected._id}><td><strong>{selected.name}</strong></td><td>{selected.email}</td><td>{selected.age}</td><td><StatusBadge status={selected.role} /></td><td>{selected.role !== 'ADMIN' ? <button className="danger" onClick={() => deleteUser(selected)}>Delete</button> : <span className="muted">Protected</span>}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </main>
      {modal?.type === 'create' && <Modal title="New loan request" onClose={() => setModal(null)}><RequestForm onSaved={handleRequestSaved} onCancel={() => setModal(null)} /></Modal>}
      {modal?.type === 'edit' && <Modal title="Edit loan request" onClose={() => setModal(null)}><RequestForm request={modal.request} onSaved={handleRequestSaved} onCancel={() => setModal(null)} /></Modal>}
      {modal?.type === 'decision' && (
        <Modal title={decision.status === 'APPROVED' ? 'Approve request' : 'Reject request'} onClose={() => setModal(null)}>
          {decision.status === 'REJECTED' && <label>Remarks<textarea value={decision.remarks} onChange={(e) => setDecision({ ...decision, remarks: e.target.value })} required /></label>}
          <div className="form-actions"><button className="secondary" onClick={() => setModal(null)}>Cancel</button><button className={decision.status === 'APPROVED' ? 'approve' : 'danger'} onClick={submitDecision}>Confirm</button></div>
        </Modal>
      )}
      {modal?.type === 'view' && (
        <Modal title={`Request ${modal.request._id.slice(-8).toUpperCase()}`} onClose={() => setModal(null)}>
          <div className="detail-grid">
            <div><span>Loan type</span><strong>{modal.request.loanType}</strong></div>
            <div><span>Amount</span><strong>{money(modal.request.amount)}</strong></div>
            <div><span>Tenure</span><strong>{modal.request.tenureMonths} months</strong></div>
            <div><span>Status</span><StatusBadge status={modal.request.status} /></div>
            <div className="detail-wide"><span>Purpose</span><strong>{modal.request.purpose}</strong></div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default App
