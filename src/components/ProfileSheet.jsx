import { AnimatePresence, motion } from 'framer-motion'
import { LogOut, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/formatters'

export default function ProfileSheet({ open, onClose }) {
  const { user, logout, demoMode } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    onClose()
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <AnimatePresence>
      {open && (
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
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
            role="dialog"
            aria-modal="true"
            aria-label="Profile"
          >
            <div className="px-6 pt-3">
              <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200" />
            </div>

            <div className="p-6">
              <div className="flex items-center gap-3.5">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-lg font-bold text-white shadow-lg shadow-indigo-500/25">
                  {getInitials(user?.name || user?.email)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-slate-900">
                    {user?.name || 'Admin'}
                  </p>
                  <p className="truncate text-sm text-slate-500">{user?.email}</p>
                </div>
              </div>

              {demoMode && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500" />
                  <p className="text-xs font-medium text-amber-700">
                    You are exploring the dashboard in demo mode.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-rose-50 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-[0.98]"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
