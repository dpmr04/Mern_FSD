import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import * as requestApi from '../api/requestApi'
import ConfirmInline from '../components/ConfirmInline'
import Loading from '../components/Loading'
import Message from '../components/Message'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/useAuth'
import { LOAN_TYPES, validateRequest } from '../utils/validators'

const EDIT_FIELDS = ['loanType', 'amount', 'tenureMonths', 'purpose']

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—'
}

function formValues(request) {
  return {
    loanType: request.loanType,
    amount: String(request.amount),
    tenureMonths: String(request.tenureMonths),
    purpose: request.purpose,
  }
}

export default function RequestDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadedId, setLoadedId] = useState(null)
  const [message, setMessage] = useState(location.state?.success || '')
  const [messageType, setMessageType] = useState(location.state?.success ? 'success' : 'error')
  const [serverErrors, setServerErrors] = useState([])
  const [actions, setActions] = useState({})
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState({ loanType: '', amount: '', tenureMonths: '', purpose: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [remarks, setRemarks] = useState('')

  const fetchRequest = useCallback(async () => {
    try {
      const response = await requestApi.getRequest(id)
      setRequest(response.data.data)
    } catch (error) {
      setRequest(null)
      setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
      setServerErrors([])
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    let active = true
    requestApi.getRequest(id)
      .then((response) => {
        if (active) setRequest(response.data.data)
      })
      .catch((error) => {
        if (active) {
          setRequest(null)
          setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
          setServerErrors([])
          setMessageType('error')
        }
      })
      .finally(() => {
        if (active) {
          setLoadedId(id)
          setLoading(false)
        }
      })
    return () => { active = false }
  }, [id])

  const performAction = async (key, action, redirectAfter = false) => {
    if (actions[key] === 'running') return
    setActions((current) => ({ ...current, [key]: 'running' }))
    try {
      const response = await action()
      const successMessage = response.data.message
      if (redirectAfter) {
        navigate('/requests', { replace: true, state: { success: successMessage } })
        return
      }
      setMessage(successMessage)
      setServerErrors([])
      setMessageType('success')
      setEditing(false)
      await fetchRequest()
      setActions((current) => ({ ...current, [key]: 'done' }))
    } catch (error) {
      setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
      const received = error.response?.data?.errors
      setServerErrors(Array.isArray(received) ? received : received ? [received] : [])
      setMessageType('error')
      setActions((current) => ({ ...current, [key]: 'failed' }))
      if (error.response?.status === 404) {
        setRequest(null)
      } else if (error.response?.status === 409) {
        await fetchRequest()
      }
    } finally {
      setActions((current) => ({ ...current, [key]: current[key] === 'running' ? 'done' : current[key] }))
    }
  }

  const updateValue = ({ target: { name, value } }) =>
    setValues((current) => ({ ...current, [name]: value }))

  const beginEdit = () => {
    setValues(formValues(request))
    setFieldErrors({})
    setEditing(true)
  }

  const saveEdit = async (event) => {
    event.preventDefault()
    const errors = validateRequest(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    const payload = {
      loanType: values.loanType,
      amount: Number(values.amount),
      tenureMonths: Number(values.tenureMonths),
      purpose: values.purpose.trim(),
    }
    if (Object.keys(payload).some((key) => !EDIT_FIELDS.includes(key))) return
    await performAction('edit', () => requestApi.updateRequest(id, payload))
  }

  const rejectWithRemarks = () => {
    if (!remarks.trim()) {
      setMessage('Remarks are required when rejecting a request')
      setMessageType('error')
      return Promise.resolve()
    }
    return performAction('reject', () =>
      requestApi.decideRequest(id, { status: 'REJECTED', remarks }))
  }

  if (loading || loadedId !== id || (request && String(request._id) !== id)) {
    return <main className="page-shell"><Loading>Loading request...</Loading></main>
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" to="/dashboard">D.P BANK</Link>
        <nav><Link to="/requests">All requests</Link><Link to="/dashboard">Dashboard</Link></nav>
      </header>
      <section className="panel">
        {request ? (
          <>
            <div className="section-heading">
              <div>
                <p className="eyebrow">REQUEST DETAILS</p>
                <h1>{request.loanType} loan</h1>
              </div>
              <StatusBadge status={request.status} />
            </div>
            <Message message={message} errors={serverErrors} type={messageType} />
            <dl className="detail-grid">
              {request.user && <><dt>Requester</dt><dd>{request.user.name} ({request.user.email})</dd></>}
              <dt>Loan type</dt><dd>{request.loanType}</dd>
              <dt>Amount</dt><dd>{Number(request.amount).toLocaleString()}</dd>
              <dt>Tenure</dt><dd>{request.tenureMonths} months</dd>
              <dt>Purpose</dt><dd>{request.purpose}</dd>
              <dt>Status</dt><dd><StatusBadge status={request.status} /></dd>
              <dt>Created</dt><dd>{formatDate(request.createdAt)}</dd>
              <dt>Submitted</dt><dd>{formatDate(request.submittedAt)}</dd>
              {request.reviewedBy && <><dt>Reviewed by</dt><dd>{request.reviewedBy.name}</dd></>}
              <dt>Reviewed at</dt><dd>{formatDate(request.reviewedAt)}</dd>
              <dt>Remarks</dt><dd>{request.remarks || '—'}</dd>
            </dl>

            {editing && request.status === 'DRAFT' ? (
              <form className="form-grid edit-form" onSubmit={saveEdit} noValidate>
                <h2>Edit draft</h2>
                <label>Loan type
                  <select name="loanType" value={values.loanType} onChange={updateValue}>
                    {LOAN_TYPES.map((type) => <option value={type} key={type}>{type}</option>)}
                  </select>
                </label>
                {fieldErrors.loanType && <p className="field-error">{fieldErrors.loanType}</p>}
                <label>Amount
                  <input name="amount" type="number" min="10000" max="10000000" value={values.amount} onChange={updateValue} />
                </label>
                {fieldErrors.amount && <p className="field-error">{fieldErrors.amount}</p>}
                <label>Tenure (months)
                  <input name="tenureMonths" type="number" min="6" max="360" step="1" value={values.tenureMonths} onChange={updateValue} />
                </label>
                {fieldErrors.tenureMonths && <p className="field-error">{fieldErrors.tenureMonths}</p>}
                <label>Purpose
                  <textarea name="purpose" rows="4" maxLength="200" value={values.purpose} onChange={updateValue} />
                </label>
                {fieldErrors.purpose && <p className="field-error">{fieldErrors.purpose}</p>}
                <div className="button-row">
                  <button type="submit" disabled={actions.edit === 'running'}>
                    {actions.edit === 'running' ? 'Saving...' : 'Save changes'}
                  </button>
                  <button type="button" className="button-muted" onClick={() => setEditing(false)}>Stop editing</button>
                </div>
              </form>
            ) : null}

            {user.role === 'ADMIN' && request.status === 'PENDING' && (
              <div className="review-box">
                <label>Remarks (required when rejecting, maximum 300 characters)
                  <textarea rows="3" maxLength="300" value={remarks} onChange={(event) => setRemarks(event.target.value)} />
                </label>
              </div>
            )}

            <div className="button-row actions">
              {user.role === 'USER' && request.status === 'DRAFT' && !editing && (
                <>
                  <button type="button" className="button-outline" onClick={beginEdit}>Edit</button>
                  <ConfirmInline
                    label="Submit"
                    prompt="After submitting you cannot edit. Continue?"
                    disabled={actions.submit === 'running'}
                    running={actions.submit === 'running'}
                    onConfirm={() => performAction('submit', () => requestApi.submitRequest(id))}
                  />
                  <ConfirmInline
                    label="Discard"
                    prompt="Discard this draft?"
                    className="button-danger"
                    disabled={actions.discard === 'running'}
                    running={actions.discard === 'running'}
                    onConfirm={() => performAction('discard', () => requestApi.discardRequest(id), true)}
                  />
                </>
              )}
              {user.role === 'USER' && request.status === 'PENDING' && (
                <ConfirmInline
                  label="Cancel request"
                  prompt="Cancel this submitted request?"
                  className="button-danger"
                  disabled={actions.cancel === 'running'}
                  running={actions.cancel === 'running'}
                  onConfirm={() => performAction('cancel', () => requestApi.cancelRequest(id))}
                />
              )}
              {user.role === 'ADMIN' && request.status === 'PENDING' && (
                <>
                  <ConfirmInline
                    label="Approve"
                    prompt="Approve this request?"
                    disabled={actions.approve === 'running'}
                    running={actions.approve === 'running'}
                    onConfirm={() => {
                      const payload = { status: 'APPROVED' }
                      if (remarks.trim()) payload.remarks = remarks.trim()
                      return performAction('approve', () => requestApi.decideRequest(id, payload))
                    }}
                  />
                  <ConfirmInline
                    label="Reject"
                    prompt="Reject this request?"
                    className="button-danger"
                    disabled={actions.reject === 'running'}
                    running={actions.reject === 'running'}
                    onConfirm={rejectWithRemarks}
                  />
                </>
              )}
              {!request && null}
            </div>
          </>
        ) : (
          <>
            <Message message={message || 'Request not found'} />
            <p><Link to="/requests">Back to requests</Link></p>
          </>
        )}
      </section>
    </main>
  )
}
