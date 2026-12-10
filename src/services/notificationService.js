import { isFirebaseConfigured } from '../api/apiClient'
import { getNotifications, markNotificationsRead } from '../api/notificationsApi'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchNotifications(user, options = {}) {
  if (!isFirebaseConfigured) {
    await delay(300)
    return []
  }
  return getNotifications(user, options)
}

export async function markRead(ids, options = {}) {
  if (!isFirebaseConfigured) return
  await markNotificationsRead(ids, options)
}
