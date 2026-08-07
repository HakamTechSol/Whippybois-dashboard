import { authClient, restClient } from './apiClient'

export async function signIn({ email, password }) {
  const { data } = await authClient.post('/token?grant_type=password', {
    email,
    password,
  })
  const user = data?.user
    ? {
        id: data.user.id,
        email: data.user.email,
        role: data.user.role ?? 'authenticated',
        name: data.user.user_metadata?.full_name || data.user.email,
      }
    : null
  return { token: data?.access_token ?? null, user }
}

export async function signOut() {
  await authClient.post('/logout')
}

export async function getSessionUser() {
  const { data } = await authClient.get('/user')
  return data
}

/**
 * Whether the signed-in user is THE single administrator.
 * Backed by the public.is_admin() SECURITY DEFINER function (executable by any
 * authenticated user; returns true only for the row in public.admins).
 * @returns {Promise<boolean>}
 */
export async function checkIsAdmin() {
  const { data } = await restClient.post('/rpc/is_admin')
  return data === true
}
