import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import Modal from './Modal'
import Spinner from './Spinner'
import { PAYMENT_TYPES } from '../utils/constants'
import { formatCurrency } from '../utils/formatters'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'

export default function SendQuoteModal({
  open,
  onClose,
  quote,
  mode = 'send',
  submitting,
  onSubmit,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  const isRevise = mode === 'revise'

  useEffect(() => {
    if (open) {
      reset({
        quoted_amount: quote?.quoted_amount ?? quote?.budget ?? '',
        deposit_or_full: quote?.deposit_or_full ?? 'deposit',
        admin_notes: quote?.admin_notes ?? '',
      })
    }
  }, [open, quote, reset])

  const submit = handleSubmit((values) => {
    onSubmit({
      quoted_amount: Number(values.quoted_amount),
      deposit_or_full: values.deposit_or_full,
      admin_notes: values.admin_notes || '',
    })
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isRevise ? 'Revise Quote' : 'Send Quote'}
      subtitle={
        quote?.reference_id
          ? `${quote.reference_id} — ${quote.customer_name}`
          : undefined
      }
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting && <Spinner className="h-4 w-4" />}
            {isRevise ? 'Send Revised Quote' : 'Send Quote'}
          </button>
        </>
      }
    >
      <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Quoted Amount <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
              £
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              className={`${inputClass} pl-8`}
              {...register('quoted_amount', {
                required: 'Quoted amount is required',
                min: { value: 0, message: 'Amount must be positive' },
              })}
            />
          </div>
          {quote?.budget ? (
            <p className="mt-1.5 text-xs text-slate-500">
              Customer budget: {formatCurrency(quote.budget)}
            </p>
          ) : null}
          {errors.quoted_amount && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.quoted_amount.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Payment Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {PAYMENT_TYPES.map((type) => (
              <label
                key={type.value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50/60 has-[:checked]:ring-2 has-[:checked]:ring-indigo-100"
              >
                <input
                  type="radio"
                  value={type.value}
                  className="h-4 w-4 accent-indigo-600"
                  {...register('deposit_or_full', { required: true })}
                />
                <span className="text-sm font-medium text-slate-700">{type.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Admin Notes</label>
          <textarea
            rows={3}
            placeholder="Optional notes for the team or customer…"
            className={`${inputClass} resize-none`}
            {...register('admin_notes')}
          />
        </div>

        <p className="rounded-xl bg-blue-50 px-3.5 py-2.5 text-xs text-blue-700">
          After sending, a customer accept/reject link will appear on the quote page.
          Share it by WhatsApp or email — the customer decides, and you can revise the
          amount while awaiting their response.
        </p>
      </form>
    </Modal>
  )
}
