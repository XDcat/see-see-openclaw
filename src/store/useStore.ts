import { create } from 'zustand'
import type { ParsedLogData, SessionGroup } from '@/types/log'

interface AppState {
  logPath: string
  refreshInterval: number
  parsedData: ParsedLogData | null
  selectedSession: SessionGroup | null
  isLoading: boolean
  error: string | null
  lastUpdated: Date | null

  setLogPath: (path: string) => void
  setRefreshInterval: (ms: number) => void
  setParsedData: (data: ParsedLogData) => void
  setSelectedSession: (session: SessionGroup | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setLastUpdated: (date: Date) => void
}

export const useStore = create<AppState>((set) => ({
  logPath: '/tmp/open_claw_message.log',
  refreshInterval: 5000,
  parsedData: null,
  selectedSession: null,
  isLoading: false,
  error: null,
  lastUpdated: null,

  setLogPath: (path) => set({ logPath: path }),
  setRefreshInterval: (ms) => set({ refreshInterval: ms }),
  setParsedData: (data) => set({ parsedData: data }),
  setSelectedSession: (session) => set({ selectedSession: session }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setLastUpdated: (date) => set({ lastUpdated: date }),
}))
