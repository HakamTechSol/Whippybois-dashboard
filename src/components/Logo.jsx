import { useAuth } from '../context/AuthContext'

const SIZES = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16 sm:h-20 sm:w-20',
}

export default function Logo({ dark = false, compact = false, size = 'md', className = '' }) {
  const { isAdmin } = useAuth()
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src="/logo.png"
        alt="Whippybois"
        className={`${SIZES[size]} shrink-0 object-contain drop-shadow-sm`}
      />
      {!compact && (
        <div className="leading-tight">
          <p className={`text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
            Whippybois
          </p>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
            {isAdmin ? 'Admin' : 'Portal'}
          </p>
        </div>
      )}
    </div>
  )
}
