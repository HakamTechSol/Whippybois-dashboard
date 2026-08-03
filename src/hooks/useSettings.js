import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/apiClient'
import {
  fetchBusinessSettings,
  fetchCompanySettings,
  fetchSmtpSettings,
  saveBusinessSettings,
  saveCompanySettings,
  saveSmtpSettings,
} from '../services/settingsService'

export function useSettings() {
  const [business, setBusiness] = useState(null)
  const [smtp, setSmtp] = useState(null)
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)
  const [savingSection, setSavingSection] = useState(null)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [b, s, c] = await Promise.all([
        fetchBusinessSettings(),
        fetchSmtpSettings(),
        fetchCompanySettings(),
      ])
      setBusiness(b)
      setSmtp(s)
      setCompany(c)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const saveSection = useCallback(async (section, payload) => {
    setSavingSection(section)
    setError(null)
    try {
      if (section === 'business') {
        const saved = await saveBusinessSettings(payload)
        setBusiness(saved)
      } else if (section === 'smtp') {
        const saved = await saveSmtpSettings(payload)
        setSmtp(saved)
      } else {
        const saved = await saveCompanySettings(payload)
        setCompany(saved)
      }
      return true
    } catch (err) {
      throw new Error(getErrorMessage(err))
    } finally {
      setSavingSection(null)
    }
  }, [])

  return {
    business,
    smtp,
    company,
    loading,
    savingSection,
    error,
    saveSection,
    reload,
  }
}
