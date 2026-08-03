import axios from 'axios'
import { STORAGE_KEYS } from '../utils/constants'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '')
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export function getToken() {
  return localStorage.getItem(STORAGE_KEYS.token)
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.token, token)
  } else {
    localStorage.removeItem(STORAGE_KEYS.token)
  }
}

const baseHeaders = () => ({
  apikey: supabaseAnonKey,
  Authorization: `Bearer ${getToken()}`,
  'Content-Type': 'application/json',
})

export const authClient = axios.create({
  baseURL: isSupabaseConfigured ? `${supabaseUrl}/auth/v1` : '/auth/v1',
})

authClient.interceptors.request.use((config) => {
  config.headers.apikey = supabaseAnonKey
  config.headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const restClient = axios.create({
  baseURL: isSupabaseConfigured ? `${supabaseUrl}/rest/v1` : '/rest/v1',
})

restClient.interceptors.request.use((config) => {
  config.headers.apikey = supabaseAnonKey
  config.headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

restClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setToken(null)
      window.dispatchEvent(new Event('auth:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const msg =
    error?.response?.data?.msg ||
    error?.response?.data?.error_description ||
    error?.response?.data?.message ||
    error?.message
  if (typeof msg === 'string' && msg.trim()) return msg
  return fallback
}

export { supabaseUrl, supabaseAnonKey, baseHeaders }
