export interface ToolCall {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

export interface MessageItem {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | ContentPart[] | null
  tool_calls?: ToolCall[]
  tool_call_id?: string
  name?: string
}

export interface ContentPart {
  type: string
  text?: string
  [key: string]: unknown
}

export interface ToolDef {
  type: string
  function?: {
    name: string
    description?: string
    parameters?: unknown
  }
}

export interface RequestPayload {
  model: string
  messages: MessageItem[]
  stream?: boolean
  store?: boolean
  max_completion_tokens?: number
  tools?: ToolDef[]
}

export interface UsageCost {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
  total: number
}

export interface UsageStats {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
  totalTokens: number
  cost: UsageCost
}

export interface LogRecord {
  runId: string
  sessionId: string
  sessionKey: string
  provider: string
  modelId: string
  modelApi: string
  workspaceDir: string
  ts: string
  stage: 'request' | 'usage'
  payload?: RequestPayload
  payloadDigest?: string
  usage?: UsageStats
}

export interface SessionGroup {
  sessionId: string
  sessionKey: string
  provider: string
  modelId: string
  workspaceDir: string
  requests: LogRecord[]
  usageRecord?: LogRecord
  startTime: string
  endTime: string
  totalRounds: number
}

export interface ParsedLogData {
  sessions: SessionGroup[]
  totalRequests: number
  totalSessions: number
  globalUsage: UsageStats
}
