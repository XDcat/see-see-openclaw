import { useStore } from '@/store/useStore'

interface StatCardProps {
  icon: string
  label: string
  value: string | number
  sub?: string
  accent: string
}

function StatCard({ icon, label, value, sub, accent }: StatCardProps) {
  return (
    <div style={{
      background: '#111113',
      border: '1px solid #27272a',
      borderRadius: 12,
      padding: '16px 20px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 14,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        background: accent + '1a',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16, flexShrink: 0,
      }}>{icon}</div>
      <div>
        <div style={{ color: '#71717a', fontSize: 12, marginBottom: 4 }}>{label}</div>
        <div style={{ color: '#fafafa', fontSize: 22, fontWeight: 600, lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ color: '#52525b', fontSize: 11, marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  )
}

export function Dashboard() {
  const { parsedData } = useStore()
  if (!parsedData) return null

  const { totalSessions, totalRequests, globalUsage } = parsedData
  const totalCost = globalUsage.cost.total.toFixed(6)
  const totalTokens = globalUsage.totalTokens.toLocaleString()
  const cacheHitRate =
    globalUsage.input > 0
      ? ((globalUsage.cacheRead / (globalUsage.input + globalUsage.cacheRead)) * 100).toFixed(1) + '%'
      : '—'

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
      <StatCard icon="📡" label="会话数" value={totalSessions} accent="#8b5cf6" />
      <StatCard icon="💬" label="请求轮次" value={totalRequests} accent="#3b82f6" />
      <StatCard icon="⚡" label="总 Token" value={totalTokens} sub={`缓存命中率 ${cacheHitRate}`} accent="#f59e0b" />
      <StatCard icon="💰" label="总费用" value={`$${totalCost}`} accent="#10b981" />
    </div>
  )
}
