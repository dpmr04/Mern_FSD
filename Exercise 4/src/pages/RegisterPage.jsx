import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { validateRegister } from '../utils/validators'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '', age: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [message, setMessage] = useState('')
  const [waiting, setWaiting] = useState(false)

  const update = ({ target: { name, value } }) =>
    setValues((current) => ({ ...current, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    const errors = validateRegister(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    setWaiting(true)
    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
        age: Number(values.age),
      })
      navigate('/login', { state: { success: 'Registration successful. Please log in.' } })
    } catch (error) {
      if (!error.response) {
        setMessage('Cannot reach the server. Please try again.')
      } else {
        const data = error.response.data
        const items = Array.isArray(data.errors)
          ? data.errors
          : data.errors
            ? [data.errors]
            : []
        setMessage([data.message, ...items].filter(Boolean).join(' '))
      }
    } finally {
      setWaiting(false)
    }
  }

  return (
    <main className="card">
      <h1>D.P Register</h1>
      {message && <p className="error" role="alert">{message}</p>}
      <form onSubmit={submit} noValidate>
        <label>Name<input name="name" value={values.name} onChange={update} /></label>
        {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
        <label>Email<input name="email" type="email" value={values.email} onChange={update} /></label>
        {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
        <label>Password<input name="password" type="password" value={values.password} onChange={update} /></label>
        {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        <label>Age<input name="age" type="number" min="18" value={values.age} onChange={update} /></label>
        {fieldErrors.age && <p className="field-error">{fieldErrors.age}</p>}
        <button type="submit" disabled={waiting}>{waiting ? 'Please wait...' : 'Register'}</button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </main>
  )
}
