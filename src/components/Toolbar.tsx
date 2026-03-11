import { useState } from 'react'
import { useStore } from '@/store/useStore'
import { useLogData } from '@/hooks/useLogData'
import { format } from 'date-fns'

export function Toolbar() {
  const { logPath, refreshInterval, isLoading, error, lastUpdated, setLogPath, setRefreshInterval } = useStore()
  const { fetchLog } = useLogData()
  const [showSettings, setShowSettings] = useState(false)
  const [editPath, setEditPath] = useState(logPath)

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
      {/* Status */}
      {error ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 12, color: '#f87171',
          background: 'rgba(248,113,113,0.08)',
          border: '1px solid rgba(248,113,113,0.2)',
          padding: '4px 10px', borderRadius: 6,
        }}>
          ⚠️ {error}
        </div>
      ) : lastUpdated ? (
        <span style={{ fontSize: 12, color: '#52525b' }}>
          更新于 {format(lastUpdated, 'HH:mm:ss')}
        </span>
      ) : null}

      {/* Refresh button */}
      <button
        onClick={() => fetchLog()}
        disabled={isLoading}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '5px 12px', borderRadius: 6,
          border: '1px solid #3f3f46',
          background: 'transparent',
          color: '#a1a1aa',
          fontSize: 12,
          cursor: isLoading ? 'not-allowed' : 'pointer',
          opacity: isLoading ? 0.5 : 1,
          transition: 'all 0.1s',
        }}
      >
        <span style={{
          display: 'inline-block',
          animation: isLoading ? 'spin 0.8s linear infinite' : 'none',
        }}>↻</span>
        刷新
      </button>

      {/* Settings */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setShowSettings(!showSettings)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 6,
            border: `1px solid ${showSettings ? '#7c3aed' : '#3f3f46'}`,
            background: showSettings ? 'rgba(124,58,237,0.1)' : 'transparent',
            color: showSettings ? '#a78bfa' : '#71717a',
            fontSize: 12, cursor: 'pointer',
          }}
        >
          ⚙ 设置
        </button>

        {showSettings && (
          <div style={{
            position: 'absolute', right: 0, top: '100%', marginTop: 8,
            width: 300, background: '#18181b',
            border: '1px solid #3f3f46',
            borderRadius: 10, boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            zIndex: 50, padding: 16,
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#e4e4e7', marginBottom: 12 }}>设置</div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11, color: '#71717a', display: 'block', marginBottom: 4 }}>
                日志文件路径
              </label>
              <input
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: '#111113', border: '1px solid #3f3f46',
                  borderRadius: 6, padding: '6px 10px',
                  fontSize: 12, color: '#d4d4d8', fontFamily: 'monospace',
                  outline: 'none',
                }}
                value={editPath}
                onChange={(e) => setEditPath(e.target.value)}
                onBlur={() => setLogPath(editPath)}
                onKeyDown={(e) => e.key === 'Enter' && setLogPath(editPath)}
              />
            </div>

            <div>
              <label style={{ fontSize: 11, color: '#71717a', display: 'block', marginBottom: 4 }}>
                刷新间隔：{refreshInterval / 1000}s
              </label>
              <input
                type="range" min={1000} max={30000} step={1000}
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#7c3aed' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#52525b', marginTop: 2 }}>
                <span>1s</span><span>30s</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
