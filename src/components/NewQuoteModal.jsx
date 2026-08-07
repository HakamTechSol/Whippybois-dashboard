import { useState } from 'react'
import toast from 'react-hot-toast'
import { Loader2, Plus } from 'lucide-react'
import Modal from './Modal'
import { getErrorMessage } from '../api/apiClient'
import { submitNewQuote } from '../services/quoteService'
import { EVENT_TYPES } from '../utils/constants'

const DURATION_OPTIONS = [
  '30 minutes',
  '45 minutes',
  '1 hour',
  '1.5 hours',
  '2 hours',
  '2.5 hours',
  '3 hours',
  "3+ hours (we'll confirm details)",
]

const DURATION_TO_MINUTES = {
  '30 minutes': 30,
  '45 minutes': 45,
  '1 hour': 60,
  '1.5 hours': 90,
  '2 hours': 120,
  '2.5 hours': 150,
  '3 hours': 180,
  "3+ hours (we'll confirm details)": 180,
}

const BUDGET_OPTIONS = ['Under £300', '£300-£600', '£600-£1000', '£1000+']

const BUDGET_TO_RANGE = {
  'Under £300': { budget_min: 0, budget_max: 300 },
  '£300-£600': { budget_min: 300, budget_max: 600 },
  '£600-£1000': { budget_min: 600, budget_max: 1000 },
  '£1000+': { budget_min: 1000, budget_max: null },
}

const EMPTY_FORM = {
  full_name: '',
  phone: '',
  event_type: '',
  event_date: '',
  event_time: '',
  duration: '',
  guest_count: '',
  location: '',
  budget_range: '',
  message: '',
}

const minDate = (() => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
})()

const inputClass = (hasError) =>
  `w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 ${
    hasError ? 'border-rose-300' : 'border-slate-200'
  }`

const FieldError = ({ msg }) =>
  msg ? <p className="mt-1 text-xs font-medium text-rose-600">{msg}</p> : null

export default function NewQuoteModal({ open, onClose, user, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev))
  }

  const validate = () => {
    const next = {}
    if (!form.full_name.trim()) next.full_name = 'Please enter your name.'
    if (form.phone.trim() && !/^[+\d][\d\s\-()]{6,}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number.'
    }
    if (!form.event_type) next.event_type = 'Pick an event type.'
    if (!form.event_date) {
      next.event_date = 'Please pick a date.'
    } else if (form.event_date < minDate) {
      next.event_date = 'Please pick a future date.'
    }
    if (!form.event_time) next.event_time = 'Please pick a time.'
    if (!form.duration) next.duration = 'Pick a duration.'
    if (
      form.guest_count &&
      (Number(form.guest_count) < 1 || Number.isNaN(Number(form.guest_count)))
    ) {
      next.guest_count = 'Enter a valid guest count.'
    }
    if (!form.location.trim()) next.location = 'Please enter a location.'
    if (!form.budget_range) next.budget_range = 'Pick a budget range.'
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const budget = BUDGET_TO_RANGE[form.budget_range] ?? { budget_min: 0, budget_max: null }
    const payload = {
      customer_name: form.full_name.trim(),
      email: user?.email,
      phone: form.phone.trim() || null,
      event_type: form.event_type,
      event_date: form.event_date,
      event_time: form.event_time,
      duration_minutes: DURATION_TO_MINUTES[form.duration] ?? null,
      guest_count: form.guest_count ? Number(form.guest_count) : null,
      location: form.location.trim(),
      budget_min: budget.budget_min,
      budget_max: budget.budget_max,
      currency: 'GBP',
      message: form.message.trim() || null,
    }

    setSubmitting(true)
    try {
      const created = await submitNewQuote(payload)
      toast.success(
        created?.reference_id
          ? `Quote ${created.reference_id} submitted`
          : 'Quote request submitted',
      )
      setForm(EMPTY_FORM)
      onCreated?.(created)
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit your quote. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  const close = () => {
    if (submitting) return
    setForm(EMPTY_FORM)
    setErrors({})
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="New quote request"
      subtitle="Tell us about your event and we'll send a tailored quote."
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={close}
            disabled={submitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="new-quote-form"
            disabled={submitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {submitting ? 'Submitting…' : 'Submit request'}
          </button>
        </>
      }
    >
      <form id="new-quote-form" onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Full name <span className="text-rose-500">*</span>
            </label>
            <input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Jane Cooper"
              className={inputClass(errors.full_name)}
            />
            <FieldError msg={errors.full_name} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={user?.email || ''}
              readOnly
              tabIndex={-1}
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Phone <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              className={inputClass(errors.phone)}
            />
            <FieldError msg={errors.phone} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Event type <span className="text-rose-500">*</span>
            </label>
            <select
              name="event_type"
              value={form.event_type}
              onChange={handleChange}
              className={`${inputClass(errors.event_type)} ${form.event_type ? '' : 'text-slate-400'}`}
            >
              <option value="" disabled>
                Select an event type…
              </option>
              {EVENT_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <FieldError msg={errors.event_type} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Event date <span className="text-rose-500">*</span>
            </label>
            <input
              name="event_date"
              type="date"
              min={minDate}
              value={form.event_date}
              onChange={handleChange}
              className={inputClass(errors.event_date)}
            />
            <FieldError msg={errors.event_date} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Event time <span className="text-rose-500">*</span>
            </label>
            <input
              name="event_time"
              type="time"
              value={form.event_time}
              onChange={handleChange}
              className={inputClass(errors.event_time)}
            />
            <FieldError msg={errors.event_time} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Duration needed <span className="text-rose-500">*</span>
            </label>
            <select
              name="duration"
              value={form.duration}
              onChange={handleChange}
              className={`${inputClass(errors.duration)} ${form.duration ? '' : 'text-slate-400'}`}
            >
              <option value="" disabled>
                How long do you need the van?
              </option>
              {DURATION_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <FieldError msg={errors.duration} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Guest count <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              name="guest_count"
              type="number"
              min="1"
              value={form.guest_count}
              onChange={handleChange}
              placeholder="e.g. 150"
              className={inputClass(errors.guest_count)}
            />
            <FieldError msg={errors.guest_count} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Location <span className="text-rose-500">*</span>
            </label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="City, state / venue"
              className={inputClass(errors.location)}
            />
            <FieldError msg={errors.location} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Budget range <span className="text-rose-500">*</span>
            </label>
            <select
              name="budget_range"
              value={form.budget_range}
              onChange={handleChange}
              className={`${inputClass(errors.budget_range)} ${form.budget_range ? '' : 'text-slate-400'}`}
            >
              <option value="" disabled>
                Select a budget range…
              </option>
              {BUDGET_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <FieldError msg={errors.budget_range} />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Message <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            name="message"
            rows={2}
            value={form.message}
            onChange={handleChange}
            placeholder="Anything else we should know about your event?"
            className={inputClass()}
          />
        </div>
      </form>
    </Modal>
  )
}
