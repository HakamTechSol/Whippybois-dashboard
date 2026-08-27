import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/apiClient'
import {
  fetchQuote,
  fetchStatusHistory,
  sendQuote as sendQuoteService,
} from '../services/quoteService'
import { useAutoRefresh } from './useAutoRefresh'

export function useQuote(id) {
  const [quote, setQuote] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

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
    reload()
  }, [reload])

  useAutoRefresh(() => reload({ silent: true }), 30000)

  const sendQuote = useCallback(
    async (payload) => {
      if (!quote) return null
      setSubmitting(true)
      try {
        await sendQuoteService(quote.id, payload)
        await reload()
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
