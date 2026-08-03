import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getToken, isSupabaseConfigured, setToken } from '../api/apiClient'
import { getSessionUser, signIn as apiSignIn, signOut as apiSignOut } from '../api/authApi'
import { mockAuthUser } from '../services/mockData'
import { STORAGE_KEYS } from '../utils/constants'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(() => getToken())
  const [loading, setLoading] = useState(true)
  const [demoMode, setDemoMode] = useState(false)

  const clearSession = useCallback(() => {
    setToken(null)
    setTokenState(null)
    setUser(null)
    setDemoMode(false)
    localStorage.removeItem(STORAGE_KEYS.demoUser)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => clearSession()
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [clearSession])

  useEffect(() => {
    async function restoreSession() {
      if (!isSupabaseConfigured) {
        const saved = localStorage.getItem(STORAGE_KEYS.demoUser)
        if (saved) {
          try {
            setUser(JSON.parse(saved))
            setDemoMode(true)
            setTokenState('demo-token')
          } catch {
            clearSession()
          }
        }
        setLoading(false)
        return
      }

      if (!getToken()) {
        setLoading(false)
        return
      }

      try {
        const data = await getSessionUser()
        setUser({
          id: data.id,
          email: data.email,
          role: data.role ?? 'authenticated',
          name: data.user_metadata?.full_name || data.email,
        })
      } catch {
        clearSession()
      }
      setLoading(false)
    }

    restoreSession()
  }, [clearSession])

  const login = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) {
      throw new Error(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
      )
    }
    const result = await apiSignIn({ email, password })
    if (!result.token) throw new Error('Invalid credentials.')
    setToken(result.token)
    setTokenState(result.token)
    setUser(result.user)
    return result.user
  }, [])

  const demoLogin = useCallback(() => {
    localStorage.setItem(STORAGE_KEYS.demoUser, JSON.stringify(mockAuthUser))
    setUser(mockAuthUser)
    setDemoMode(true)
    setTokenState('demo-token')
    return mockAuthUser
  }, [])

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && getToken()) {
      try {
        await apiSignOut()
      } catch {
        // ignore signout network errors
      }
    }
    clearSession()
  }, [clearSession])

  return (
    <AuthContext.Provider value={{ user, token, loading, demoMode, login, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
