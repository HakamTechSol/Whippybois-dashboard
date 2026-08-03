import { Loader2 } from 'lucide-react'
import Logo from './Logo'

export default function FullPageLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
      <Logo />
      <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading…
      </div>
    </div>
  )
}
