import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { NOTIFICATIONS_COLLECTION, mapNotificationDoc } from './quoteMapper'

const MAX_NOTIFICATIONS = 50

function mergeAndSort(groups) {
  const map = new Map()
  groups.forEach((docs) => {
    docs.forEach((item) => map.set(item.id, item))
  })
  return [...map.values()]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, MAX_NOTIFICATIONS)
}

function customerQueries(user) {
  const queries = []
  if (user?.uid || user?.id) {
    const uid = user.uid || user.id
    queries.push(query(collection(db, NOTIFICATIONS_COLLECTION), where('userId', '==', uid), limit(200)))
    queries.push(
      query(collection(db, NOTIFICATIONS_COLLECTION), where('customerId', '==', uid), limit(200)),
    )
  }
  if (user?.email) {
    queries.push(
      query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where('email', '==', String(user.email).toLowerCase()),
        limit(200),
      ),
    )
  }
  return queries
}

export function subscribeNotifications(user, { isAdmin = false } = {}, onData, onError) {
  const snapshots = new Map()
  const unsubscribes = []
  let active = true

  const emit = () => {
    if (!active) return
    const groups = [...snapshots.values()].map((snapshot) => snapshot.map(mapNotificationDoc))
    onData(mergeAndSort(groups))
  }

  const listen = (firestoreQuery, key) => {
    const unsubscribe = onSnapshot(
      firestoreQuery,
      (snapshot) => {
        snapshots.set(key, snapshot.docs)
        emit()
      },
      (error) => onError?.(error),
    )
    unsubscribes.push(unsubscribe)
  }

  if (isAdmin) {
    listen(
      query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where('forAdmin', '==', true),
        limit(200),
      ),
      'admin',
    )
  } else if (user) {
    customerQueries(user).forEach((firestoreQuery, index) => listen(firestoreQuery, `customer-${index}`))
  }

  return () => {
    active = false
    unsubscribes.forEach((unsubscribe) => unsubscribe())
  }
}

export async function getNotifications(user, { isAdmin = false } = {}) {
  const queries = isAdmin
    ? [query(collection(db, NOTIFICATIONS_COLLECTION), where('forAdmin', '==', true), limit(200))]
    : customerQueries(user)

  const results = []
  for (const firestoreQuery of queries) {
    try {
      const snapshot = await getDocs(firestoreQuery)
      results.push(snapshot.docs)
    } catch {
      // ignore individual query failures (missing index / permissions)
    }
  }
  return mergeAndSort(results.map((docs) => docs.map(mapNotificationDoc)))
}

export async function markNotificationsRead(ids, { user = null, isAdmin = false } = {}) {
  if (!ids.length) return
  const batch = writeBatch(db)
  for (const id of ids) {
    batch.update(doc(db, NOTIFICATIONS_COLLECTION, id), { read: true })
  }
  try {
    await batch.commit()
  } catch {
    if (!user) return
    await Promise.all(
      ids.map((id) =>
        updateDoc(doc(db, NOTIFICATIONS_COLLECTION, id), { read: true }).catch(() => {}),
      ),
    )
  }
  return isAdmin
}
