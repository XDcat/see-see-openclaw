import { useState } from 'react'
import { useStore } from '@/store/useStore'
import type { LogRecord, MessageItem, ToolCall } from '@/types/log'
import { format } from 'date-fns'

function getMessageText(content: MessageItem['content']): string {
  if (content === null || content === undefined) return ''
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((p) => {
        if (typeof p === 'string') return p
        if (p && typeof p === 'object' && 'text' in p) return String(p.text ?? '')
        return '[non-text content]'
      })
      .join('\n')
  }
  return '[unknown content]'
}

// Used for dedup comparison across rounds
function getMessageFingerprint(msg: MessageItem): string {
  const textPart = getMessageText(msg.content)
  const toolPart = msg.tool_calls ? JSON.stringify(msg.tool_calls) : ''
  return msg.role + '::' + textPart + '::' + toolPart
}

const ROLE_CONFIG: Record<string, { label: string; icon: string; border: string; bg: string; labelColor: string }> = {
  system: {
    label: 'SYSTEM',
    icon: '⚙️',
    border: '#78350f',
    bg: 'rgba(120,53,15,0.08)',
    labelColor: '#fbbf24',
  },
  user: {
    label: 'USER',
    icon: '👤',
    border: '#1d4ed8',
    bg: 'rgba(29,78,216,0.08)',
    labelColor: '#60a5fa',
  },
  assistant: {
    label: 'ASSISTANT',
    icon: '🤖',
    border: '#6d28d9',
    bg: 'rgba(109,40,217,0.08)',
    labelColor: '#a78bfa',
  },
  tool: {
    label: 'TOOL',
    icon: '🔧',
    border: '#374151',
    bg: 'rgba(55,65,81,0.15)',
    labelColor: '#9ca3af',
  },
}

// ── Tool calls block ──────────────────────────────────────────────────────────

function ToolCallItem({ tc }: { tc: ToolCall }) {
  const [expanded, setExpanded] = useState(false)
  let args: unknown = null
  let argsText = tc.function.arguments
  try {
    args = JSON.parse(tc.function.arguments)
    argsText = JSON.stringify(args, null, 2)
  } catch {
    // keep raw string
  }

  return (
    <div style={{
      border: '1px solid #1e3a5f',
      borderRadius: 7,
      overflow: 'hidden',
      background: 'rgba(14,30,60,0.35)',
    }}>
      {/* header */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 8,
          padding: '7px 10px', background: 'none', border: 'none', cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ fontSize: 13 }}>🛠</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#38bdf8', fontFamily: 'monospace' }}>
          {tc.function.name}
        </span>
        <span style={{ fontSize: 11, color: '#475569', marginLeft: 'auto' }}>{expanded ? '▲' : '▼'}</span>
      </button>
      {/* tool call id — always visible */}
      <div style={{
        padding: '0 10px 8px',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <span style={{ fontSize: 10, color: '#475569' }}>ID</span>
        <code style={{
          fontSize: 11, color: '#7dd3fc', fontFamily: 'monospace',
          background: 'rgba(0,0,0,0.3)', padding: '2px 8px', borderRadius: 4,
          letterSpacing: '0.02em', userSelect: 'all',
        }}>
          {tc.id}
        </code>
      </div>

      {/* arguments */}
      {expanded && (
        <div style={{ padding: '0 10px 10px' }}>
          <pre style={{
            margin: 0,
            fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
            fontSize: 11,
            lineHeight: 1.65,
            color: '#93c5fd',
            background: 'rgba(0,0,0,0.3)',
            padding: '8px 10px',
            borderRadius: 5,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}>
            {argsText}
          </pre>
        </div>
      )}
    </div>
  )
}

function ToolCallsBlock({ toolCalls }: { toolCalls: ToolCall[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
        Tool Calls × {toolCalls.length}
      </div>
      {toolCalls.map((tc) => (
        <ToolCallItem key={tc.id} tc={tc} />
      ))}
    </div>
  )
}

// ── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({ msg, isNew }: { msg: MessageItem; isNew?: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const text = getMessageText(msg.content)
  const hasText = text.trim().length > 0
  const hasToolCalls = (msg.tool_calls?.length ?? 0) > 0

  const PREVIEW_LEN = 600
  const isLong = text.length > PREVIEW_LEN
  const displayText = isLong && !expanded ? text.slice(0, PREVIEW_LEN) : text
  const cfg = ROLE_CONFIG[msg.role] ?? ROLE_CONFIG['tool']

  return (
    <div style={{
      border: `1px solid ${cfg.border}`,
      background: cfg.bg,
      borderRadius: 10,
      overflow: 'hidden',
      boxShadow: isNew ? `0 0 0 1px #166534` : undefined,
    }}>
      {/* Role header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 12px',
        borderBottom: `1px solid ${cfg.border}`,
        background: 'rgba(0,0,0,0.2)',
      }}>
        <span style={{ fontSize: 12 }}>{cfg.icon}</span>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: cfg.labelColor }}>
          {cfg.label}
        </span>
        {/* tool_call_id badge (for role=tool responses) */}
        {msg.tool_call_id && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontSize: 10, color: '#475569' }}>↩ call</span>
            <code style={{
              fontSize: 11, color: '#7dd3fc', fontFamily: 'monospace',
              background: 'rgba(0,0,0,0.35)', padding: '2px 8px', borderRadius: 4,
              letterSpacing: '0.02em', userSelect: 'all',
            }}>
              {msg.tool_call_id}
            </code>
          </span>
        )}
        {msg.name && (
          <span style={{ fontSize: 11, color: '#38bdf8', fontFamily: 'monospace' }}>
            {msg.name}
          </span>
        )}
        {hasToolCalls && (
          <span style={{
            fontSize: 10, background: 'rgba(14,30,60,0.6)', color: '#38bdf8',
            padding: '1px 7px', borderRadius: 4, fontWeight: 500,
          }}>
            {msg.tool_calls!.length} tool call{msg.tool_calls!.length > 1 ? 's' : ''}
          </span>
        )}
        {isNew && (
          <span style={{
            marginLeft: 'auto',
            fontSize: 10,
            background: '#14532d',
            color: '#4ade80',
            padding: '2px 7px',
            borderRadius: 4,
            fontWeight: 500,
          }}>
            ✨ 新增
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Text content */}
        {hasText && (
          <div>
            <pre style={{
              margin: 0,
              fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
              fontSize: 12,
              lineHeight: 1.75,
              color: '#d4d4d8',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}>
              {displayText}
              {isLong && !expanded && (
                <span style={{ color: '#52525b' }}>{'\n\n'}…</span>
              )}
            </pre>
            {isLong && (
              <button
                onClick={() => setExpanded(!expanded)}
                style={{
                  marginTop: 8, background: 'none', border: 'none',
                  padding: '4px 0', fontSize: 12, color: '#6366f1', cursor: 'pointer',
                }}
              >
                {expanded
                  ? '▲ 收起'
                  : `▼ 展开全部（${text.length.toLocaleString()} 字符）`}
              </button>
            )}
          </div>
        )}

        {/* null content hint */}
        {!hasText && !hasToolCalls && (
          <span style={{ fontSize: 12, color: '#3f3f46', fontStyle: 'italic' }}>（空内容）</span>
        )}

        {/* Tool calls */}
        {hasToolCalls && <ToolCallsBlock toolCalls={msg.tool_calls!} />}
      </div>
    </div>
  )
}

// ── Request round ─────────────────────────────────────────────────────────────

function RequestRound({
  record,
  index,
  prevMessages,
}: {
  record: LogRecord
  index: number
  prevMessages: MessageItem[]
}) {
  const [collapsed, setCollapsed] = useState(index > 0)
  const messages = record.payload?.messages ?? []
  const prevSet = new Set(prevMessages.map(getMessageFingerprint))
  const newMsgs = messages.filter((m) => !prevSet.has(getMessageFingerprint(m)))

  return (
    <div style={{ border: '1px solid #27272a', borderRadius: 10, overflow: 'hidden' }}>
      {/* Round header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px', background: collapsed ? '#111113' : '#161618',
          border: 'none', cursor: 'pointer', transition: 'background 0.1s',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = '#1c1c1f')}
        onMouseLeave={e => (e.currentTarget.style.background = collapsed ? '#111113' : '#161618')}
      >
        <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#52525b', minWidth: 24 }}>
          #{index + 1}
        </span>
        <span style={{ fontSize: 12, color: '#71717a', fontFamily: 'monospace' }}>
          {format(new Date(record.ts), 'HH:mm:ss.SSS')}
        </span>
        <span style={{ fontSize: 12, color: '#52525b' }}>{messages.length} 条消息</span>
        {newMsgs.length > 0 && (
          <span style={{ fontSize: 11, background: '#14532d', color: '#4ade80', padding: '2px 8px', borderRadius: 4 }}>
            +{newMsgs.length} 新增
          </span>
        )}
        <span style={{ marginLeft: 'auto', color: '#52525b', fontSize: 13 }}>
          {collapsed ? '▼' : '▲'}
        </span>
      </button>

      {/* Messages */}
      {!collapsed && (
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, background: '#0d0d0f' }}>
          {messages.map((msg, i) => (
            <MessageBubble
              key={i}
              msg={msg}
              isNew={!prevSet.has(getMessageFingerprint(msg))}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────

export function MessageViewer() {
  const { selectedSession } = useStore()

  if (!selectedSession) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: 300, color: '#3f3f46', gap: 12,
      }}>
        <span style={{ fontSize: 40 }}>🤖</span>
        <span style={{ fontSize: 14 }}>从左侧选择一个会话查看消息</span>
      </div>
    )
  }

  const { requests, sessionKey, sessionId } = selectedSession

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Session info header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingBottom: 12, borderBottom: '1px solid #27272a',
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#e4e4e7' }}>{sessionKey}</div>
          <div style={{ fontSize: 11, color: '#52525b', fontFamily: 'monospace', marginTop: 2 }}>{sessionId}</div>
        </div>
        <div style={{
          fontSize: 12, color: '#71717a', background: '#18181b',
          border: '1px solid #27272a', padding: '4px 10px', borderRadius: 6,
        }}>
          {requests.length} 轮请求
        </div>
      </div>

      {/* Rounds */}
      {requests.map((req, i) => (
        <RequestRound
          key={req.runId + i}
          record={req}
          index={i}
          prevMessages={i > 0 ? (requests[i - 1].payload?.messages ?? []) : []}
        />
      ))}
    </div>
  )
}
