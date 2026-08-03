import { restClient } from './apiClient'

async function getFirstRow(table) {
  const params = new URLSearchParams({ select: '*', limit: '1' })
  const { data } = await restClient.get(`/${table}`, { params })
  return data?.[0] ?? null
}

async function updateRow(table, id, payload) {
  const { data } = await restClient.patch(`/${table}?id=eq.${id}`, payload, {
    headers: { Prefer: 'return=representation' },
  })
  return data?.[0] ?? null
}

async function upsertRow(table, payload) {
  const { data } = await restClient.post(`/${table}`, payload, {
    headers: { Prefer: 'return=representation' },
  })
  return data?.[0] ?? null
}

export async function getBusinessSettings() {
  return getFirstRow('business_settings')
}

export async function updateBusinessSettings(payload) {
  const existing = await getBusinessSettings()
  if (existing?.id) return updateRow('business_settings', existing.id, payload)
  return upsertRow('business_settings', payload)
}

export async function getSmtpSettings() {
  return getFirstRow('smtp_settings')
}

export async function updateSmtpSettings(payload) {
  const existing = await getSmtpSettings()
  if (existing?.id) return updateRow('smtp_settings', existing.id, payload)
  return upsertRow('smtp_settings', payload)
}

export async function getCompanySettings() {
  return getFirstRow('company_settings')
}

export async function updateCompanySettings(payload) {
  const existing = await getCompanySettings()
  if (existing?.id) return updateRow('company_settings', existing.id, payload)
  return upsertRow('company_settings', payload)
}
