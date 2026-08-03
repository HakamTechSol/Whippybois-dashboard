import { authClient } from './apiClient'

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
