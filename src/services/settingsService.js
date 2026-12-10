import { isFirebaseConfigured } from '../api/apiClient'
import * as settingsApi from '../api/settingsApi'
import { getMockSettings } from './mockData'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

let mockSettings = null

function ensureMockSettings() {
  if (!mockSettings) mockSettings = getMockSettings()
  return mockSettings
}

export async function fetchBusinessSettings() {
  if (isFirebaseConfigured) return settingsApi.getBusinessSettings()
  await delay(250)
  return ensureMockSettings().business
}

export async function saveBusinessSettings(payload) {
  if (isFirebaseConfigured) return settingsApi.updateBusinessSettings(payload)
  await delay(400)
  ensureMockSettings().business = { ...ensureMockSettings().business, ...payload }
  return ensureMockSettings().business
}

export async function fetchSmtpSettings() {
  if (isFirebaseConfigured) return settingsApi.getSmtpSettings()
  await delay(250)
  return ensureMockSettings().smtp
}

export async function saveSmtpSettings(payload) {
  if (isFirebaseConfigured) return settingsApi.updateSmtpSettings(payload)
  await delay(400)
  ensureMockSettings().smtp = { ...ensureMockSettings().smtp, ...payload }
  return ensureMockSettings().smtp
}

export async function fetchCompanySettings() {
  if (isFirebaseConfigured) return settingsApi.getCompanySettings()
  await delay(250)
  return ensureMockSettings().company
}

export async function saveCompanySettings(payload) {
  if (isFirebaseConfigured) return settingsApi.updateCompanySettings(payload)
  await delay(400)
  ensureMockSettings().company = { ...ensureMockSettings().company, ...payload }
  return ensureMockSettings().company
}
