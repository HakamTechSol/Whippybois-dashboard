import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { isFirebaseConfigured } from '../api/apiClient'
import { subscribeNotifications } from '../api/notificationsApi'
import { fetchNotifications, markRead } from '../services/notificationService'
import { useAuth } from './AuthContext'

const NotificationsContext = createContext(null)

export function NotificationsProvider({ children }) {
  const { user, isAdmin, demoMode } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setNotifications([])
    setLoading(true)

    if (!user?.email || !isFirebaseConfigured || demoMode) {
      setLoading(false)
      return undefined
    }

    let active = true

    const unsubscribe = subscribeNotifications(
      user,
      { isAdmin },
      (items) => {
        if (!active) return
        setNotifications(items)
        setLoading(false)
      },
      () => {
        if (!active) return
        fetchNotifications(user, { isAdmin })
          .then((items) => {
            if (active) setNotifications(items)
          })
          .catch(() => {})
          .finally(() => {
            if (active) setLoading(false)
          })
      },
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [user, isAdmin, demoMode])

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
      setNotifications((prev) => prev.map((n) => (unread.includes(n.id) ? { ...n, read: true } : n)))
      try {
        await markRead(unread, { user, isAdmin })
      } catch {
        // keep optimistic state; next snapshot will reconcile
      }
    },
    [notifications, user, isAdmin],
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
