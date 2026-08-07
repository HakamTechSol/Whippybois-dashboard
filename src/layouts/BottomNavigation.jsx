import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, LayoutDashboard, Settings, UserRound, Users } from 'lucide-react'
import ProfileSheet from '../components/ProfileSheet'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'

const ADMIN_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/quotes', label: 'Quotes', icon: FileText },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
]

// Standard users only see their personal portal — never Users or Settings.
const USER_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/my-quotes', label: 'My Quotes', icon: FileText },
]

export default function BottomNavigation() {
  const [profileOpen, setProfileOpen] = useState(false)
  const { isAdmin } = useAuth()
  const { adminNewQuoteCount, userQuoteUpdateCount } = useNotifications()
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS

  const badgeFor = (to) => {
    if (to === '/quotes' && adminNewQuoteCount > 0) return adminNewQuoteCount
    if (to === '/my-quotes' && userQuoteUpdateCount > 0) return userQuoteUpdateCount
    return null
  }

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Primary"
      >
        <div className="rounded-t-2xl border-t border-slate-200/80 bg-white/90 shadow-[0_-8px_24px_rgb(15_23_42_/_0.08)] backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-md items-stretch">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className="flex flex-1 flex-col items-center justify-center gap-1"
              >
                {({ isActive }) => (
                  <>
                    <span className="relative grid h-7 w-12 place-items-center">
                      {isActive && (
                        <motion.span
                          layoutId="bottom-nav-active"
                          className="absolute inset-0 rounded-full bg-indigo-100"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <Icon
                        className={`relative z-10 h-5 w-5 ${
                          isActive ? 'text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      {badgeFor(to) !== null && (
                        <span className="absolute -right-0.5 -top-1 z-20 grid h-4 min-w-[16px] place-items-center rounded-full bg-indigo-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
                          {badgeFor(to) > 9 ? '9+' : badgeFor(to)}
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-[10px] font-medium leading-none ${
                        isActive ? 'text-indigo-600' : 'text-slate-500'
                      }`}
                    >
                      {label}
                    </span>
                  </>
                )}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="flex flex-1 flex-col items-center justify-center gap-1"
              aria-label="Profile"
            >
              <span className="grid h-7 w-12 place-items-center">
                <UserRound className="h-5 w-5 text-slate-400" />
              </span>
              <span className="text-[10px] font-medium leading-none text-slate-500">
                Profile
              </span>
            </button>
          </div>
        </div>
      </nav>

      <ProfileSheet open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  )
}
