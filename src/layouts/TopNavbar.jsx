import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, ChevronDown, LogOut, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import Logo from '../components/Logo'
import ProfileSheet from '../components/ProfileSheet'
import NotificationsPanel from '../components/NotificationsPanel'
import { getInitials } from '../utils/formatters'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/quotes': 'Quote Requests',
  '/my-quotes': 'My Quotes',
  '/settings': 'Settings',
}

export default function TopNavbar() {
  const { user, logout, demoMode } = useAuth()
  const { unreadCount } = useNotifications()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const title = PAGE_TITLES[location.pathname] ?? 'Whippybois'

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-2 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
          <Logo compact />
          <span className="h-5 w-px shrink-0 bg-slate-200" />
          <h1 className="truncate text-sm font-semibold text-slate-900">{title}</h1>
        </div>

        <h1 className="hidden text-base font-semibold text-slate-900 lg:block">{title}</h1>

        {demoMode && (
          <span className="ml-2 hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-600/20 lg:inline-flex">
            Demo
          </span>
        )}

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <div className="relative hidden lg:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search…"
              className="h-10 w-64 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-indigo-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex min-h-11 items-center gap-2 rounded-xl px-1.5 transition hover:bg-slate-100"
              aria-label="Open profile menu"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white shadow-sm shadow-indigo-500/25">
                {getInitials(user?.name || user?.email)}
              </span>
              <span className="hidden text-sm font-medium text-slate-700 lg:block">
                {user?.name || 'User'}
              </span>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 lg:block" />
            </button>

            {isDesktop && (
              <AnimatePresence>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-popover"
                    >
                      <div className="border-b border-slate-100 px-3 py-3">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {user?.name || 'User'}
                        </p>
                        <p className="truncate text-xs text-slate-500">{user?.email}</p>
                        {demoMode && (
                          <span className="mt-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-600/20">
                            Demo Mode
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      <ProfileSheet open={menuOpen && !isDesktop} onClose={() => setMenuOpen(false)} />
    </header>
  )
}
