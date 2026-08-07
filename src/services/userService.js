import { isSupabaseConfigured } from '../api/apiClient'
import { getUsers } from '../api/usersApi'
import { getMockUsers } from './mockData'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchUsers() {
  if (isSupabaseConfigured) return getUsers()
  await delay(350)
  return getMockUsers()
}
