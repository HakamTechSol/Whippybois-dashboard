import { createClient } from '@supabase/supabase-js'
import { supabaseUrl, supabaseAnonKey } from '../api/apiClient'

let client = null

/**
 * Lazy singleton supabase-js client used ONLY for Realtime (postgres_changes).
 * Auth is applied explicitly via setAuth() with the dashboard's stored token;
 * REST still goes through the axios clients in apiClient.js.
 */
export function getRealtimeClient() {
  if (!supabaseUrl || !supabaseAnonKey) return null
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return client
}
