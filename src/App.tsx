import { useStore } from '@/store/useStore'
import { useLogData } from '@/hooks/useLogData'
import { Dashboard } from '@/components/Dashboard'
import { SessionList } from '@/components/SessionList'
import { MessageViewer } from '@/components/MessageViewer'
import { TokenChart } from '@/components/TokenChart'
import { Toolbar } from '@/components/Toolbar'

function App() {
  const { parsedData, isLoading } = useStore()
  useLogData()

  return (
    <div style={{ minHeight: '100vh', background: '#09090b', color: '#fafafa', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid #27272a',
        background: 'rgba(9,9,11,0.9)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        flexShrink: 0,
      }}>
        <div style={{ maxWidth: 1600, margin: '0 auto', padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14,
            }}>🦀</div>
            <span style={{ fontWeight: 600, fontSize: 15, color: '#fafafa' }}>See-See OpenClaw</span>
            <span style={{ color: '#52525b', fontSize: 13 }}>· 日志可视化</span>
          </div>
          <div style={{ flex: 1 }}>
            <Toolbar />
          </div>
        </div>
      </header>

      {isLoading && !parsedData ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: '#52525b' }}>
          <div style={{
            width: 32, height: 32,
            border: '2px solid #7c3aed',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <span style={{ fontSize: 14 }}>正在加载日志数据…</span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', maxWidth: 1600, margin: '0 auto', width: '100%', padding: '20px 24px', gap: 20 }}>
          {/* Stats row */}
          <Dashboard />

          {/* Main 3-column layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 340px', gap: 16, flex: 1, minHeight: 0 }}>

            {/* Col 1: Session list */}
            <div style={{
              background: '#111113',
              border: '1px solid #27272a',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #27272a', flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>会话列表</span>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                <SessionList />
              </div>
            </div>

            {/* Col 2: Message viewer (main) */}
            <div style={{
              background: '#111113',
              border: '1px solid #27272a',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #27272a', flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>消息详情</span>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                <MessageViewer />
              </div>
            </div>

            {/* Col 3: Token chart */}
            <div style={{
              background: '#111113',
              border: '1px solid #27272a',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #27272a', flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>Token 用量</span>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                <TokenChart />
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}

export default App
