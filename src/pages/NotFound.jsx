import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import Logo from '../components/Logo'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <Logo />
      <div className="mt-10 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Compass className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-6xl font-bold tracking-tight text-slate-900">404</h1>
        <p className="mt-3 text-lg font-medium text-slate-700">Page not found</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to="/dashboard"
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
