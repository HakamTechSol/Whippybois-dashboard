import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Plus,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/apiClient'
import { fetchMyQuotes } from '../services/quoteService'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import Card from '../components/Card'
import EmptyState from '../components/EmptyState'
import NewQuoteModal from '../components/NewQuoteModal'
import { formatCurrency, formatDateTime } from '../utils/formatters'

function StatSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
        <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
      </div>
      <div className="mt-3 h-7 w-16 animate-pulse rounded bg-slate-100" />
    </div>
  )
}

export default function UserHome() {
  const { user } = useAuth()
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setQuotes(await fetchMyQuotes(user?.email || ''))
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }, [user?.email])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await loadData()
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [loadData])

  useAutoRefresh(loadData, 30000)

  const stats = {
    total: quotes.length,
    pending: quotes.filter((q) => q.status === 'pending').length,
    accepted: quotes.filter((q) => q.status === 'accepted').length,
    rejected: quotes.filter((q) => q.status === 'rejected').length,
  }

  const statCards = [
    {
      title: 'Total Requests',
      value: stats.total,
      icon: FileText,
      iconClass: 'bg-indigo-50 text-indigo-600',
      footnote: 'Quotes you have submitted',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      iconClass: 'bg-amber-50 text-amber-600',
      footnote: 'Awaiting review',
    },
    {
      title: 'Accepted',
      value: stats.accepted,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
      footnote: 'Confirmed bookings',
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      iconClass: 'bg-rose-50 text-rose-600',
      footnote: 'Declined requests',
    },
  ]

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0] || 'there'}`}
        subtitle="Track your quote requests and submit new ones."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Quote Request
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
          : statCards.map((card) => <StatCard key={card.title} {...card} />)}
      </div>

      <div className="mt-6">
        <Card
          title="My Quote Requests"
          subtitle="Your submitted requests and their current status"
          icon={FileText}
          actions={
            <Link
              to="/my-quotes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : quotes.length === 0 ? (
            <EmptyState
              title="No quote requests yet"
              description="Submit your first quote request to get a tailored price for your event."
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
            <div className="divide-y divide-slate-100">
              {quotes.slice(0, 5).map((quote) => (
                <Link
                  key={quote.id}
                  to={`/my-quotes/${quote.id}`}
                  className="flex items-center justify-between gap-4 rounded-lg px-2 py-3 transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        <span className="font-mono">{quote.reference_id}</span>
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {quote.event_type} · {quote.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden text-right sm:block">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(quote.budget)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(quote.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={quote.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <NewQuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={user}
        onCreated={loadData}
      />
    </div>
  )
}
