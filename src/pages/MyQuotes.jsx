import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { Eye, FileText, Inbox, Plus, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { getErrorMessage } from '../api/apiClient'
import { fetchMyQuotes } from '../services/quoteService'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import NewQuoteModal from '../components/NewQuoteModal'
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
  formatTime,
} from '../utils/formatters'

function QuoteCard({ quote, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.05, duration: 0.25, ease: 'easeOut' }}
      className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/my-quotes/${quote.id}`}
          className="min-w-0 font-mono text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
        >
          {quote.reference_id}
        </Link>
        <StatusBadge status={quote.status} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Event Type</p>
          <p className="truncate text-sm font-medium text-slate-700">{quote.event_type}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Event Date</p>
          <p className="truncate text-sm font-medium text-slate-700">
            {formatDateTime(quote.event_date)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Event Time</p>
          <p className="truncate text-sm font-medium text-slate-700">
            {formatTime(quote.event_time)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Guests</p>
          <p className="truncate text-sm font-medium text-slate-700">
            {formatNumber(quote.guest_count)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Location</p>
          <p className="truncate text-sm font-medium text-slate-700">{quote.location}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Budget</p>
          <p className="truncate text-sm font-semibold text-slate-900">
            {formatCurrency(quote.budget)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center border-t border-slate-100 pt-3">
        <Link
          to={`/my-quotes/${quote.id}`}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
        >
          <Eye className="h-4 w-4" />
          View details
        </Link>
      </div>
    </motion.div>
  )
}

function QuoteCardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
            <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="space-y-1.5">
                <div className="h-2.5 w-16 animate-pulse rounded bg-slate-100" />
                <div className="h-3.5 w-full animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
          <div className="mt-4 h-11 animate-pulse rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

export default function MyQuotes() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const { user } = useAuth()
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setQuotes(await fetchMyQuotes(user?.email || ''))
    } catch (err) {
      setError(getErrorMessage(err))
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [user?.email])

  useEffect(() => {
    load()
  }, [load])

  useAutoRefresh(() => load(), 30000)

  const filtered = useMemo(() => {
    const term = String(search || '').trim().toLowerCase()
    if (!term) return quotes
    return quotes.filter((q) =>
      [q.event_type, q.location, q.reference_id].some((v) =>
        String(v || '').toLowerCase().includes(term),
      ),
    )
  }, [quotes, search])

  const columns = [
    {
      key: 'reference_id',
      label: 'Reference ID',
      render: (q) => (
        <Link
          to={`/my-quotes/${q.id}`}
          className="font-mono text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
        >
          {q.reference_id}
        </Link>
      ),
    },
    {
      key: 'event_type',
      label: 'Event Type',
      render: (q) => (
        <span className="inline-flex rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
          {q.event_type}
        </span>
      ),
    },
    {
      key: 'event_date',
      label: 'Event Date',
      sortable: true,
      render: (q) => <span className="text-slate-600">{formatDateTime(q.event_date)}</span>,
    },
    {
      key: 'event_time',
      label: 'Time',
      render: (q) => <span className="text-slate-600">{formatTime(q.event_time)}</span>,
    },
    {
      key: 'location',
      label: 'Location',
      render: (q) => <span className="text-slate-500">{q.location}</span>,
    },
    {
      key: 'budget',
      label: 'Budget',
      sortable: true,
      align: 'right',
      render: (q) => (
        <span className="font-semibold tabular-nums text-slate-900">
          {formatCurrency(q.budget)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (q) => <StatusBadge status={q.status} />,
    },
    {
      key: 'created_at',
      label: 'Submitted',
      sortable: true,
      render: (q) => (
        <span className="text-slate-500">{formatDateTime(q.created_at)}</span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (q) => (
        <Link
          to={`/my-quotes/${q.id}`}
          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
          title="View details"
        >
          <Eye className="h-4 w-4" />
        </Link>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="My Quote Requests"
        subtitle={`${filtered.length} request${filtered.length === 1 ? '' : 's'} in total`}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              New Quote Request
            </button>
          </div>
        }
      />

      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-80">
            <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event, location or reference…"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <p className="text-xs text-slate-400 sm:ml-auto">
            Only your own requests are shown here.
          </p>
        </div>

        {error && (
          <div className="border-b border-rose-100 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-600">
            {error}
          </div>
        )}

        {isDesktop ? (
          <DataTable
            columns={columns}
            rows={filtered}
            loading={loading}
            pageSize={10}
            emptyState={
              <EmptyState
                title="No quote requests found"
                description={
                  search
                    ? 'Try a different search term.'
                    : 'Submit your first quote request to see it here.'
                }
                icon={Inbox}
                action={
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="mt-1 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700"
                  >
                    <Plus className="h-4 w-4" />
                    New Quote Request
                  </button>
                }
              />
            }
          />
        ) : (
          <div className="p-4">
            {loading ? (
              <QuoteCardSkeleton />
            ) : filtered.length === 0 ? (
              <EmptyState
                title="No quote requests found"
                description={
                  search
                    ? 'Try a different search term.'
                    : 'Submit your first quote request to see it here.'
                }
                icon={Inbox}
                action={
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="mt-1 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700"
                  >
                    <Plus className="h-4 w-4" />
                    New Quote Request
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filtered.map((quote, index) => (
                  <QuoteCard key={quote.id} quote={quote} index={index} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <NewQuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={user}
        onCreated={load}
      />
    </div>
  )
}
