import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, LayoutDashboard, Settings, UserRound } from 'lucide-react'
import ProfileSheet from '../components/ProfileSheet'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/quotes', label: 'Quotes', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function BottomNavigation() {
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Primary"
      >
        <div className="rounded-t-2xl border-t border-slate-200/80 bg-white/90 shadow-[0_-8px_24px_rgb(15_23_42_/_0.08)] backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-md items-stretch">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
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
