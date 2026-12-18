import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import * as authApi from '../api/authApi'
import AuthContext from './sessionContext'

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  const clearSession = useCallback(() => {
    setUser(null)
    setStatus('guest')
  }, [])

  useEffect(() => {
    let active = true

    authApi.getMe(true)
      .then(({ data }) => {
        if (active) {
          setUser(data.data)
          setStatus('authenticated')
        }
      })
      .catch(() => {
        if (active) clearSession()
      })

    const handleExpired = () => {
      window.sessionStorage.setItem('authMessage', 'Session expired. Please log in again.')
      clearSession()
      navigate('/login', { replace: true })
    }
    window.addEventListener('auth:session-expired', handleExpired)
    return () => {
      active = false
      window.removeEventListener('auth:session-expired', handleExpired)
    }
  }, [clearSession, navigate])

  const register = useCallback((payload) => authApi.register(payload), [])
  const login = useCallback(async (payload) => {
    const response = await authApi.login(payload)
    setUser(response.data.data)
    setStatus('authenticated')
    return response
  }, [])
  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      clearSession()
    }
  }, [clearSession])
  const reloadProfile = useCallback(async () => {
    const response = await authApi.getMe()
    setUser(response.data.data)
    setStatus('authenticated')
    return response
  }, [])

  const value = useMemo(
    () => ({ user, status, register, login, logout, reloadProfile }),
    [user, status, register, login, logout, reloadProfile],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
