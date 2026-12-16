import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Message from '../components/Message'
import { useAuth } from '../context/useAuth'
import { validateEmail } from '../utils/validators'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(() => {
    const stored = window.sessionStorage.getItem('authMessage')
    if (stored) {
      window.sessionStorage.removeItem('authMessage')
      return stored
    }
    return location.state?.success || ''
  })
  const [messageType, setMessageType] = useState(location.state?.success ? 'success' : 'error')
  const [waiting, setWaiting] = useState(false)

  const update = ({ target: { name, value } }) =>
    setValues((current) => ({ ...current, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setMessageType('error')
    const nextErrors = {}
    const emailError = validateEmail(values.email)
    if (emailError) nextErrors.email = emailError
    if (!values.password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setWaiting(true)
    try {
      await login(values)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
    } finally {
      setWaiting(false)
    }
  }

  return (
    <main className="auth-card">
      <p className="eyebrow">D.P BANK</p>
      <h1>Welcome back</h1>
      <Message message={message} type={messageType} />
      <form className="form-grid" onSubmit={submit} noValidate>
        <label>Email
          <input name="email" type="email" autoComplete="email" value={values.email} onChange={update} />
        </label>
        {errors.email && <p className="field-error">{errors.email}</p>}
        <label>Password
          <input name="password" type="password" autoComplete="current-password" value={values.password} onChange={update} />
        </label>
        {errors.password && <p className="field-error">{errors.password}</p>}
        <button type="submit" disabled={waiting}>{waiting ? 'Please wait...' : 'Login'}</button>
      </form>
      <p className="auth-foot">New to D.P Bank? <Link to="/register">Create an account</Link></p>
    </main>
  )
}
