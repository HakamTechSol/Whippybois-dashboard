import { motion } from 'framer-motion'

export default function StatCard({ title, value, icon: Icon, iconClass, footnote }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-card transition-shadow duration-200 hover:shadow-card-hover"
    >
      <div className="flex items-center justify-between">
        <p className="truncate text-sm font-medium text-slate-500">{title}</p>
        <div
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 truncate text-2xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-3xl">
        {value}
      </p>
      {footnote && <p className="mt-2 text-xs text-slate-500">{footnote}</p>}
    </motion.div>
  )
}
