import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest, SESSION_EXPIRED_EVENT } from '../api.js'
import { AuthContext } from './authContext.js'

const AUTH_STORAGE_KEY = 'tazkarti.auth'
const EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.'
const MAX_TIMEOUT_MS = 2_147_483_647

function isExpired(user) {
  return Boolean(user?.expiresAt) && new Date(user.expiresAt).getTime() <= Date.now()
}

function readStoredUser() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(AUTH_STORAGE_KEY) || 'null')
    if (isExpired(stored)) {
      sessionStorage.removeItem(AUTH_STORAGE_KEY)
      return null
    }
    return stored
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [sessionMessage, setSessionMessage] = useState('')

  const expireSession = useCallback(() => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
    setUser(null)
    setSessionMessage(EXPIRED_MESSAGE)
  }, [])

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, expireSession)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expireSession)
  }, [expireSession])

  useEffect(() => {
    if (!user?.expiresAt) return undefined
    const remaining = new Date(user.expiresAt).getTime() - Date.now()
    const timer = window.setTimeout(expireSession, Math.min(Math.max(remaining, 0), MAX_TIMEOUT_MS))
    return () => window.clearTimeout(timer)
  }, [user, expireSession])

  const value = useMemo(() => {
    async function authenticate(path, credentials) {
      const result = await apiRequest(path, {
        method: 'POST',
        auth: false,
        body: JSON.stringify(credentials),
      })
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(result))
      setSessionMessage('')
      setUser(result)
      return result
    }

    return {
      user,
      isAuthenticated: Boolean(user?.accessToken),
      roles: user?.roles || [],
      sessionMessage,
      clearSessionMessage: () => setSessionMessage(''),
      login: (credentials) => authenticate('/api/auth/login', credentials),
      register: (credentials) => authenticate('/api/auth/register', credentials),
      logout: () => {
        sessionStorage.removeItem(AUTH_STORAGE_KEY)
        setSessionMessage('')
        setUser(null)
      },
    }
  }, [user, sessionMessage])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
