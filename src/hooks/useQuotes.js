import { useCallback, useEffect, useMemo, useState } from 'react'
import { getErrorMessage, isFirebaseConfigured } from '../api/apiClient'
import { applyQuoteQuery } from '../api/quoteMapper'
import {
  fetchAllQuotes,
  fetchQuotes,
  sendQuote as sendQuoteService,
  subscribeQuotes,
} from '../services/quoteService'

export function useQuotes({ pageSize = 10 } = {}) {
  const [allQuotes, setAllQuotes] = useState([])
  const [demoQuotes, setDemoQuotes] = useState([])
  const [demoTotal, setDemoTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortDir, setSortDir] = useState('desc')

  const params = useMemo(
    () => ({ page, pageSize, search, status, dateFrom, dateTo, sortBy, sortDir }),
    [page, pageSize, search, status, dateFrom, dateTo, sortBy, sortDir],
  )

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    setLoading(true)
    const unsubscribe = subscribeQuotes(
      (items) => {
        setAllQuotes(items)
        setError(null)
        setLoading(false)
      },
      (err) => {
        setError(getErrorMessage(err))
        setLoading(false)
      },
    )
    return unsubscribe
  }, [])

  const loadDemo = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchQuotes(params)
      setDemoQuotes(result.items)
      setDemoTotal(result.total)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    if (isFirebaseConfigured) return
    loadDemo()
  }, [loadDemo])

  const reload = useCallback(async () => {
    if (!isFirebaseConfigured) {
      await loadDemo()
      return
    }
    try {
      setError(null)
      setAllQuotes(await fetchAllQuotes())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [loadDemo])

  const result = useMemo(() => {
    if (!isFirebaseConfigured) return { items: demoQuotes, total: demoTotal }
    return applyQuoteQuery(allQuotes, params)
  }, [allQuotes, demoQuotes, demoTotal, params])

  const handleSort = useCallback(
    (key) => {
      if (sortBy === key) {
        setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortBy(key)
        setSortDir('asc')
      }
    },
    [sortBy],
  )

  const sendQuote = useCallback(async (id, payload) => {
    await sendQuoteService(id, payload)
  }, [])

  return {
    quotes: result.items,
    total: result.total,
    loading,
    error,
    page,
    setPage,
    search,
    setSearch,
    status,
    setStatus,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    sortBy,
    sortDir,
    handleSort,
    sendQuote,
    reload,
  }
}
