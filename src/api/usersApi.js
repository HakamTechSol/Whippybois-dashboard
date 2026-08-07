import { restClient } from './apiClient'

/**
 * Fetch every registered user (auth.users) with per-user quote stats.
 * Backed by the public.admin_list_users() SECURITY DEFINER function, which
 * only returns rows to active admins.
 * @returns {Promise<Array>} list of users
 */
export async function getUsers() {
  const { data } = await restClient.get('/rpc/admin_list_users')
  return data ?? []
}
