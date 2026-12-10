import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'

export const SETTINGS_DEFAULTS = {
  business: {
    business_name: 'Whippybois Event Rentals',
    business_email: 'hello@whippybois.com',
    business_phone: '+44 1753 000000',
    business_address: 'Slough, United Kingdom',
    business_website: 'https://whippybois.co.uk',
    business_hours: 'Mon - Sat, 9:00 AM - 7:00 PM',
  },
  smtp: {
    smtp_host: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_password: '',
    smtp_from_email: 'no-reply@whippybois.co.uk',
    smtp_from_name: 'Whippy Bois',
    smtp_secure: true,
  },
  company: {
    company_name: 'Whippy Bois Ltd',
    company_tax_id: '',
    company_email: 'billing@whippybois.co.uk',
    company_phone: '+44 1753 000000',
    company_website: 'https://whippybois.co.uk',
    company_address: 'Slough, United Kingdom',
    company_description: 'Ice cream van hire for events across Berkshire and London.',
  },
}

async function getSection(section) {
  const snapshot = await getDoc(doc(db, 'settings', section))
  const data = snapshot.exists() ? snapshot.data() : {}
  return { ...SETTINGS_DEFAULTS[section], ...data }
}

async function saveSection(section, payload) {
  const merged = { ...SETTINGS_DEFAULTS[section], ...payload }
  await setDoc(doc(db, 'settings', section), merged, { merge: true })
  return merged
}

export function getBusinessSettings() {
  return getSection('business')
}

export function updateBusinessSettings(payload) {
  return saveSection('business', payload)
}

export function getSmtpSettings() {
  return getSection('smtp')
}

export function updateSmtpSettings(payload) {
  return saveSection('smtp', payload)
}

export function getCompanySettings() {
  return getSection('company')
}

export function updateCompanySettings(payload) {
  return saveSection('company', payload)
}
