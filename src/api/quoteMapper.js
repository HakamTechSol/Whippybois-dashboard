import { Timestamp, serverTimestamp } from 'firebase/firestore'

export const BOOKINGS_COLLECTION = 'eventBookings'
export const HISTORY_COLLECTION = 'quote_status_history'
export const NOTIFICATIONS_COLLECTION = 'notifications'

const RESPONSE_FIELDS = [
  'responseTokenCheck',
  'quoteResponse',
  'status',
  'customerRespondedAt',
  'respondedAt',
  'rejectionReason',
  'updatedAt',
]

export { RESPONSE_FIELDS }

export function tsToIso(value) {
  if (!value) return null
  if (typeof value.toDate === 'function') return value.toDate().toISOString()
  if (value instanceof Date) return value.toISOString()
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function minutesToHours(minutes) {
  if (minutes === null || minutes === undefined || minutes === '') return null
  const num = Number(minutes)
  if (Number.isNaN(num)) return null
  if (num <= 24) return num
  return Math.round((num / 60) * 10) / 10
}

function timeFromIso(value) {
  if (!value || !String(value).includes('T')) return ''
  const match = String(value).match(/T(\d{2}:\d{2})/)
  return match ? match[1] : ''
}

export function statusToDashboard(data = {}) {
  const quoteResponse = data.quoteResponse || data.quote_response || 'none'
  switch (data.status) {
    case 'pending':
      return 'pending'
    case 'quoted':
    case 'approved':
      return 'quote_sent'
    case 'completed':
      return 'accepted'
    case 'cancelled':
      return quoteResponse === 'accepted' ? 'accepted' : 'rejected'
    case 'rejected':
      return 'rejected'
    default:
      return data.status || 'pending'
  }
}

export function budgetOf(data = {}) {
  const candidates = [data.budget, data.budgetMax, data.budget_max, data.budgetMin, data.budget_min, data.estimatedPrice]
  for (const candidate of candidates) {
    if (candidate !== null && candidate !== undefined && candidate !== '') {
      const num = Number(candidate)
      if (!Number.isNaN(num)) return num
    }
  }
  return null
}

export function mapQuoteDoc(snapOrData) {
  const data = typeof snapOrData?.data === 'function' ? snapOrData.data() : snapOrData || {}
  const id = snapOrData?.id || data.id
  const eventDate = tsToIso(data.eventDate || data.event_date)
  const location = data.location
  return {
    id,
    reference_id: data.referenceId || data.reference_id || id,
    customer_name: data.userName || data.customerName || data.customer_name || '',
    email: String(data.userEmail || data.email || ''),
    phone: data.userPhone || data.phone || '',
    event_type: data.eventType || data.event_type || '',
    event_date: eventDate,
    event_time: data.eventTime || data.event_time || timeFromIso(eventDate),
    duration: minutesToHours(data.durationMinutes ?? data.duration_minutes ?? data.duration),
    guest_count: data.numberOfPeople ?? data.guestCount ?? data.guest_count ?? null,
    location: typeof location === 'string' ? location : location?.address || '',
    budget: budgetOf(data),
    status: statusToDashboard(data),
    message: data.specialRequests ?? data.message ?? '',
    quoted_amount: data.adminQuote ?? data.quoted_amount ?? null,
    deposit_or_full: data.depositOrFull ?? data.deposit_or_full ?? null,
    quote_sent_at: tsToIso(data.quoteSentAt || data.quotedAt || data.quote_sent_at),
    admin_notes: data.adminNotes ?? data.admin_notes ?? '',
    rejection_reason: data.rejectionReason ?? data.rejection_reason ?? '',
    created_at: tsToIso(data.createdAt || data.created_at),
    updated_at: tsToIso(data.updatedAt || data.updated_at),
    quote_response: data.quoteResponse ?? 'none',
    responded_at: tsToIso(data.customerRespondedAt || data.respondedAt),
    response_token: data.responseToken || '',
    source: data.source || 'mobile',
  }
}

function sortValue(quote, key) {
  switch (key) {
    case 'customer_name':
    case 'status':
    case 'reference_id':
      return String(quote[key] ?? '')
    case 'event_date':
    case 'created_at':
    case 'updated_at':
    case 'quote_sent_at':
      return quote[key] ? new Date(quote[key]).getTime() : 0
    case 'budget':
    case 'guest_count':
    case 'quoted_amount':
      return Number(quote[key] ?? 0)
    default:
      return String(quote[key] ?? '')
  }
}

export function applyQuoteQuery(
  items,
  {
    page = 1,
    pageSize = 10,
    search = '',
    status = '',
    dateFrom = '',
    dateTo = '',
    sortBy = 'created_at',
    sortDir = 'desc',
  } = {},
) {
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
    const from = new Date(`${dateFrom}T00:00:00`).getTime()
    result = result.filter((q) => q.created_at && new Date(q.created_at).getTime() >= from)
  }
  if (dateTo) {
    const to = new Date(`${dateTo}T23:59:59`).getTime()
    result = result.filter((q) => q.created_at && new Date(q.created_at).getTime() <= to)
  }

  const dir = sortDir === 'asc' ? 1 : -1
  result.sort((a, b) => {
    const av = sortValue(a, sortBy)
    const bv = sortValue(b, sortBy)
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
    return String(av).localeCompare(String(bv)) * dir
  })

  const total = result.length
  const start = (page - 1) * pageSize
  return { items: result.slice(start, start + pageSize), total, page, pageSize }
}

function randomHex(length) {
  try {
    const bytes = new Uint8Array(length)
    crypto.getRandomValues(bytes)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    let output = ''
    for (let i = 0; i < length * 2; i += 1) {
      output += Math.floor(Math.random() * 16).toString(16)
    }
    return output
  }
}

export function generateReferenceId() {
  return `WB-${new Date().getFullYear()}-${randomHex(3).toUpperCase()}`
}

export function generateResponseToken() {
  return `${randomHex(24)}${Date.now().toString(36)}`
}

function coerceEventDate(value, time) {
  if (!value) return null
  if (typeof value?.toDate === 'function') return value.toDate()
  if (value instanceof Date) return value
  const text = String(value)
  if (text.includes('T')) {
    const parsed = new Date(text)
    return Number.isNaN(parsed.getTime()) ? null : parsed
  }
  const clock = time || '00:00'
  const parsed = new Date(`${text}T${clock}`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function buildBookingDoc(payload, { user = null, source = 'dashboard' } = {}) {
  const name = payload.full_name || payload.customer_name || payload.userName || user?.name || ''
  const email = String(payload.email || payload.userEmail || user?.email || '').trim().toLowerCase()
  const phone = payload.phone || payload.userPhone || ''
  const eventDate = coerceEventDate(payload.event_date, payload.event_time)
  const budgetMin = payload.budget_min ?? payload.budgetMin ?? null
  const budgetMax = payload.budget_max ?? payload.budgetMax ?? null
  const budget = payload.budget ?? budgetMax ?? budgetMin ?? null
  const locationInput = payload.location
  const location =
    typeof locationInput === 'string'
      ? { address: locationInput, lat: null, lng: null }
      : {
          address: locationInput?.address || '',
          lat: locationInput?.lat ?? null,
          lng: locationInput?.lng ?? null,
        }

  return {
    userId: user?.uid || user?.id || payload.userId || null,
    userEmail: email,
    userName: String(name || '').trim(),
    userPhone: String(phone || '').trim(),
    eventType: payload.event_type || payload.eventType || '',
    eventDate: eventDate ? Timestamp.fromDate(eventDate) : null,
    eventTime: payload.event_time || payload.eventTime || '',
    durationMinutes: payload.duration_minutes ?? payload.durationMinutes ?? null,
    numberOfPeople: payload.guest_count ?? payload.numberOfPeople ?? null,
    specialRequests: payload.message ?? payload.specialRequests ?? '',
    estimatedPrice: payload.estimated_price ?? payload.estimatedPrice ?? null,
    currency: payload.currency || 'GBP',
    location,
    budgetMin,
    budgetMax,
    budget,
    referenceId: payload.reference_id || payload.referenceId || generateReferenceId(),
    responseToken: payload.responseToken || generateResponseToken(),
    status: 'pending',
    adminQuote: null,
    adminNotes: '',
    quoteResponse: 'none',
    source,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
}

export function buildQuoteSentPatch(payload = {}) {
  return {
    status: 'quoted',
    adminQuote: Number(payload.quoted_amount ?? payload.adminQuote ?? 0),
    depositOrFull: payload.deposit_or_full ?? payload.depositOrFull ?? null,
    adminNotes: payload.admin_notes ?? payload.adminNotes ?? '',
    quoteResponse: 'none',
    quotedAt: serverTimestamp(),
    quoteSentAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
}

export function buildResponsePatch(decision, extra = {}) {
  if (decision === 'accepted') {
    return {
      status: 'completed',
      quoteResponse: 'accepted',
      rejectionReason: '',
      customerRespondedAt: serverTimestamp(),
      respondedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  }
  return {
    status: 'cancelled',
    quoteResponse: 'rejected',
    rejectionReason: extra.rejection_reason ?? extra.rejectionReason ?? '',
    customerRespondedAt: serverTimestamp(),
    respondedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
}

export function buildHistoryDoc({ quoteId, referenceId, customerName, fromStatus, toStatus, note = '', actor = 'admin' }) {
  return {
    quoteId,
    referenceId: referenceId || '',
    customerName: customerName || '',
    fromStatus: fromStatus || '',
    toStatus,
    note: note || '',
    actor,
    createdAt: serverTimestamp(),
  }
}

export function buildAdminNotification({ type = 'new_quote_request', quoteId, referenceId, title, message, email }) {
  return {
    type,
    title,
    message,
    body: message,
    quoteId,
    referenceId: referenceId || '',
    forAdmin: true,
    forCustomer: false,
    audience: 'admin',
    email: email || '',
    read: false,
    createdAt: serverTimestamp(),
    sentAt: serverTimestamp(),
  }
}

export function buildCustomerNotification({ type, quoteId, referenceId, title, message, userId, email }) {
  return {
    type,
    title,
    message,
    body: message,
    quoteId,
    bookingId: quoteId,
    referenceId: referenceId || '',
    userId: userId || null,
    customerId: userId || null,
    email: email || '',
    forAdmin: false,
    forCustomer: true,
    audience: 'customer',
    read: false,
    createdAt: serverTimestamp(),
    sentAt: serverTimestamp(),
  }
}

export function mapNotificationDoc(snapOrData) {
  const data = typeof snapOrData?.data === 'function' ? snapOrData.data() : snapOrData || {}
  const id = snapOrData?.id || data.id
  return {
    id,
    type: data.type || 'system',
    title: data.title || 'Notification',
    message: data.message ?? data.body ?? '',
    read: Boolean(data.read),
    quote_id: data.quoteId || data.quote_id || data.bookingId || null,
    reference_id: data.referenceId || '',
    email: data.email || '',
    user_id: data.userId || '',
    created_at: tsToIso(data.createdAt || data.created_at) || new Date().toISOString(),
  }
}

export function mapHistoryDoc(snapOrData) {
  const data = typeof snapOrData?.data === 'function' ? snapOrData.data() : snapOrData || {}
  return {
    id: snapOrData?.id || data.id,
    quote_id: data.quoteId || data.quote_id,
    reference_id: data.referenceId || '',
    customer_name: data.customerName || '',
    from_status: data.fromStatus || data.from_status || '',
    to_status: data.toStatus || data.to_status,
    note: data.note || '',
    actor: data.actor || 'admin',
    created_at: tsToIso(data.createdAt || data.created_at),
  }
}
