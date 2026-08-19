import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../api/apiClient'
import Spinner from '../components/Spinner'
import { getSupabaseAuthClient } from '../lib/supabaseAuthClient'

export default function Login() {
  const { token, login, demoLogin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [demoing, setDemoing] = useState(false)
  const [resetMode, setResetMode] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [resetSubmitting, setResetSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()
  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
    reset: resetResetForm,
  } = useForm()

  const from = location.state?.from?.pathname || '/dashboard'
  const resetRedirectTo = new URL('reset-password', window.location.origin + import.meta.env.BASE_URL).toString()

  if (token) return <Navigate to="/dashboard" replace />

  const onLogin = handleSubmit(async (values) => {
    setSubmitting(true)
    try {
      await login(values.email, values.password)
      toast.success('Welcome back!')
      navigate(from, { replace: true })
    } catch (err) {
      const message =
        err?.response?.data?.msg || err?.response?.data?.error_description || err?.message
      toast.error(typeof message === 'string' ? message : 'Login failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  })

  const onDemo = async () => {
    setDemoing(true)
    try {
      demoLogin()
      toast.success('Exploring the dashboard with demo data')
      navigate(from, { replace: true })
    } finally {
      setDemoing(false)
    }
  }

  const onResetPassword = handleResetSubmit(async (values) => {
    setResetSubmitting(true)
    try {
      const supabase = getSupabaseAuthClient()
      if (!supabase) {
        throw new Error(
          'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
        )
      }

      const { error } = await supabase.auth.resetPasswordForEmail(values.resetEmail, {
        redirectTo: resetRedirectTo,
      })

      if (error) throw error

      setResetSent(true)
      resetResetForm()
    } catch (err) {
      const message = err?.message || 'Unable to send reset link. Please try again.'
      toast.error(typeof message === 'string' ? message : 'Unable to send reset link.')
    } finally {
      setResetSubmitting(false)
    }
  })

  const showLoginMode = () => {
    setResetMode(false)
    setResetSent(false)
  }

  const inputClass =
    'h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-12 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-fuchsia-200/40 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-200/30 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative w-full max-w-md"
      >
        <div className="rounded-3xl border border-slate-200/70 bg-white p-8 shadow-card sm:p-10">
          <div className="flex flex-col items-center text-center">
            <motion.img
              src="/logo.png"
              alt="Whippybois"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.12, type: 'spring', stiffness: 220, damping: 20 }}
              className="h-20 w-20 object-contain drop-shadow-md sm:h-24 sm:w-24"
            />
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {resetMode ? 'Reset password' : 'Welcome back'}
            </h1>
            <p className="mt-2 max-w-xs text-sm text-slate-500">
              {resetMode
                ? 'Enter your email and we will send you a password reset link.'
                : 'Sign in to your Whippybois account.'}
            </p>
          </div>

          {!isSupabaseConfigured && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p className="text-xs leading-relaxed text-amber-700">
                Supabase is not configured. Use the demo button below to explore the
                dashboard with sample data.
              </p>
            </motion.div>
          )}

          {resetMode ? (
            <form onSubmit={onResetPassword} className="mt-8 space-y-4">
              {resetSent && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3">
                  <p className="text-xs leading-relaxed text-emerald-700">
                    If an account exists with this email, a password reset link has been
                    sent. Please check your inbox.
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputClass}
                    {...registerReset('resetEmail', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email address',
                      },
                    })}
                  />
                </div>
                {resetErrors.resetEmail && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {resetErrors.resetEmail.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={resetSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60"
              >
                {resetSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending reset link...
                  </>
                ) : (
                  'Send reset link'
                )}
              </button>

              <button
                type="button"
                onClick={showLoginMode}
                className="w-full text-center text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
              >
                Back to login
              </button>
            </form>
          ) : (
            <form onSubmit={onLogin} className="mt-8 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputClass}
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email address',
                      },
                    })}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="********"
                    className={inputClass}
                    {...register('password', { required: 'Password is required' })}
                  />
                  {showPassword ? (
                    <EyeOff className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  ) : (
                    <Eye className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  )}
                </div>
                <div className="mt-1.5 flex items-start justify-between gap-3">
                  {errors.password ? (
                    <p className="text-xs font-medium text-rose-600">
                      {errors.password.message}
                    </p>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => setResetMode(true)}
                    className="shrink-0 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>
          )}

          {!resetMode && !isSupabaseConfigured && (
            <div className="mt-5">
              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  or
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              <button
                type="button"
                onClick={onDemo}
                disabled={demoing}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98] disabled:opacity-60"
              >
                {demoing ? <Spinner className="h-4 w-4" /> : 'Explore with demo data'}
              </button>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Whippy Bois Ltd
        </p>
      </motion.div>
    </div>
  )
}
