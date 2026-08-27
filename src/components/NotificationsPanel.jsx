import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, FileText, Inbox, Send, Sparkles, X, XCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { formatRelativeTime } from '../utils/formatters'

const TYPE_CONFIG = {
  new_quote_request: { icon: FileText, cls: 'bg-indigo-50 text-indigo-600' },
  quote_sent: { icon: Send, cls: 'bg-blue-50 text-blue-600' },
  quote_accepted: { icon: Sparkles, cls: 'bg-emerald-50 text-emerald-600' },
  quote_rejected: { icon: XCircle, cls: 'bg-rose-50 text-rose-600' },
}

function NotificationsPanel({ open, onClose }) {
  const { notifications, loading, unreadCount, markAllRead, markAsRead } = useNotifications()
  const { isAdmin } = useAuth()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const navigate = useNavigate()

  const openNotification = (n) => {
    if (!n.read) markAsRead([n.id])
    onClose()
    if (n.quote_id) {
      navigate(isAdmin ? `/quotes/${n.quote_id}` : `/my-quotes/${n.quote_id}`)
    } else {
      navigate(isAdmin ? '/quotes' : '/my-quotes')
    }
  }

  const goToAll = () => {
    onClose()
    navigate(isAdmin ? '/quotes' : '/my-quotes')
  }

  const content = (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Notifications</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {unreadCount > 0 ? `${unreadCount} unread` : 'You are all caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllRead()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-[55vh] overflow-y-auto overscroll-contain">
        {loading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex animate-pulse gap-3">
                <div className="h-9 w-9 shrink-0 rounded-xl bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <Inbox className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">No notifications yet</p>
              <p className="mt-0.5 text-xs text-slate-500">
                New quote activity will appear here.
              </p>
            </div>
          </div>
        ) : (
          <ul>
            {notifications.map((n) => {
              const cfg = TYPE_CONFIG[n.type] ?? { icon: Bell, cls: 'bg-slate-100 text-slate-500' }
              const Icon = cfg.icon
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => openNotification(n)}
                    className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50"
                  >
                    <span
                      className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${cfg.cls}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span
                          className={`truncate text-sm font-semibold ${
                            n.read ? 'text-slate-600' : 'text-slate-900'
                          }`}
                        >
                          {n.title}
                        </span>
                        {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-500" />}
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug text-slate-500">
                        {n.message}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {formatRelativeTime(n.created_at)}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={goToAll}
        className="block w-full border-t border-slate-100 px-5 py-3.5 text-center text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50/50"
      >
        View all {isAdmin ? 'quote requests' : 'my quotes'}
      </button>
    </>
  )

  return (
    <AnimatePresence>
      {open &&
        (isDesktop ? (
          <>
            <div className="fixed inset-0 z-40" onClick={onClose} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 z-50 mt-2 w-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-popover"
              role="dialog"
              aria-label="Notifications"
            >
              {content}
            </motion.div>
          </>
        ) : (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-white shadow-popover"
              style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
              role="dialog"
              aria-modal="true"
              aria-label="Notifications"
            >
              <div className="relative px-6 pt-3">
                <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200" />
                <button
                  type="button"
                  onClick={onClose}
                  className="absolute right-4 top-2 grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {content}
            </motion.div>
          </>
        ))}
    </AnimatePresence>
  )
}

export default NotificationsPanel
