import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { updatePassword } from 'firebase/auth'
import { motion } from 'framer-motion'
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { getErrorMessage, isFirebaseConfigured } from '../api/apiClient'
import { completePasswordReset } from '../api/authApi'
import { auth } from '../lib/firebase'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [updated, setUpdated] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm()

  const newPassword = watch('newPassword')

  useEffect(() => {
    if (!updated) return undefined

    const timer = window.setTimeout(() => {
      navigate('/login', { replace: true })
    }, 2200)

    return () => window.clearTimeout(timer)
  }, [navigate, updated])

  const onUpdatePassword = handleSubmit(async (values) => {
    setSubmitting(true)
    try {
      const oobCode = new URLSearchParams(window.location.search).get('oobCode')

      if (oobCode) {
        await completePasswordReset(oobCode, values.newPassword)
      } else if (auth?.currentUser) {
        await updatePassword(auth.currentUser, values.newPassword)
      } else {
        throw new Error(
          'This reset link is invalid or has expired. Please request a new password reset email.',
        )
      }

      setUpdated(true)
      toast.success('Password updated successfully.')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to update password. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  })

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
              Create new password
            </h1>
            <p className="mt-2 max-w-xs text-sm text-slate-500">
              Choose a new password for your Whippybois account.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p className="text-xs leading-relaxed text-amber-700">
                Firebase is not configured. Password reset is unavailable until the
                Firebase environment variables are set.
              </p>
            </motion.div>
          )}

          {updated ? (
            <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3">
              <p className="text-xs leading-relaxed text-emerald-700">
                Your password has been updated. Redirecting you to login...
              </p>
            </div>
          ) : (
            <form onSubmit={onUpdatePassword} className="mt-8 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">New password</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                    aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="********"
                    className={inputClass}
                    {...register('newPassword', {
                      required: 'New password is required',
                      minLength: {
                        value: 8,
                        message: 'Password must be at least 8 characters',
                      },
                    })}
                  />
                  {showPassword ? (
                    <EyeOff className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  ) : (
                    <Eye className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  )}
                </div>
                {errors.newPassword && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">
                    Confirm new password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="********"
                    className={inputClass}
                    {...register('confirmPassword', {
                      required: 'Please confirm your new password',
                      validate: (value) => value === newPassword || 'Passwords do not match',
                    })}
                  />
                  {showConfirmPassword ? (
                    <EyeOff className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  ) : (
                    <Eye className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  )}
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating password...
                  </>
                ) : (
                  'Update password'
                )}
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Whippy Bois Ltd
        </p>
      </motion.div>
    </div>
  )
}
