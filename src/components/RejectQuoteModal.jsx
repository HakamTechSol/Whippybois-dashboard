import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import Modal from './Modal'
import Spinner from './Spinner'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100'

export default function RejectQuoteModal({ open, onClose, quote, submitting, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  useEffect(() => {
    if (open) reset({ rejection_reason: '' })
  }, [open, reset])

  const submit = handleSubmit((values) => {
    onSubmit({ rejection_reason: values.rejection_reason })
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reject Quote"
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
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-rose-600/30 transition hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting && <Spinner className="h-4 w-4" />}
            Confirm Rejection
          </button>
        </>
      }
    >
      <form onSubmit={(e) => e.preventDefault()}>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Reject Reason <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={4}
          placeholder="Let the customer know why this quote cannot be fulfilled…"
          className={`${inputClass} resize-none`}
          {...register('rejection_reason', {
            required: 'A reason is required',
            minLength: { value: 10, message: 'Please provide at least 10 characters' },
          })}
        />
        {errors.rejection_reason && (
          <p className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.rejection_reason.message}
          </p>
        )}
      </form>
    </Modal>
  )
}
