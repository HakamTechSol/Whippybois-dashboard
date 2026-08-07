import { isSupabaseConfigured } from '../api/apiClient'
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

export async function fetchQuotes(params) {
  if (isSupabaseConfigured) return quotesApi.getQuotes(params)
  await delay(400)
  return applyFilters(getAllMockQuotes(), params)
}

export async function fetchQuote(id) {
  if (isSupabaseConfigured) return quotesApi.getQuote(id)
  await delay(250)
  return getMockQuote(id)
}

/**
 * Fetch the signed-in customer's own quote requests.
 * @param {string} email
 * @returns {Promise<Array>}
 */
export async function fetchMyQuotes(email) {
  if (isSupabaseConfigured) return quotesApi.getMyQuotes(email)
  await delay(350)
  return getAllMockQuotes().filter(
    (q) => String(q.email).toLowerCase() === String(email).toLowerCase(),
  )
}

/**
 * Submit a new quote request as the signed-in customer.
 * @param {object} payload - quote_requests columns (email must = auth email)
 * @returns {Promise<object|null>}
 */
export async function submitNewQuote(payload) {
  if (isSupabaseConfigured) return quotesApi.createQuote(payload)
  await delay(400)
  return createMockQuote(payload)
}

export async function fetchStatusHistory(id) {
  if (isSupabaseConfigured) return quotesApi.getStatusHistory(id)
  await delay(250)
  return getMockStatusHistory(id)
}

export async function acceptQuote(id, payload) {
  if (isSupabaseConfigured) {
    const updated = await quotesApi.acceptQuote(id, { status: 'accepted', ...payload })
    await quotesApi.recordStatusChange({
      quoteId: id,
      fromStatus: 'pending',
      toStatus: 'accepted',
      note: payload.admin_notes,
    })
    return updated
  }
  await delay(350)
  return updateMockQuote(id, { status: 'accepted', ...payload })
}

export async function rejectQuote(id, payload) {
  if (isSupabaseConfigured) {
    const updated = await quotesApi.rejectQuote(id, { status: 'rejected', ...payload })
    await quotesApi.recordStatusChange({
      quoteId: id,
      fromStatus: 'pending',
      toStatus: 'rejected',
      note: payload.rejection_reason,
    })
    return updated
  }
  await delay(350)
  return updateMockQuote(id, { status: 'rejected', ...payload })
}

export async function fetchQuoteStats() {
  if (isSupabaseConfigured) return quotesApi.getQuoteStats()
  await delay(300)
  return getMockQuoteStats()
}

export async function fetchLatestQuotes(limit = 5) {
  if (isSupabaseConfigured) return quotesApi.getLatestQuotes(limit)
  await delay(300)
  return getAllMockQuotes()
    .slice()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit)
}

export async function fetchRecentActivity(limit = 8) {
  if (isSupabaseConfigured) return quotesApi.getRecentActivity(limit)
  await delay(300)
  return getMockActivity(limit)
}
