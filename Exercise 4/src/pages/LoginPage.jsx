import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { validateEmail } from '../utils/validators'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [message, setMessage] = useState(() => {
    const stored = window.sessionStorage.getItem('authMessage')
    return stored || location.state?.success || ''
  })
  const [waiting, setWaiting] = useState(false)

  useEffect(() => {
    window.sessionStorage.removeItem('authMessage')
  }, [])

  const update = ({ target: { name, value } }) =>
    setValues((current) => ({ ...current, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    const errors = {}
    const emailError = validateEmail(values.email)
    if (emailError) errors.email = emailError
    if (!values.password) errors.password = 'Password is required.'
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    setWaiting(true)
    try {
      await login(values)
      navigate('/dashboard', { replace: true })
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
      <h1>D.P Login</h1>
      {message && <p className={location.state?.success ? 'success' : 'error'} role="alert">{message}</p>}
      <form onSubmit={submit} noValidate>
        <label>Email<input name="email" type="email" value={values.email} onChange={update} /></label>
        {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
        <label>Password<input name="password" type="password" value={values.password} onChange={update} /></label>
        {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        <button type="submit" disabled={waiting}>{waiting ? 'Please wait...' : 'Login'}</button>
      </form>
      <p>Need an account? <Link to="/register">Register</Link></p>
    </main>
  )
}
