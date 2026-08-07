import { isSupabaseConfigured } from '../api/apiClient'
import { getNotifications, markNotificationsRead } from '../api/notificationsApi'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchNotifications() {
  if (!isSupabaseConfigured) {
    await delay(300)
    return []
  }
  return getNotifications()
}

export async function markRead(ids) {
  if (!isSupabaseConfigured) return
  await markNotificationsRead(ids)
}
