import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { isFirebaseConfigured } from '../api/apiClient'
import {
  checkIsAdmin,
  mapFirebaseUser,
  signIn as apiSignIn,
  signOutUser,
} from '../api/authApi'
import { auth } from '../lib/firebase'
import { mockAuthUser } from '../services/mockData'
import { STORAGE_KEYS } from '../utils/constants'

const AuthContext = createContext(null)

async function resolveAdminStatus(firebaseUser) {
  try {
    return await checkIsAdmin(firebaseUser)
  } catch {
    return false
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(null)
  const [loading, setLoading] = useState(true)
  const [demoMode, setDemoMode] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  const clearSession = useCallback(() => {
    setTokenState(null)
    setUser(null)
    setDemoMode(false)
    setIsAdmin(false)
    localStorage.removeItem(STORAGE_KEYS.demoUser)
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured) {
      const saved = localStorage.getItem(STORAGE_KEYS.demoUser)
      if (saved) {
        try {
          setUser(JSON.parse(saved))
          setDemoMode(true)
          setIsAdmin(true)
          setTokenState('demo-token')
        } catch {
          clearSession()
        }
      }
      setLoading(false)
      return undefined
    }

    let active = true
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return
      if (!firebaseUser) {
        clearSession()
        setLoading(false)
        return
      }
      setUser(mapFirebaseUser(firebaseUser))
      setTokenState(firebaseUser.uid)
      setIsAdmin(await resolveAdminStatus(firebaseUser))
      if (active) setLoading(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [clearSession])

  const login = useCallback(async (email, password) => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured. Add VITE_FIREBASE_* environment variables to your .env file.',
      )
    }
    const result = await apiSignIn({ email, password })
    setUser(result.user)
    setTokenState(result.user.uid)
    setIsAdmin(await resolveAdminStatus(auth.currentUser))
    return result.user
  }, [])

  const demoLogin = useCallback(() => {
    localStorage.setItem(STORAGE_KEYS.demoUser, JSON.stringify(mockAuthUser))
    setUser(mockAuthUser)
    setDemoMode(true)
    setIsAdmin(true)
    setTokenState('demo-token')
    return mockAuthUser
  }, [])

  const logout = useCallback(async () => {
    if (isFirebaseConfigured && auth?.currentUser) {
      try {
        await signOutUser()
      } catch {
        // ignore sign-out network errors
      }
    }
    clearSession()
  }, [clearSession])

  return (
    <AuthContext.Provider
      value={{ user, token, loading, demoMode, isAdmin, login, demoLogin, logout }}
    >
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
