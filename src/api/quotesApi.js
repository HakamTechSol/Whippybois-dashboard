import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import {
  BOOKINGS_COLLECTION,
  HISTORY_COLLECTION,
  NOTIFICATIONS_COLLECTION,
  applyQuoteQuery,
  buildAdminNotification,
  buildBookingDoc,
  buildCustomerNotification,
  buildHistoryDoc,
  buildQuoteSentPatch,
  buildResponsePatch,
  mapHistoryDoc,
  mapNotificationDoc,
  mapQuoteDoc,
  statusToDashboard,
} from './quoteMapper'

const MAX_QUOTES = 1000

function quoteQuery() {
  return query(
    collection(db, BOOKINGS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(MAX_QUOTES),
  )
}

async function addHistory(entry) {
  try {
    await addDoc(collection(db, HISTORY_COLLECTION), entry)
  } catch {
    // history is best-effort; the quote update itself must succeed
  }
}

async function addNotification(payload) {
  try {
    await addDoc(collection(db, NOTIFICATIONS_COLLECTION), payload)
  } catch {
    // notifications are best-effort
  }
}

export async function fetchAllQuotes() {
  const snapshot = await getDocs(quoteQuery())
  return snapshot.docs.map(mapQuoteDoc)
}

export function subscribeQuotes(onData, onError) {
  return onSnapshot(
    quoteQuery(),
    (snapshot) => onData(snapshot.docs.map(mapQuoteDoc)),
    (error) => onError?.(error),
  )
}

export function subscribeQuote(id, onData, onError) {
  return onSnapshot(
    doc(db, BOOKINGS_COLLECTION, id),
    (snapshot) => onData(snapshot.exists() ? mapQuoteDoc(snapshot) : null),
    (error) => onError?.(error),
  )
}

export async function getQuotes(params = {}) {
  return applyQuoteQuery(await fetchAllQuotes(), params)
}

export async function getQuote(id) {
  const snapshot = await getDoc(doc(db, BOOKINGS_COLLECTION, id))
  return snapshot.exists() ? mapQuoteDoc(snapshot) : null
}

export async function getMyQuotes(email, { max = 200 } = {}) {
  const uid = auth?.currentUser?.uid
  const normalized = String(email || '').trim().toLowerCase()
  const results = new Map()

  const collect = (snapshot) => {
    snapshot.docs.forEach((item) => results.set(item.id, mapQuoteDoc(item)))
  }

  if (uid) {
    try {
      const byUid = await getDocs(
        query(collection(db, BOOKINGS_COLLECTION), where('userId', '==', uid), limit(max)),
      )
      collect(byUid)
    } catch {
      // fall back to email query
    }
  }

  if (normalized) {
    try {
      const byEmail = await getDocs(
        query(
          collection(db, BOOKINGS_COLLECTION),
          where('userEmail', '==', normalized),
          limit(max),
        ),
      )
      collect(byEmail)
    } catch {
      // ignore and return whatever the uid query produced
    }
  }

  return [...results.values()].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
  )
}

export async function createQuote(payload) {
  const user = auth?.currentUser
  const booking = buildBookingDoc(payload, {
    user: user ? { uid: user.uid, email: user.email, name: user.displayName } : null,
    source: 'dashboard',
  })
  const document = await addDoc(collection(db, BOOKINGS_COLLECTION), booking)
  const mapped = mapQuoteDoc({ id: document.id, ...booking, createdAt: new Date(), updatedAt: new Date() })

  await addHistory(
    buildHistoryDoc({
      quoteId: document.id,
      referenceId: booking.referenceId,
      customerName: booking.userName,
      fromStatus: '',
      toStatus: 'pending',
      note: 'Quote request submitted',
      actor: 'customer',
    }),
  )

  await addNotification(
    buildAdminNotification({
      type: 'new_quote_request',
      quoteId: document.id,
      referenceId: booking.referenceId,
      title: 'New quote request',
      message: `${booking.userName || 'A customer'} requested a quote for ${booking.eventType || 'an event'}.`,
      email: booking.userEmail,
    }),
  )

  return mapped
}

export async function sendQuote(id, payload) {
  const snapshot = await getDoc(doc(db, BOOKINGS_COLLECTION, id))
  if (!snapshot.exists()) throw new Error('Quote not found.')
  const current = snapshot.data()
  const patch = buildQuoteSentPatch(payload)
  if (!current.responseToken) patch.responseToken = buildBookingResponseToken()

  await updateDoc(doc(db, BOOKINGS_COLLECTION, id), patch)

  await addHistory(
    buildHistoryDoc({
      quoteId: id,
      referenceId: current.referenceId,
      customerName: current.userName,
      fromStatus: current.status,
      toStatus: 'quoted',
      note: payload.admin_notes || 'Quote sent to customer',
      actor: 'admin',
    }),
  )

  await addNotification(
    buildCustomerNotification({
      type: 'quote_sent',
      quoteId: id,
      referenceId: current.referenceId,
      title: 'Your quote is ready',
      message: `${current.userName || 'Hi'}, your quote is ready to review.`,
      userId: current.userId,
      email: current.userEmail,
    }),
  )

  return getQuote(id)
}

function buildBookingResponseToken() {
  const bytes = new Uint8Array(24)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
    return `${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}${Date.now().toString(36)}`
  }
  return `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

export async function updateQuoteStatus(id, payload) {
  const snapshot = await getDoc(doc(db, BOOKINGS_COLLECTION, id))
  if (!snapshot.exists()) throw new Error('Quote not found.')
  const current = snapshot.data()

  const patch = { updatedAt: serverTimestamp() }
  const targetStatus = payload.status
  if (targetStatus === 'accepted' || targetStatus === 'completed') {
    Object.assign(patch, buildResponsePatch('accepted'))
  } else if (targetStatus === 'rejected' || targetStatus === 'cancelled') {
    Object.assign(patch, buildResponsePatch('rejected', payload))
  } else if (targetStatus === 'quote_sent' || targetStatus === 'quoted') {
    Object.assign(patch, buildQuoteSentPatch(payload))
  } else if (targetStatus) {
    patch.status = targetStatus
  }
  if (payload.admin_notes !== undefined) patch.adminNotes = payload.admin_notes
  if (payload.adminQuote !== undefined) patch.adminQuote = payload.adminQuote
  if (payload.depositOrFull !== undefined) patch.depositOrFull = payload.depositOrFull

  await updateDoc(doc(db, BOOKINGS_COLLECTION, id), patch)

  await addHistory(
    buildHistoryDoc({
      quoteId: id,
      referenceId: current.referenceId,
      customerName: current.userName,
      fromStatus: current.status,
      toStatus: patch.status,
      note: payload.rejection_reason || payload.admin_notes || '',
      actor: payload.actor || 'admin',
    }),
  )

  return getQuote(id)
}

export async function respondToQuote(id, decision, extra = {}) {
  const snapshot = await getDoc(doc(db, BOOKINGS_COLLECTION, id))
  if (!snapshot.exists()) throw new Error('Quote not found.')
  const current = snapshot.data()

  await updateDoc(doc(db, BOOKINGS_COLLECTION, id), buildResponsePatch(decision, extra))

  await addHistory(
    buildHistoryDoc({
      quoteId: id,
      referenceId: current.referenceId,
      customerName: current.userName,
      fromStatus: current.status,
      toStatus: decision === 'accepted' ? 'completed' : 'cancelled',
      note:
        extra.rejection_reason ||
        (decision === 'accepted' ? 'Accepted by customer' : 'Rejected by customer'),
      actor: 'customer',
    }),
  )

  await addNotification(
    buildAdminNotification({
      type: decision === 'accepted' ? 'quote_accepted' : 'quote_rejected',
      quoteId: id,
      referenceId: current.referenceId,
      title: decision === 'accepted' ? 'Quote accepted' : 'Quote rejected',
      message: `${current.userName || 'A customer'} ${
        decision === 'accepted' ? 'accepted' : 'rejected'
      } quote ${current.referenceId || id}.`,
      email: current.userEmail,
    }),
  )

  return getQuote(id)
}

export async function getStatusHistory(quoteId) {
  const snapshot = await getDocs(
    query(collection(db, HISTORY_COLLECTION), where('quoteId', '==', quoteId)),
  )
  return snapshot.docs
    .map(mapHistoryDoc)
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
}

export async function recordStatusChange({ quoteId, fromStatus, toStatus, note = '', actor = 'admin' }) {
  const quote = await getQuote(quoteId)
  const entry = buildHistoryDoc({
    quoteId,
    referenceId: quote?.reference_id,
    customerName: quote?.customer_name,
    fromStatus,
    toStatus,
    note,
    actor,
  })
  const document = await addDoc(collection(db, HISTORY_COLLECTION), entry)
  return { id: document.id, ...entry }
}

export async function getQuoteStats() {
  const quotes = await fetchAllQuotes()
  const today = new Date().toISOString().slice(0, 10)
  return {
    total: quotes.length,
    pending: quotes.filter((q) => q.status === 'pending').length,
    accepted: quotes.filter((q) => q.status === 'accepted').length,
    rejected: quotes.filter((q) => q.status === 'rejected').length,
    today: quotes.filter((q) => (q.created_at || '').slice(0, 10) === today).length,
  }
}

export async function getLatestQuotes(max = 5) {
  const snapshot = await getDocs(
    query(
      collection(db, BOOKINGS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(max),
    ),
  )
  return snapshot.docs.map(mapQuoteDoc)
}

export async function getRecentActivity(max = 8) {
  const snapshot = await getDocs(
    query(
      collection(db, HISTORY_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(max),
    ),
  )
  return snapshot.docs.map(mapHistoryDoc)
}

export { statusToDashboard, mapNotificationDoc }
