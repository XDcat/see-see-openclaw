import { useEffect, useCallback } from 'react'
import { parseNDJSON, groupIntoSessions } from '@/lib/parseLog'
import { useStore } from '@/store/useStore'

export function useLogData() {
  const { refreshInterval, setLoading, setError, setParsedData, setLastUpdated } = useStore()

  const fetchLog = useCallback(async () => {
    try {
      setError(null)
      const res = await fetch('/api/log')
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const json = await res.json() as { data: string }
      const records = parseNDJSON(json.data)
      const parsed = groupIntoSessions(records)
      setParsedData(parsed)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, setParsedData, setLastUpdated])

  useEffect(() => {
    setLoading(true)
    fetchLog()

    const timer = setInterval(fetchLog, refreshInterval)
    return () => clearInterval(timer)
  }, [fetchLog, refreshInterval, setLoading])

  return { fetchLog }
}
