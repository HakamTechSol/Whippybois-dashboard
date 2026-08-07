import { restClient } from './apiClient'

/**
 * Fetch the signed-in user's notifications (RLS already restricts rows to the
 * caller's own email; the filter keeps the request explicit and small).
 * @returns {Promise<Array>} newest-first notifications
 */
export async function getNotifications() {
  const { data } = await restClient.get('/notifications', {
    params: {
      select: '*',
      order: 'created_at.desc',
      limit: 50,
    },
  })
  return data ?? []
}

/**
 * Mark a set of notification ids as read. Backed by the SECURITY DEFINER RPC
 * public.mark_notifications_read(uuid[]) which only touches the caller's rows.
 * @param {string[]} ids
 */
export async function markNotificationsRead(ids) {
  if (!ids.length) return
  await restClient.post('/rpc/mark_notifications_read', { p_ids: ids })
}
