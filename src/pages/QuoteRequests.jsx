import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { Check, Eye, Inbox, RefreshCw, X } from 'lucide-react'
import { useQuotes } from '../hooks/useQuotes'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { getErrorMessage } from '../api/apiClient'
import PageHeader from '../components/PageHeader'
import SearchInput from '../components/SearchInput'
import FilterSelect from '../components/FilterSelect'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import AcceptQuoteModal from '../components/AcceptQuoteModal'
import RejectQuoteModal from '../components/RejectQuoteModal'
import { STATUS_FILTER_OPTIONS } from '../utils/constants'
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
  formatTime,
  truncate,
} from '../utils/formatters'

function QuoteCard({ quote, index, onAccept, onReject }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.05, duration: 0.25, ease: 'easeOut' }}
      className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/quotes/${quote.id}`}
          className="min-w-0 font-mono text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
        >
          {quote.reference_id}
        </Link>
        <StatusBadge status={quote.status} />
      </div>

      <p className="mt-2 truncate text-base font-semibold text-slate-900">
        {quote.customer_name}
      </p>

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
          <p className="text-xs text-slate-400">Budget</p>
          <p className="truncate text-sm font-semibold text-slate-900">
            {formatCurrency(quote.budget)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Guests</p>
          <p className="truncate text-sm font-medium text-slate-700">
            {formatNumber(quote.guest_count)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <Link
          to={`/quotes/${quote.id}`}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
        >
          <Eye className="h-4 w-4" />
          View
        </Link>
        {quote.status === 'pending' && (
          <>
            <button
              type="button"
              onClick={() => onAccept(quote)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100 active:scale-[0.95]"
              title="Accept quote"
              aria-label={`Accept ${quote.reference_id}`}
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onReject(quote)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 active:scale-[0.95]"
              title="Reject quote"
              aria-label={`Reject ${quote.reference_id}`}
            >
              <X className="h-4 w-4" />
            </button>
          </>
        )}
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
          <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-slate-100" />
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

export default function QuoteRequests() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const {
    quotes,
    total,
    loading,
    error,
    page,
    setPage,
    search,
    setSearch,
    status,
    setStatus,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    sortBy,
    sortDir,
    handleSort,
    acceptQuote,
    rejectQuote,
    reload,
  } = useQuotes({ pageSize: 10 })

  const [selectedQuote, setSelectedQuote] = useState(null)
  const [acceptOpen, setAcceptOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const searchTimer = useRef(null)

  useEffect(() => {
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => setPage(1), 350)
    return () => clearTimeout(searchTimer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, dateFrom, dateTo])

  const openAccept = (quote) => {
    setSelectedQuote(quote)
    setAcceptOpen(true)
  }

  const openReject = (quote) => {
    setSelectedQuote(quote)
    setRejectOpen(true)
  }

  const handleAccept = async (payload) => {
    setSubmitting(true)
    try {
      await acceptQuote(selectedQuote.id, payload)
      toast.success(`Quote ${selectedQuote.reference_id} accepted`)
      setAcceptOpen(false)
      setSelectedQuote(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = async (payload) => {
    setSubmitting(true)
    try {
      await rejectQuote(selectedQuote.id, payload)
      toast.success(`Quote ${selectedQuote.reference_id} rejected`)
      setRejectOpen(false)
      setSelectedQuote(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const columns = [
    {
      key: 'reference_id',
      label: 'Reference ID',
      sortable: true,
      render: (q) => (
        <Link
          to={`/quotes/${q.id}`}
          className="font-mono text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
        >
          {q.reference_id}
        </Link>
      ),
    },
    {
      key: 'customer_name',
      label: 'Customer Name',
      sortable: true,
      render: (q) => <span className="font-medium text-slate-900">{q.customer_name}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      render: (q) => (
        <span className="text-slate-500" title={q.email}>
          {truncate(q.email, 26)}
        </span>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (q) => <span className="text-slate-500">{q.phone}</span>,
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
      label: 'Event Time',
      render: (q) => <span className="text-slate-600">{formatTime(q.event_time)}</span>,
    },
    {
      key: 'duration',
      label: 'Duration',
      render: (q) => <span className="text-slate-600">{q.duration}h</span>,
    },
    {
      key: 'guest_count',
      label: 'Guests',
      align: 'right',
      render: (q) => (
        <span className="font-medium tabular-nums text-slate-700">
          {formatNumber(q.guest_count)}
        </span>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (q) => (
        <span className="text-slate-500" title={q.location}>
          {truncate(q.location, 28)}
        </span>
      ),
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
      label: 'Created',
      sortable: true,
      render: (q) => (
        <span className="text-slate-500" title={q.created_at}>
          {formatDateTime(q.created_at)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (q) => (
        <div className="flex items-center gap-1">
          <Link
            to={`/quotes/${q.id}`}
            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </Link>
          {q.status === 'pending' && (
            <>
              <button
                type="button"
                onClick={() => openAccept(q)}
                className="grid h-8 w-8 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100"
                title="Accept quote"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openReject(q)}
                className="grid h-8 w-8 place-items-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                title="Reject quote"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Quote Requests"
        subtitle={`${total} request${total === 1 ? '' : 's'} in total`}
        actions={
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        }
      />

      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email, phone or reference…"
            className="w-full lg:w-80"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:flex lg:items-center">
            <FilterSelect
              value={status}
              onChange={setStatus}
              options={STATUS_FILTER_OPTIONS}
              className="min-w-[150px]"
            />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              aria-label="Created from date"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              aria-label="Created to date"
            />
          </div>
        </div>

        {error && (
          <div className="border-b border-rose-100 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-600">
            {error}
          </div>
        )}

        {isDesktop ? (
          <DataTable
            columns={columns}
            rows={quotes}
            loading={loading}
            sortBy={sortBy}
            sortDir={sortDir}
            onSort={handleSort}
            pageSize={10}
            emptyState={
              <EmptyState
                title="No quote requests found"
                description={
                  search || status !== 'all' || dateFrom || dateTo
                    ? 'Try adjusting your filters or search terms.'
                    : 'New quote requests will appear here automatically.'
                }
                icon={Inbox}
              />
            }
          />
        ) : (
          <div className="p-4">
            {loading ? (
              <QuoteCardSkeleton />
            ) : quotes.length === 0 ? (
              <EmptyState
                title="No quote requests found"
                description={
                  search || status !== 'all' || dateFrom || dateTo
                    ? 'Try adjusting your filters or search terms.'
                    : 'New quote requests will appear here automatically.'
                }
                icon={Inbox}
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {quotes.map((quote, index) => (
                  <QuoteCard
                    key={quote.id}
                    quote={quote}
                    index={index}
                    onAccept={openAccept}
                    onReject={openReject}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <Pagination page={page} pageSize={10} total={total} onPageChange={setPage} />
      </div>

      <AcceptQuoteModal
        open={acceptOpen}
        onClose={() => {
          setAcceptOpen(false)
          setSelectedQuote(null)
        }}
        quote={selectedQuote}
        submitting={submitting}
        onSubmit={handleAccept}
      />

      <RejectQuoteModal
        open={rejectOpen}
        onClose={() => {
          setRejectOpen(false)
          setSelectedQuote(null)
        }}
        quote={selectedQuote}
        submitting={submitting}
        onSubmit={handleReject}
      />
    </div>
  )
}
