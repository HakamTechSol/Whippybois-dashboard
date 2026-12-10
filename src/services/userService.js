import { isFirebaseConfigured } from '../api/apiClient'
import { getUsers } from '../api/usersApi'
import { getMockUsers } from './mockData'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchUsers() {
  if (isFirebaseConfigured) return getUsers()
  await delay(350)
  return getMockUsers()
}
