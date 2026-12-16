import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Message from '../components/Message'
import { useAuth } from '../context/useAuth'
import { validateRegistration } from '../utils/validators'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '', age: '' })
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
    const nextErrors = validateRegistration(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setWaiting(true)
    try {
      await register({ ...values, age: Number(values.age) })
      navigate('/login', { state: { success: 'Registration successful. Please log in.' } })
    } catch (error) {
      setMessage(error.response?.data?.message || 'Cannot reach the server. Please try again.')
      const received = error.response?.data?.errors
      setServerErrors(Array.isArray(received) ? received : received ? [received] : [])
    } finally {
      setWaiting(false)
    }
  }

  return (
    <main className="auth-card">
      <p className="eyebrow">D.P BANK</p>
      <h1>Create your account</h1>
      <Message message={message} errors={serverErrors} />
      <form className="form-grid" onSubmit={submit} noValidate>
        <label>Full name
          <input name="name" autoComplete="name" value={values.name} onChange={update} />
        </label>
        {errors.name && <p className="field-error">{errors.name}</p>}
        <label>Email
          <input name="email" type="email" autoComplete="email" value={values.email} onChange={update} />
        </label>
        {errors.email && <p className="field-error">{errors.email}</p>}
        <label>Password
          <input name="password" type="password" autoComplete="new-password" value={values.password} onChange={update} />
        </label>
        {errors.password && <p className="field-error">{errors.password}</p>}
        <label>Age
          <input name="age" type="number" min="18" value={values.age} onChange={update} />
        </label>
        {errors.age && <p className="field-error">{errors.age}</p>}
        <button type="submit" disabled={waiting}>{waiting ? 'Please wait...' : 'Register'}</button>
      </form>
      <p className="auth-foot">Already registered? <Link to="/login">Login</Link></p>
    </main>
  )
}
