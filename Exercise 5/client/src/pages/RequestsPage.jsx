import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import * as requestApi from '../api/requestApi'
import Loading from '../components/Loading'
import Message from '../components/Message'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/useAuth'

const USER_STATUSES = ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']
const ADMIN_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '—'
}

export default function RequestsPage() {
  const { user } = useAuth()
  const location = useLocation()
  const isAdmin = user.role === 'ADMIN'
  const statuses = isAdmin ? ADMIN_STATUSES : USER_STATUSES
  const [requests, setRequests] = useState([])
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(location.state?.success || '')
  const [messageType, setMessageType] = useState(location.state?.success ? 'success' : 'error')
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let active = true
    async function loadRequests() {
      try {
        const response = isAdmin
          ? await requestApi.getAllRequests()
          : await requestApi.getMyRequests()
        if (active) {
          setRequests(response.data.data)
          setLoadError(false)
        }
      } catch (error) {
        if (active) {
          setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
          setMessageType('error')
          setLoadError(true)
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadRequests()
    return () => { active = false }
  }, [isAdmin])

  const filtered = statusFilter === 'ALL'
    ? requests
    : requests.filter((request) => request.status === statusFilter)

  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" to="/dashboard">D.P BANK</Link>
        <nav><Link to="/dashboard">Dashboard</Link></nav>
      </header>
      <section className="panel">
        <div className="section-heading">
          <div><p className="eyebrow">LOAN WORKFLOW</p><h1>{isAdmin ? 'All requests' : 'My requests'}</h1></div>
          {!isAdmin && <Link className="button-link" to="/requests/new">New request</Link>}
        </div>
        <Message message={message} type={messageType} />
        <label className="filter-control">Filter by status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="ALL">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        {loading ? <Loading /> : loadError ? null : filtered.length === 0 ? <p className="empty-state">No requests yet.</p> : (
          <div className="table-scroll">
            <table>
              <thead><tr>
                <th>Loan type</th>
                <th>Amount</th>
                <th>Tenure</th>
                <th>Status</th>
                <th>Created</th>
                {isAdmin && <th>Requester</th>}
              </tr></thead>
              <tbody>
                {filtered.map((request) => (
                  <tr key={request._id}>
                    <td><Link to={`/requests/${request._id}`}>{request.loanType}</Link></td>
                    <td>{Number(request.amount).toLocaleString()}</td>
                    <td>{request.tenureMonths} months</td>
                    <td><StatusBadge status={request.status} /></td>
                    <td>{formatDate(request.createdAt)}</td>
                    {isAdmin && <td>{request.user?.name} ({request.user?.email})</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
