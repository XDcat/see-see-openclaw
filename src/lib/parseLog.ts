import type { LogRecord, MessageItem, ParsedLogData, SessionGroup, UsageStats } from '@/types/log'

const emptyUsage = (): UsageStats => ({
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0,
  totalTokens: 0,
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
})

export function parseNDJSON(raw: string): LogRecord[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line) as LogRecord
      } catch {
        return null
      }
    })
    .filter((r): r is LogRecord => r !== null)
}

export function groupIntoSessions(records: LogRecord[]): ParsedLogData {
  const sessionMap = new Map<string, SessionGroup>()

  for (const record of records) {
    const key = record.sessionId

    if (!sessionMap.has(key)) {
      sessionMap.set(key, {
        sessionId: record.sessionId,
        sessionKey: record.sessionKey,
        provider: record.provider,
        modelId: record.modelId,
        workspaceDir: record.workspaceDir,
        requests: [],
        startTime: record.ts,
        endTime: record.ts,
        totalRounds: 0,
      })
    }

    const session = sessionMap.get(key)!

    if (record.ts < session.startTime) session.startTime = record.ts
    if (record.ts > session.endTime) session.endTime = record.ts

    if (record.stage === 'request') {
      session.requests.push(record)
      session.totalRounds = session.requests.length
    } else if (record.stage === 'usage') {
      session.usageRecord = record
    }
  }

  const sessions = Array.from(sessionMap.values()).sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
  )

  const globalUsage = emptyUsage()
  for (const session of sessions) {
    const u = session.usageRecord?.usage
    if (u) {
      globalUsage.input += u.input
      globalUsage.output += u.output
      globalUsage.cacheRead += u.cacheRead
      globalUsage.cacheWrite += u.cacheWrite
      globalUsage.totalTokens += u.totalTokens
      globalUsage.cost.input += u.cost.input
      globalUsage.cost.output += u.cost.output
      globalUsage.cost.cacheRead += u.cost.cacheRead
      globalUsage.cost.cacheWrite += u.cost.cacheWrite
      globalUsage.cost.total += u.cost.total
    }
  }

  return {
    sessions,
    totalRequests: records.filter((r) => r.stage === 'request').length,
    totalSessions: sessions.length,
    globalUsage,
  }
}

export function getContentString(content: MessageItem['content']): string {
  if (content === null || content === undefined) return ''
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part
        if (part && typeof part === 'object' && 'text' in part) return String(part.text ?? '')
        return ''
      })
      .join('')
  }
  return String(content)
}
