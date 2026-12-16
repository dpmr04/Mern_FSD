import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import * as requestApi from '../api/requestApi'
import Message from '../components/Message'
import { LOAN_TYPES, validateRequest } from '../utils/validators'

const EMPTY_REQUEST = { loanType: '', amount: '', tenureMonths: '', purpose: '' }

export default function RequestNewPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState(EMPTY_REQUEST)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [serverErrors, setServerErrors] = useState([])
  const [waiting, setWaiting] = useState(false)

  const update = ({ target: { name, value } }) =>
    setValues((current) => ({ ...current, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setServerErrors([])
    const nextErrors = validateRequest(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setWaiting(true)
    try {
      const response = await requestApi.createRequest({
        loanType: values.loanType,
        amount: Number(values.amount),
        tenureMonths: Number(values.tenureMonths),
        purpose: values.purpose.trim(),
      })
      navigate(`/requests/${response.data.data._id}`, {
        state: { success: 'Draft saved. Submit it when you are ready.' },
      })
    } catch (error) {
      setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
      const received = error.response?.data?.errors
      setServerErrors(Array.isArray(received) ? received : received ? [received] : [])
    } finally {
      setWaiting(false)
    }
  }

  return (
    <main className="page-shell narrow">
      <header className="topbar"><Link className="brand" to="/dashboard">D.P BANK</Link><Link to="/requests">Back to requests</Link></header>
      <section className="panel">
        <p className="eyebrow">NEW APPLICATION</p>
        <h1>Save a draft</h1>
        <Message message={message} errors={serverErrors} />
        <form className="form-grid" onSubmit={submit} noValidate>
          <label>Loan type
            <select name="loanType" value={values.loanType} onChange={update}>
              <option value="">Select a loan type</option>
              {LOAN_TYPES.map((type) => <option value={type} key={type}>{type}</option>)}
            </select>
          </label>
          {errors.loanType && <p className="field-error">{errors.loanType}</p>}
          <label>Amount
            <input name="amount" type="number" min="10000" max="10000000" value={values.amount} onChange={update} />
          </label>
          {errors.amount && <p className="field-error">{errors.amount}</p>}
          <label>Tenure (months)
            <input name="tenureMonths" type="number" min="6" max="360" step="1" value={values.tenureMonths} onChange={update} />
          </label>
          {errors.tenureMonths && <p className="field-error">{errors.tenureMonths}</p>}
          <label>Purpose
            <textarea name="purpose" rows="4" maxLength="200" value={values.purpose} onChange={update} />
          </label>
          {errors.purpose && <p className="field-error">{errors.purpose}</p>}
          <button type="submit" disabled={waiting}>{waiting ? 'Saving...' : 'Save as draft'}</button>
        </form>
      </section>
    </main>
  )
}
