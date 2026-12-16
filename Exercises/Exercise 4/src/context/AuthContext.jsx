import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getMe, login as loginRequest, logout as logoutRequest, register as registerRequest } from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  const clearSession = useCallback(() => {
    setUser(null)
    setStatus('guest')
  }, [])

  useEffect(() => {
    let active = true

    async function restoreSession() {
      try {
        const response = await getMe(true)
        if (active) {
          setUser(response.data.data)
          setStatus('authenticated')
        }
      } catch (error) {
        if (active && error.response?.status === 401) {
          clearSession()
        } else if (active) {
          clearSession()
        }
      }
    }

    restoreSession()

    const handleSessionExpired = () => {
      clearSession()
      window.sessionStorage.setItem('authMessage', 'Session expired. Please log in again.')
      window.location.assign('/login')
    }

    window.addEventListener('auth:session-expired', handleSessionExpired)
    return () => {
      active = false
      window.removeEventListener('auth:session-expired', handleSessionExpired)
    }
  }, [clearSession])

  const register = useCallback((payload) => registerRequest(payload), [])

  const login = useCallback(async (payload) => {
    const response = await loginRequest(payload)
    setUser(response.data.data)
    setStatus('authenticated')
    return response
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } finally {
      clearSession()
    }
  }, [clearSession])

  const reloadProfile = useCallback(async () => {
    const response = await getMe()
    setUser(response.data.data)
    setStatus('authenticated')
    return response
  }, [])

  return (
    <AuthContext.Provider value={{ user, status, register, login, logout, reloadProfile, clearSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
