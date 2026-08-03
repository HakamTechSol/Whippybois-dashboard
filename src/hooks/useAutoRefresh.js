import { useEffect } from 'react'

export function useAutoRefresh(callback, intervalMs = 30000, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const id = setInterval(callback, intervalMs)
    return () => clearInterval(id)
  }, [callback, intervalMs, enabled])
}
