import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useMediaQuery } from '../hooks/useMediaQuery'
import Sidebar from './Sidebar'
import TopNavbar from './TopNavbar'
import Footer from './Footer'
import BottomNavigation from './BottomNavigation'

export default function DashboardLayout() {
  const location = useLocation()
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <TopNavbar />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </div>

      {!isDesktop && <BottomNavigation />}
    </div>
  )
}
