import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  FileText,
  Inbox,
  XCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/apiClient'
import {
  fetchLatestQuotes,
  fetchQuoteStats,
  fetchRecentActivity,
} from '../services/quoteService'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import Card from '../components/Card'
import EmptyState from '../components/EmptyState'
import UserHome from './UserHome'
import {
  formatCurrency,
  formatDateTime,
  formatRelativeTime,
} from '../utils/formatters'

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

const ACTIVITY_LABELS = {
  pending: 'submitted a new quote request',
  accepted: 'accepted quote',
  rejected: 'rejected quote',
}

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [latest, setLatest] = useState([])
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      const [statsData, latestData, activityData] = await Promise.all([
        fetchQuoteStats(),
        fetchLatestQuotes(5),
        fetchRecentActivity(8),
      ])
      setStats(statsData)
      setLatest(latestData)
      setActivity(activityData)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }, [])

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

  const statCards = stats
    ? [
        {
          title: 'Total Quotes',
          value: stats.total,
          icon: FileText,
          iconClass: 'bg-indigo-50 text-indigo-600',
          footnote: 'All-time quote requests',
        },
        {
          title: 'Pending',
          value: stats.pending,
          icon: Clock,
          iconClass: 'bg-amber-50 text-amber-600',
          footnote: 'Awaiting your review',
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
        {
          title: "Today's Quotes",
          value: stats.today,
          icon: CalendarDays,
          iconClass: 'bg-violet-50 text-violet-600',
          footnote: 'Received today',
        },
      ]
    : []

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="A snapshot of your quote requests and recent activity."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <StatSkeleton key={i} />)
          : statCards.map((card) => <StatCard key={card.title} {...card} />)}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card
          title="Latest Requests"
          subtitle="Most recent quote requests"
          icon={FileText}
          className="xl:col-span-2"
          actions={
            <Link
              to="/quotes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : latest.length === 0 ? (
            <EmptyState
              title="No quote requests yet"
              description="Quote requests will appear here as soon as they are submitted."
              icon={Inbox}
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {latest.map((quote) => (
                <Link
                  key={quote.id}
                  to={`/quotes/${quote.id}`}
                  className="flex items-center justify-between gap-4 rounded-lg px-2 py-3 transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">
                      {quote.customer_name?.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {quote.customer_name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        <span className="font-mono">{quote.reference_id}</span>
                        {' · '}
                        {quote.event_type}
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

        <Card
          title="Recent Activity"
          subtitle="Latest status changes"
          icon={CircleDollarSign}
        >
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : activity.length === 0 ? (
            <EmptyState
              title="No activity yet"
              description="Status changes and updates will appear here."
              icon={Inbox}
            />
          ) : (
            <ol className="relative ml-3 space-y-6 border-l border-slate-200 pl-6">
              {activity.map((entry, index) => {
                const label = ACTIVITY_LABELS[entry.to_status] ?? 'updated'
                const dotColor =
                  entry.to_status === 'accepted'
                    ? 'bg-emerald-500'
                    : entry.to_status === 'rejected'
                      ? 'bg-rose-500'
                      : 'bg-amber-500'
                return (
                  <li key={entry.id ?? index} className="relative">
                    <span
                      className={`absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${dotColor}`}
                    />
                    <p className="text-sm leading-relaxed text-slate-600">
                      <span className="font-medium text-slate-900">
                        {entry.customer_name || 'A customer'}
                      </span>{' '}
                      {label}{' '}
                      <span className="font-mono text-xs text-indigo-600">
                        {entry.reference_id}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {formatRelativeTime(entry.created_at)}
                    </p>
                  </li>
                )
              })}
            </ol>
          )}
        </Card>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { isAdmin } = useAuth()
  return isAdmin ? <AdminDashboard /> : <UserHome />
}
