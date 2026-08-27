import { restClient } from './apiClient'

export const QUOTE_SELECT =
  'id,reference_id,customer_name,email,phone,event_type,event_date,event_time,duration,guest_count,location,budget,status,message,quoted_amount,deposit_or_full,quote_sent_at,admin_notes,rejection_reason,created_at,updated_at'

function parseTotal(response) {
  const range = response.headers['content-range']
  if (!range) return 0
  const match = String(range).match(/\/(\d+)\s*$/)
  return match ? Number(match[1]) : 0
}

export async function getQuotes({
  page = 1,
  pageSize = 10,
  search = '',
  status = '',
  dateFrom = '',
  dateTo = '',
  sortBy = 'created_at',
  sortDir = 'desc',
} = {}) {
  const params = new URLSearchParams()
  params.set('select', QUOTE_SELECT)
  params.set('order', `${sortBy}.${sortDir}`)
  params.set('limit', String(pageSize))
  params.set('offset', String((page - 1) * pageSize))

  if (status && status !== 'all') params.set('status', `eq.${status}`)

  const term = String(search || '').trim().replace(/\*/g, '')
  if (term) {
    params.set(
      'or',
      `(customer_name.ilike.*${term}*,email.ilike.*${term}*,phone.ilike.*${term}*,reference_id.ilike.*${term}*)`,
    )
  }

  if (dateFrom) params.append('created_at', `gte.${dateFrom}T00:00:00`)
  if (dateTo) params.append('created_at', `lte.${dateTo}T23:59:59`)

  const response = await restClient.get('/quote_requests', {
    params,
    headers: { Prefer: 'count=exact' },
  })
  return {
    items: response.data ?? [],
    total: parseTotal(response),
    page,
    pageSize,
  }
}

export async function getQuote(id) {
  const params = new URLSearchParams({ select: '*', id: `eq.${id}` })
  const { data } = await restClient.get('/quote_requests', { params })
  return data?.[0] ?? null
}

/**
 * Fetch the signed-in customer's own quote requests. RLS guarantees only rows
 * whose email matches the caller are ever returned.
 * @param {string} email - the authenticated user's email
 * @param {number} [limit]
 * @returns {Promise<Array>}
 */
export async function getMyQuotes(email, { limit = 100 } = {}) {
  const params = new URLSearchParams({
    select: QUOTE_SELECT,
    order: 'created_at.desc',
    email: `eq.${email}`,
    limit: String(limit),
  })
  const { data } = await restClient.get('/quote_requests', { params })
  return data ?? []
}

/**
 * Create a new quote request on behalf of the signed-in customer. RLS's
 * user_insert_own_quotes policy rejects any payload whose email does not
 * match the caller.
 * @param {object} payload - quote_requests columns (email must = auth email)
 * @returns {Promise<object|null>} the inserted row
 */
export async function createQuote(payload) {
  const { data } = await restClient.post('/quote_requests', payload, {
    headers: { Prefer: 'return=representation' },
  })
  return data?.[0] ?? null
}

export async function sendQuote(id, payload) {
  const { data } = await restClient.patch(`/quote_requests?id=eq.${id}`, payload, {
    headers: { Prefer: 'return=representation' },
  })
  return data?.[0] ?? null
}

export async function updateQuoteStatus(id, payload) {
  const { data } = await restClient.patch(`/quote_requests?id=eq.${id}`, payload, {
    headers: { Prefer: 'return=representation' },
  })
  return data?.[0] ?? null
}

export async function getStatusHistory(quoteId) {
  const params = new URLSearchParams({
    select: '*',
    quote_id: `eq.${quoteId}`,
    order: 'created_at.desc',
  })
  const { data } = await restClient.get('/quote_status_history', { params })
  return data ?? []
}

export async function recordStatusChange({ quoteId, fromStatus, toStatus, note = '', actor = 'admin' }) {
  const { data } = await restClient.post(
    '/quote_status_history',
    { quote_id: quoteId, from_status: fromStatus, to_status: toStatus, note, actor },
    { headers: { Prefer: 'return=representation' } },
  )
  return data?.[0] ?? null
}

async function countQuotes(filters = {}) {
  const params = { select: 'id', limit: '1', ...filters }
  const response = await restClient.get('/quote_requests', {
    params,
    headers: { Prefer: 'count=exact' },
  })
  return parseTotal(response)
}

export async function getQuoteStats() {
  const today = new Date().toISOString().slice(0, 10)
  const [total, pending, accepted, rejected, todayCount] = await Promise.all([
    countQuotes(),
    countQuotes({ status: 'eq.pending' }),
    countQuotes({ status: 'eq.accepted' }),
    countQuotes({ status: 'eq.rejected' }),
    countQuotes({ created_at: `gte.${today}T00:00:00` }),
  ])
  return { total, pending, accepted, rejected, today: todayCount }
}

export async function getLatestQuotes(limit = 5) {
  const params = new URLSearchParams({
    select: QUOTE_SELECT,
    order: 'created_at.desc',
    limit: String(limit),
  })
  const { data } = await restClient.get('/quote_requests', { params })
  return data ?? []
}

export async function getRecentActivity(limit = 8) {
  const params = new URLSearchParams({
    select: '*',
    order: 'created_at.desc',
    limit: String(limit),
  })
  const { data } = await restClient.get('/quote_status_history', { params })
  return data ?? []
}
