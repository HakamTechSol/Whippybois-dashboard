import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { isAllowlistedAdminEmail } from './authApi'
import { BOOKINGS_COLLECTION, tsToIso } from './quoteMapper'

const ADMIN_ROLES = ['admin', 'administrator', 'superadmin']

function profileFromDoc(snapshot) {
  const data = snapshot.data() || {}
  const email = String(data.email || data.userEmail || '').trim().toLowerCase()
  return {
    id: snapshot.id,
    uid: snapshot.id,
    email,
    full_name: data.fullName || data.full_name || data.name || data.displayName || '',
    phone: data.phone || data.phoneNumber || '',
    role: String(data.role || '').toLowerCase(),
    created_at: tsToIso(data.createdAt || data.created_at || data.joinedAt),
    last_sign_in_at: tsToIso(data.lastSignInAt || data.last_sign_in_at || data.lastLoginAt || data.updatedAt),
  }
}

function quoteStatsByEmail(bookingDocs) {
  const stats = new Map()
  for (const snapshot of bookingDocs) {
    const data = snapshot.data() || {}
    const email = String(data.userEmail || '').trim().toLowerCase()
    if (!email) continue
    const entry = stats.get(email) || {
      total_quotes: 0,
      pending_quotes: 0,
      accepted_quotes: 0,
      rejected_quotes: 0,
    }
    entry.total_quotes += 1
    const dashboardStatus = statusOf(data)
    if (dashboardStatus === 'pending') entry.pending_quotes += 1
    if (dashboardStatus === 'accepted') entry.accepted_quotes += 1
    if (dashboardStatus === 'rejected') entry.rejected_quotes += 1
    stats.set(email, entry)
  }
  return stats
}

function statusOf(data) {
  switch (data.status) {
    case 'pending':
      return 'pending'
    case 'quoted':
    case 'approved':
      return 'quote_sent'
    case 'completed':
      return 'accepted'
    case 'cancelled':
      return data.quoteResponse === 'accepted' ? 'accepted' : 'rejected'
    case 'rejected':
      return 'rejected'
    default:
      return 'pending'
  }
}

export async function getUsers() {
  const [bookingsSnap, usersSnap, customersSnap] = await Promise.all([
    getDocs(query(collection(db, BOOKINGS_COLLECTION), orderBy('createdAt', 'desc'), limit(1000))).catch(
      () => ({ docs: [] }),
    ),
    getDocs(collection(db, 'users')).catch(() => ({ docs: [] })),
    getDocs(collection(db, 'customers')).catch(() => ({ docs: [] })),
  ])

  const byEmail = new Map()

  const add = (profile) => {
    const email = String(profile.email || '').trim().toLowerCase()
    if (!email) return
    const existing = byEmail.get(email) || {
      id: profile.uid || profile.id || email,
      email,
      full_name: '',
      created_at: null,
      last_sign_in_at: null,
      role: '',
      is_admin: false,
    }
    byEmail.set(email, {
      ...existing,
      ...Object.fromEntries(Object.entries(profile).filter(([, value]) => value !== null && value !== undefined && value !== '')),
      id: existing.id,
      email,
    })
  }

  for (const snapshot of usersSnap.docs) add(profileFromDoc(snapshot))
  for (const snapshot of customersSnap.docs) add(profileFromDoc(snapshot))

  const stats = quoteStatsByEmail(bookingsSnap.docs)

  return [...byEmail.values()]
    .map((user) => {
      const userStats = stats.get(user.email) || {
        total_quotes: 0,
        pending_quotes: 0,
        accepted_quotes: 0,
        rejected_quotes: 0,
      }
      return {
        ...user,
        ...userStats,
        is_admin:
          ADMIN_ROLES.includes(user.role) || isAllowlistedAdminEmail(user.email),
      }
    })
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
}
