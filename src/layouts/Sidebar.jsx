import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, LayoutDashboard, LogOut, Settings, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import Logo from '../components/Logo'

const ADMIN_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/quotes', label: 'Quote Requests', icon: FileText },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
]

// Standard users only see their personal portal — never Users or Settings.
const USER_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/my-quotes', label: 'My Quotes', icon: FileText },
]

function SidebarContent() {
  const { logout, user, demoMode, isAdmin } = useAuth()
  const { adminNewQuoteCount, userQuoteUpdateCount } = useNotifications()
  const navigate = useNavigate()
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS

  const badgeFor = (to) => {
    if (to === '/quotes' && adminNewQuoteCount > 0) return adminNewQuoteCount
    if (to === '/my-quotes' && userQuoteUpdateCount > 0) return userQuoteUpdateCount
    return null
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      <div className="flex h-16 shrink-0 items-center border-b border-white/5 px-5">
        <Logo dark />
      </div>

      <div className="px-4 pt-6">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Menu
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-3">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-indigo-500"
                  />
                )}
                <Icon className="h-[18px] w-[18px]" />
                {label}
                {badgeFor(to) !== null && (
                  <span className="ml-auto grid min-w-[20px] place-items-center rounded-full bg-indigo-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {badgeFor(to) > 9 ? '9+' : badgeFor(to)}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/5 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white">
            {user?.name ? user.name.slice(0, 1).toUpperCase() : 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {user?.name || 'User'}
            </p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          {demoMode && (
            <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-400 ring-1 ring-inset ring-amber-400/30">
              Demo
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-rose-400"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Logout
        </button>
      </div>
    </div>
  )
}

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
      <SidebarContent />
    </aside>
  )
}
