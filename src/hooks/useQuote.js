import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage, isFirebaseConfigured } from '../api/apiClient'
import {
  fetchQuote,
  fetchStatusHistory,
  sendQuote as sendQuoteService,
  subscribeQuote,
} from '../services/quoteService'

export function useQuote(id) {
  const [quote, setQuote] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const loadHistory = useCallback(async () => {
    if (!id) return
    try {
      setHistory(await fetchStatusHistory(id))
    } catch {
      // history is non-critical
    }
  }, [id])

  const reload = useCallback(
    async ({ silent = false } = {}) => {
      if (!id) return
      if (!silent) {
        setLoading(true)
        setError(null)
      }
      try {
        const [quoteData, historyData] = await Promise.all([
          fetchQuote(id),
          fetchStatusHistory(id),
        ])
        if (!quoteData) {
          setError('Quote not found.')
          return
        }
        setQuote(quoteData)
        setHistory(historyData)
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [id],
  )

  useEffect(() => {
    if (!id) return undefined
    if (!isFirebaseConfigured) {
      reload()
      return undefined
    }

    setLoading(true)
    const unsubscribe = subscribeQuote(
      id,
      (quoteData) => {
        if (!quoteData) {
          setQuote(null)
          setError('Quote not found.')
          setLoading(false)
          return
        }
        setQuote(quoteData)
        setError(null)
        setLoading(false)
        loadHistory()
      },
      (err) => {
        setError(getErrorMessage(err))
        setLoading(false)
      },
    )
    return unsubscribe
  }, [id, reload, loadHistory])

  const sendQuote = useCallback(
    async (payload) => {
      if (!quote) return null
      setSubmitting(true)
      try {
        await sendQuoteService(quote.id, payload)
        await reload({ silent: true })
        return true
      } catch (err) {
        throw new Error(getErrorMessage(err))
      } finally {
        setSubmitting(false)
      }
    },
    [quote, reload],
  )

  return {
    quote,
    history,
    loading,
    error,
    submitting,
    sendQuote,
    reload,
  }
}
