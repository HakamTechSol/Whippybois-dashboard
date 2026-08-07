import { useEffect } from 'react'
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { X } from 'lucide-react'
import { useMediaQuery } from '../hooks/useMediaQuery'

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

export default function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const dragControls = useDragControls()

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:p-4 lg:items-center">
          <motion.div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            drag={isDesktop ? false : 'y'}
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 96 || info.velocity.y > 600) onClose()
            }}
            initial={isDesktop ? { opacity: 0, y: 16, scale: 0.97 } : { y: '100%' }}
            animate={isDesktop ? { opacity: 1, y: 0, scale: 1 } : { y: 0 }}
            exit={isDesktop ? { opacity: 0, y: 8, scale: 0.98 } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            role="dialog"
            aria-modal="true"
            className={`relative w-full bg-white shadow-popover ${
              isDesktop
                ? `${SIZE_CLASSES[size]} rounded-2xl p-6`
                : 'max-h-[88vh] rounded-t-3xl pb-[env(safe-area-inset-bottom)] sm:max-w-lg sm:rounded-2xl'
            }`}
          >
            {!isDesktop && (
              <div
                className="flex cursor-grab touch-none items-center justify-center py-2.5"
                onPointerDown={(e) => dragControls.start(e)}
                aria-hidden="true"
              >
                <span className="h-1.5 w-10 rounded-full bg-slate-200" />
              </div>
            )}

            <div className="flex items-start justify-between gap-4 px-5 pt-2 sm:px-6 sm:pt-5">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 lg:h-9 lg:w-9"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className={`mt-4 overflow-y-auto overscroll-contain px-5 pb-4 sm:mt-5 sm:px-6 ${
                isDesktop ? 'max-h-[58vh]' : 'max-h-[46vh]'
              }`}
            >
              {children}
            </div>

            {footer && (
              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
