import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  DollarSign,
  History,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Pencil,
  Phone,
  Send,
  Tag,
  Users,
} from 'lucide-react'
import { useQuote } from '../hooks/useQuote'
import { getErrorMessage } from '../api/apiClient'
import { useNotifications } from '../context/NotificationsContext'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import InfoItem from '../components/InfoItem'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import SendQuoteModal from '../components/SendQuoteModal'
import { PAYMENT_TYPE_LABELS } from '../utils/constants'
import { buildQuoteMailto, getResponseLinks } from '../lib/customerLinks'
import {
  formatCurrency,
  formatDateTime,
  formatTime,
  formatRelativeTime,
} from '../utils/formatters'

export default function QuoteDetails() {
  const { id } = useParams()
  const { quote, history, loading, error, submitting, sendQuote } = useQuote(id)
  const { notifications, markAsRead } = useNotifications()

  const [sendOpen, setSendOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState('')

  useEffect(() => {
    if (!quote?.id) return
    const ids = notifications.filter((n) => n.quote_id === quote.id && !n.read).map((n) => n.id)
    if (ids.length) markAsRead(ids)
  }, [quote?.id, notifications, markAsRead])

  const handleSend = async (payload) => {
    try {
      await sendQuote(payload)
      toast.success(
        quote.status === 'quote_sent' ? 'Quote revised' : 'Quote sent to customer',
      )
      setSendOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Spinner className="h-8 w-8 text-indigo-500" />
        <p className="text-sm text-slate-500">Loading quote details…</p>
      </div>
    )
  }

  if (error || !quote) {
    return (
      <div>
        <PageHeader title="Quote Details" />
        <EmptyState
          title="Quote not found"
          description="The quote you are looking for does not exist or was removed."
          icon={Tag}
          action={
            <Link
              to="/quotes"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Quote Requests
            </Link>
          }
        />
      </div>
    )
  }

  const isPending = quote.status === 'pending'
  const isQuoteSent = quote.status === 'quote_sent'
  const responseLinks = getResponseLinks(quote)

  const copyLink = async (type, url) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedLink(type)
      toast.success(`${type === 'accept' ? 'Accept' : 'Reject'} link copied`)
      window.setTimeout(() => setCopiedLink(''), 2000)
    } catch {
      toast.error('Could not copy the link. Please select and copy it manually.')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          to="/quotes"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800 lg:min-h-0"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Quote Requests
        </Link>
      </div>

      <PageHeader
        title={quote.reference_id}
        subtitle={`Submitted ${formatDateTime(quote.created_at)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={quote.status} />
            {isPending && (
              <button
                type="button"
                onClick={() => setSendOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700"
              >
                <Send className="h-4 w-4" />
                Send Quote
              </button>
            )}
            {isQuoteSent && (
              <button
                type="button"
                onClick={() => setSendOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-600 shadow-sm transition hover:bg-indigo-50"
              >
                <Pencil className="h-4 w-4" />
                Revise Quote
              </button>
            )}
          </div>
        }
      />

      {!isPending && quote.quoted_amount != null && (
        <div
          className={`mb-6 rounded-2xl border p-5 shadow-card ${
            quote.status === 'accepted'
              ? 'border-emerald-200 bg-emerald-50/60'
              : quote.status === 'quote_sent'
                ? 'border-blue-200 bg-blue-50/60'
                : 'border-rose-200 bg-rose-50/60'
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {quote.status === 'accepted'
                  ? 'Quoted Amount'
                  : quote.status === 'quote_sent'
                    ? 'Quote Sent — Awaiting Customer'
                    : 'Rejected'}
              </p>
              {quote.status !== 'rejected' && (
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {formatCurrency(quote.quoted_amount)}
                  <span className="ml-2 text-sm font-medium text-slate-500">
                    {quote.deposit_or_full
                      ? `· ${PAYMENT_TYPE_LABELS[quote.deposit_or_full]}`
                      : ''}
                  </span>
                </p>
              )}
              {quote.status === 'rejected' && quote.rejection_reason && (
                <p className="mt-1 text-sm text-slate-700">{quote.rejection_reason}</p>
              )}
              {quote.status === 'quote_sent' && quote.quote_sent_at && (
                <p className="mt-1 text-xs text-slate-500">
                  Sent {formatDateTime(quote.quote_sent_at)}
                </p>
              )}
            </div>
            {quote.admin_notes && (
              <p className="max-w-md rounded-xl bg-white/70 px-4 py-3 text-sm text-slate-600 ring-1 ring-inset ring-slate-200">
                <span className="font-semibold text-slate-800">Admin notes: </span>
                {quote.admin_notes}
              </p>
            )}
          </div>
        </div>
      )}

      {responseLinks && (
        <Card title="Customer Response Link" icon={Link2} className="mb-6">
          <p className="text-sm text-slate-600">
            Automatic email is not available on the free Firebase plan. Send these links
            to the customer so they can accept or decline the quote.
          </p>
          <div className="mt-4 space-y-3">
            {[
              { type: 'accept', label: 'Accept link', url: responseLinks.accept },
              { type: 'reject', label: 'Reject link', url: responseLinks.reject },
            ].map((item) => (
              <div key={item.type}>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {item.label}
                </p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={item.url}
                    onFocus={(event) => event.target.select()}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copyLink(item.type, item.url)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    {copiedLink === item.type ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
          <a
            href={buildQuoteMailto(quote)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700"
          >
            <Mail className="h-4 w-4" />
            Open email app with quote
          </a>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6">
          <Card title="Customer Information" icon={Users}>
            <div className="space-y-4">
              <InfoItem icon={Tag} label="Full Name" value={quote.customer_name} />
              <InfoItem icon={Mail} label="Email" value={quote.email} />
              <InfoItem icon={Phone} label="Phone" value={quote.phone} />
            </div>
          </Card>

          <Card title="Event Details" icon={Calendar}>
            <div className="space-y-4">
              <InfoItem icon={Calendar} label="Event Type" value={quote.event_type} />
              <InfoItem
                icon={Calendar}
                label="Event Date"
                value={formatDateTime(quote.event_date)}
              />
              <InfoItem icon={Clock} label="Event Time" value={formatTime(quote.event_time)} />
              <InfoItem icon={Clock} label="Duration" value={`${quote.duration} hour(s)`} />
              <InfoItem icon={Users} label="Guest Count" value={quote.guest_count} />
              <InfoItem icon={MapPin} label="Location" value={quote.location} />
              <InfoItem icon={DollarSign} label="Budget" value={formatCurrency(quote.budget)} />
            </div>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <Card title="Customer Message" icon={MessageSquare}>
            <p className="whitespace-pre-line rounded-xl bg-slate-50 px-4 py-4 text-sm leading-relaxed text-slate-700">
              {quote.message || 'No message provided.'}
            </p>
          </Card>

          <Card title="Status History" icon={History}>
            {history.length === 0 ? (
              <EmptyState
                title="No status history"
                description="Status updates for this quote will appear here."
              />
            ) : (
              <ol className="relative ml-2 space-y-6 border-l border-slate-200 pl-6">
                {history.map((entry, index) => (
                  <li key={entry.id ?? index} className="relative">
                    <span
                      className={`absolute -left-[29px] top-1 grid h-3.5 w-3.5 place-items-center rounded-full ring-4 ring-white ${
                        entry.to_status === 'accepted'
                          ? 'bg-emerald-500'
                          : entry.to_status === 'rejected'
                            ? 'bg-rose-500'
                            : entry.to_status === 'quote_sent'
                              ? 'bg-blue-500'
                              : 'bg-amber-500'
                      }`}
                    />
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold capitalize text-slate-900">
                          {entry.to_status === 'pending'
                            ? 'Request submitted'
                            : entry.to_status === 'quote_sent'
                              ? 'Quote sent to customer'
                              : `Quote ${entry.to_status}`}
                        </p>
                        {entry.note && (
                          <p className="mt-0.5 text-sm text-slate-500">{entry.note}</p>
                        )}
                        <p className="mt-0.5 text-xs text-slate-400">
                          by {entry.actor || 'System'}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-slate-400">
                        {formatRelativeTime(entry.created_at)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>

      <SendQuoteModal
        open={sendOpen}
        onClose={() => setSendOpen(false)}
        quote={quote}
        mode={quote.status === 'quote_sent' ? 'revise' : 'send'}
        submitting={submitting}
        onSubmit={handleSend}
      />
    </div>
  )
}
