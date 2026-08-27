import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { getToken, isSupabaseConfigured } from '../api/apiClient'
import { getRealtimeClient } from '../lib/realtimeClient'
import { fetchNotifications, markRead } from '../services/notificationService'
import { useAuth } from './AuthContext'

const NotificationsContext = createContext(null)

export function NotificationsProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const channelRef = useRef(null)

  useEffect(() => {
    setNotifications([])
    setLoading(true)

    if (!user?.email || !isSupabaseConfigured) {
      setLoading(false)
      return undefined
    }

    let active = true

    fetchNotifications()
      .then((data) => {
        if (!active) return
        setNotifications(data)
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })

    const client = getRealtimeClient()
    let channel = null
    if (client) {
      const token = getToken()
      if (token) client.realtime.setAuth(token)

      channel = client
        .channel(`notifications:${user.id}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications' },
          (payload) => {
            setNotifications((prev) => [payload.new, ...prev].slice(0, 50))
          },
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'notifications' },
          (payload) => {
            setNotifications((prev) =>
              prev.map((n) => (n.id === payload.new.id ? { ...n, ...payload.new } : n)),
            )
          },
        )
        .subscribe()
      channelRef.current = channel
    }

    return () => {
      active = false
      if (channel) {
        client?.removeChannel(channel)
        channelRef.current = null
      }
    }
  }, [user?.id, user?.email])

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications])

  const adminNewQuoteCount = useMemo(
    () => notifications.filter((n) => !n.read && n.type === 'new_quote_request').length,
    [notifications],
  )

  const userQuoteUpdateCount = useMemo(
    () =>
      notifications.filter((n) =>
        !n.read && ['quote_sent', 'quote_accepted', 'quote_rejected'].includes(n.type),
      ).length,
    [notifications],
  )

  const markAsRead = useCallback(
    async (ids) => {
      const unread = ids.filter((id) => notifications.some((n) => n.id === id && !n.read))
      if (!unread.length) return
      try {
        await markRead(unread)
      } catch {
        // keep local state as-is if marking fails; next fetch will reconcile
      }
      setNotifications((prev) => prev.map((n) => (unread.includes(n.id) ? { ...n, read: true } : n)))
    },
    [notifications],
  )

  const markAllRead = useCallback(() => {
    const ids = notifications.filter((n) => !n.read).map((n) => n.id)
    return markAsRead(ids)
  }, [notifications, markAsRead])

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        loading,
        unreadCount,
        adminNewQuoteCount,
        userQuoteUpdateCount,
        markAllRead,
        markAsRead,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  )
}

// eslint-disable-next-line react/only-export-components
export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error('useNotifications must be used within a NotificationsProvider')
  return ctx
}
