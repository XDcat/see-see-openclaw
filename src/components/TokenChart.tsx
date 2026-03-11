import { useStore } from '@/store/useStore'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

export function TokenChart() {
  const { parsedData } = useStore()
  if (!parsedData) return null

  const sessionsWithUsage = parsedData.sessions.filter((s) => s.usageRecord?.usage)

  if (sessionsWithUsage.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160, color: '#52525b', fontSize: 13 }}>
        暂无 Token 用量数据
      </div>
    )
  }

  const data = sessionsWithUsage.map((s) => {
    const u = s.usageRecord!.usage!
    const label = s.sessionKey.replace('agent:', '').replace(':main', '') || s.sessionId.slice(0, 8)
    return { name: label, Input: u.input, Output: u.output, 'Cache R': u.cacheRead, 'Cache W': u.cacheWrite }
  })

  // Usage summary
  const g = parsedData.globalUsage
  const summaryItems = [
    { label: 'Input', value: g.input, color: '#6366f1' },
    { label: 'Output', value: g.output, color: '#8b5cf6' },
    { label: 'Cache Read', value: g.cacheRead, color: '#f59e0b' },
    { label: 'Cache Write', value: g.cacheWrite, color: '#10b981' },
    { label: 'Total', value: g.totalTokens, color: '#e4e4e7' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Summary grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {summaryItems.map(item => (
          <div key={item.label} style={{
            background: '#18181b',
            border: '1px solid #27272a',
            borderRadius: 8,
            padding: '8px 12px',
          }}>
            <div style={{ fontSize: 10, color: '#71717a', marginBottom: 2 }}>{item.label}</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: item.color, fontFamily: 'monospace' }}>
              {item.value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {/* Cost */}
      {g.cost.total > 0 && (
        <div style={{
          background: 'rgba(16,185,129,0.08)',
          border: '1px solid #065f46',
          borderRadius: 8,
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{ fontSize: 12, color: '#71717a' }}>总费用</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#34d399', fontFamily: 'monospace' }}>
            ${g.cost.total.toFixed(6)}
          </span>
        </div>
      )}

      {/* Bar chart */}
      {sessionsWithUsage.length > 0 && (
        <div>
          <div style={{ fontSize: 11, color: '#52525b', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            各会话分布
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="name" tick={{ fill: '#52525b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#52525b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: 8, fontSize: 12, color: '#d4d4d8' }}
                cursor={{ fill: 'rgba(139,92,246,0.06)' }}
              />
              <Legend wrapperStyle={{ fontSize: 11, color: '#71717a' }} />
              <Bar dataKey="Input" fill="#6366f1" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Output" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Cache R" fill="#f59e0b" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Cache W" fill="#10b981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
