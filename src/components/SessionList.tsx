import { useStore } from '@/store/useStore'
import type { SessionGroup } from '@/types/log'
import { formatDistanceToNow, format } from 'date-fns'
import { zhCN } from 'date-fns/locale'

function SessionCard({
  session,
  isSelected,
  onClick,
}: {
  session: SessionGroup
  isSelected: boolean
  onClick: () => void
}) {
  const startDate = new Date(session.startTime)
  const usage = session.usageRecord?.usage

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        textAlign: 'left',
        padding: '10px 12px',
        borderRadius: 8,
        border: `1px solid ${isSelected ? '#7c3aed' : '#27272a'}`,
        background: isSelected ? 'rgba(124,58,237,0.12)' : 'transparent',
        cursor: 'pointer',
        transition: 'all 0.12s ease',
        marginBottom: 4,
        display: 'block',
      }}
      onMouseEnter={e => {
        if (!isSelected) (e.currentTarget as HTMLElement).style.background = '#1c1c1f'
      }}
      onMouseLeave={e => {
        if (!isSelected) (e.currentTarget as HTMLElement).style.background = 'transparent'
      }}
    >
      {/* Session key */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <span style={{ fontSize: 10, color: isSelected ? '#a78bfa' : '#52525b', fontFamily: 'monospace' }}>
          {session.sessionKey}
        </span>
      </div>

      {/* Provider */}
      <div style={{ fontSize: 13, color: isSelected ? '#e4e4e7' : '#a1a1aa', fontWeight: 500, marginBottom: 6 }}>
        {session.provider}
      </div>

      {/* Meta */}
      <div style={{ display: 'flex', gap: 10, fontSize: 11, color: '#52525b' }}>
        <span>🔄 {session.totalRounds} 轮</span>
        <span>🕐 {formatDistanceToNow(startDate, { addSuffix: true, locale: zhCN })}</span>
      </div>

      {/* Usage tokens */}
      {usage && usage.totalTokens > 0 && (
        <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
          {usage.input > 0 && (
            <span style={{ fontSize: 10, background: '#1e1b4b', color: '#818cf8', padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace' }}>
              in:{usage.input}
            </span>
          )}
          {usage.output > 0 && (
            <span style={{ fontSize: 10, background: '#2e1065', color: '#c084fc', padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace' }}>
              out:{usage.output}
            </span>
          )}
          {usage.cacheRead > 0 && (
            <span style={{ fontSize: 10, background: '#1c1917', color: '#a8a29e', padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace' }}>
              cache:{usage.cacheRead}
            </span>
          )}
        </div>
      )}

      {/* Time */}
      <div style={{ fontSize: 10, color: '#3f3f46', marginTop: 4, fontFamily: 'monospace' }}>
        {format(startDate, 'MM-dd HH:mm:ss')}
      </div>
    </button>
  )
}

export function SessionList() {
  const { parsedData, selectedSession, setSelectedSession } = useStore()
  if (!parsedData) return (
    <div style={{ padding: 16, color: '#52525b', fontSize: 13, textAlign: 'center' }}>暂无会话数据</div>
  )

  return (
    <div>
      {parsedData.sessions.map((session) => (
        <SessionCard
          key={session.sessionId}
          session={session}
          isSelected={selectedSession?.sessionId === session.sessionId}
          onClick={() =>
            setSelectedSession(
              selectedSession?.sessionId === session.sessionId ? null : session,
            )
          }
        />
      ))}
    </div>
  )
}
