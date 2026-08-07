import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { RefreshCw, Users as UsersIcon, ShieldCheck, UserRound } from 'lucide-react'
import { fetchUsers } from '../services/userService'
import { getErrorMessage } from '../api/apiClient'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { formatDate, formatDateTime, formatNumber, getInitials, truncate } from '../utils/formatters'

function StatusPills({ user }) {
  const pills = [
    { count: user.pending_quotes, label: 'pending', cls: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
    { count: user.accepted_quotes, label: 'accepted', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
    { count: user.rejected_quotes, label: 'rejected', cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
  ]
  return (
    <div className="flex items-center gap-1.5">
      {pills.map((p) => (
        <span
          key={p.label}
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${p.cls}`}
        >
          {p.count} {p.label}
        </span>
      ))}
    </div>
  )
}

function UserCell({ user }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white">
        {getInitials(user.full_name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-slate-900">{user.full_name || '—'}</p>
        <p className="truncate text-xs text-slate-500" title={user.email}>
          {truncate(user.email, 30)}
        </p>
      </div>
    </div>
  )
}

function RoleBadge({ isAdmin }) {
  return isAdmin ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
      <ShieldCheck className="h-3.5 w-3.5" />
      Admin
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
      <UserRound className="h-3.5 w-3.5" />
      Customer
    </span>
  )
}

function UserCard({ user, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.05, duration: 0.25, ease: 'easeOut' }}
      className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <UserCell user={user} />
        <RoleBadge isAdmin={user.is_admin} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5">
        <div>
          <p className="text-xs text-slate-400">Joined</p>
          <p className="text-sm font-medium text-slate-700">{formatDate(user.created_at)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Last Sign-in</p>
          <p className="truncate text-sm font-medium text-slate-700">
            {user.last_sign_in_at ? formatDateTime(user.last_sign_in_at) : '—'}
          </p>
        </div>
        <div className="col-span-2">
          <p className="text-xs text-slate-400">Quote Requests</p>
          <StatusPills user={user} />
        </div>
      </div>
    </motion.div>
  )
}

export default function Users() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setUsers(await fetchUsers())
    } catch (err) {
      setError(getErrorMessage(err))
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const term = String(search || '').trim().toLowerCase()
    if (!term) return users
    return users.filter((u) =>
      [u.email, u.full_name].some((v) => String(v || '').toLowerCase().includes(term)),
    )
  }, [users, search])

  const columns = [
    {
      key: 'user',
      label: 'User',
      render: (u) => <UserCell user={u} />,
    },
    {
      key: 'created_at',
      label: 'Joined',
      sortable: true,
      render: (u) => <span className="text-slate-600">{formatDate(u.created_at)}</span>,
    },
    {
      key: 'last_sign_in_at',
      label: 'Last Sign-in',
      sortable: true,
      render: (u) => (
        <span className="text-slate-600">
          {u.last_sign_in_at ? formatDateTime(u.last_sign_in_at) : '—'}
        </span>
      ),
    },
    {
      key: 'total_quotes',
      label: 'Quotes',
      sortable: true,
      align: 'right',
      render: (u) => (
        <span className="font-semibold tabular-nums text-slate-900">
          {formatNumber(u.total_quotes)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (u) => <StatusPills user={u} />,
    },
    {
      key: 'is_admin',
      label: 'Role',
      render: (u) => <RoleBadge isAdmin={u.is_admin} />,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle={`${filtered.length} registered user${filtered.length === 1 ? '' : 's'}`}
        actions={
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-80">
            <UsersIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <p className="text-xs text-slate-400 sm:ml-auto">
            Shows everyone who has an account, with their quote history.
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
                title="No users found"
                description={
                  search
                    ? 'Try a different name or email.'
                    : 'New users will appear here as soon as they create an account.'
                }
                icon={UsersIcon}
              />
            }
          />
        ) : (
          <div className="p-4">
            {loading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-card">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 animate-pulse rounded-lg bg-slate-100" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-100" />
                        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                      </div>
                    </div>
                    <div className="mt-4 h-12 animate-pulse rounded-xl bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                title="No users found"
                description={
                  search
                    ? 'Try a different name or email.'
                    : 'New users will appear here as soon as they create an account.'
                }
                icon={UsersIcon}
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filtered.map((user, index) => (
                  <UserCard key={user.id} user={user} index={index} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
