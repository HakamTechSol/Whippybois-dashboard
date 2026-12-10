import { isFirebaseConfigured } from '../api/apiClient'
import * as quotesApi from '../api/quotesApi'
import {
  createMockQuote,
  getAllMockQuotes,
  getMockQuote,
  updateMockQuote,
  getMockStatusHistory,
  getMockQuoteStats,
  getMockActivity,
} from './mockData'

function applyFilters(items, { page = 1, pageSize = 10, search = '', status = '', dateFrom = '', dateTo = '', sortBy = 'created_at', sortDir = 'desc' } = {}) {
  let result = [...items]

  const term = String(search || '').trim().toLowerCase()
  if (term) {
    result = result.filter((q) =>
      [q.customer_name, q.email, q.phone, q.reference_id].some((value) =>
        String(value || '').toLowerCase().includes(term),
      ),
    )
  }

  if (status && status !== 'all') {
    result = result.filter((q) => q.status === status)
  }

  if (dateFrom) {
    const from = new Date(`${dateFrom}T00:00:00`)
    result = result.filter((q) => new Date(q.created_at) >= from)
  }
  if (dateTo) {
    const to = new Date(`${dateTo}T23:59:59`)
    result = result.filter((q) => new Date(q.created_at) <= to)
  }

  const dir = sortDir === 'asc' ? 1 : -1
  result.sort((a, b) => {
    const av = a[sortBy]
    const bv = b[sortBy]
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
    return String(av ?? '').localeCompare(String(bv ?? '')) * dir
  })

  const total = result.length
  const start = (page - 1) * pageSize
  return { items: result.slice(start, start + pageSize), total, page, pageSize }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchAllQuotes() {
  if (isFirebaseConfigured) return quotesApi.fetchAllQuotes()
  await delay(250)
  return getAllMockQuotes()
}

export function subscribeQuotes(onData, onError) {
  if (!isFirebaseConfigured) return () => {}
  return quotesApi.subscribeQuotes(onData, onError)
}

export function subscribeQuote(id, onData, onError) {
  if (!isFirebaseConfigured) return () => {}
  return quotesApi.subscribeQuote(id, onData, onError)
}

export async function fetchQuotes(params) {
  if (isFirebaseConfigured) return quotesApi.getQuotes(params)
  await delay(400)
  return applyFilters(getAllMockQuotes(), params)
}

export async function fetchQuote(id) {
  if (isFirebaseConfigured) return quotesApi.getQuote(id)
  await delay(250)
  return getMockQuote(id)
}

export async function fetchMyQuotes(email) {
  if (isFirebaseConfigured) return quotesApi.getMyQuotes(email)
  await delay(350)
  return getAllMockQuotes().filter(
    (q) => String(q.email).toLowerCase() === String(email).toLowerCase(),
  )
}

export async function submitNewQuote(payload) {
  if (isFirebaseConfigured) return quotesApi.createQuote(payload)
  await delay(400)
  return createMockQuote(payload)
}

export async function fetchStatusHistory(id) {
  if (isFirebaseConfigured) return quotesApi.getStatusHistory(id)
  await delay(250)
  return getMockStatusHistory(id)
}

export async function sendQuote(id, payload) {
  if (isFirebaseConfigured) return quotesApi.sendQuote(id, payload)

  const patch = {
    status: 'quote_sent',
    quoted_amount: payload.quoted_amount,
    deposit_or_full: payload.deposit_or_full,
    quote_sent_at: new Date().toISOString(),
    admin_notes: payload.admin_notes ?? '',
  }
  await delay(350)
  return updateMockQuote(id, patch)
}

export async function respondToQuote(id, decision, extra = {}) {
  if (isFirebaseConfigured) return quotesApi.respondToQuote(id, decision, extra)

  const patch = { status: decision }
  if (decision === 'accepted') patch.accepted_at = new Date().toISOString()
  if (decision === 'rejected') {
    patch.rejected_at = new Date().toISOString()
    patch.rejection_reason = extra.rejection_reason ?? ''
  }
  await delay(350)
  return updateMockQuote(id, patch)
}

export async function fetchQuoteStats() {
  if (isFirebaseConfigured) return quotesApi.getQuoteStats()
  await delay(300)
  return getMockQuoteStats()
}

export async function fetchLatestQuotes(limit = 5) {
  if (isFirebaseConfigured) return quotesApi.getLatestQuotes(limit)
  await delay(300)
  return getAllMockQuotes()
    .slice()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit)
}

export async function fetchRecentActivity(limit = 8) {
  if (isFirebaseConfigured) return quotesApi.getRecentActivity(limit)
  await delay(300)
  return getMockActivity(limit)
}
