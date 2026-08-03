import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/apiClient'
import {
  acceptQuote as acceptQuoteService,
  fetchQuotes,
  rejectQuote as rejectQuoteService,
} from '../services/quoteService'
import { useAutoRefresh } from './useAutoRefresh'

export function useQuotes({ pageSize = 10 } = {}) {
  const [quotes, setQuotes] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortDir, setSortDir] = useState('desc')

  const reload = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true)
        setError(null)
      }
      try {
        const result = await fetchQuotes({
          page,
          pageSize,
          search,
          status,
          dateFrom,
          dateTo,
          sortBy,
          sortDir,
        })
        setQuotes(result.items)
        setTotal(result.total)
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [page, pageSize, search, status, dateFrom, dateTo, sortBy, sortDir],
  )

  useEffect(() => {
    reload()
  }, [reload])

  useAutoRefresh(() => reload({ silent: true }), 30000)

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

  const acceptQuote = useCallback(
    async (id, payload) => {
      await acceptQuoteService(id, payload)
      await reload()
    },
    [reload],
  )

  const rejectQuote = useCallback(
    async (id, payload) => {
      await rejectQuoteService(id, payload)
      await reload()
    },
    [reload],
  )

  return {
    quotes,
    total,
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
    acceptQuote,
    rejectQuote,
    reload,
  }
}
