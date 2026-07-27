import { useNavigate } from 'react-router-dom';

/*
 * Dashboard — Cockpit density, not marketing spacing.
 * 
 * Anti-patterns avoided:
 * - NO 4 identical KPI cards in a row (AI centroid)
 * - NO gradient icon containers (AI tell)
 * - NO rounded-2xl (template signature)
 * - NO glassmorphism on data surfaces
 * - Color ONLY for status, never decoration
 * - Varied section anatomy: KPI row → chart area → detail table → feed
 * - Mono font for all numerical values (tabular-nums)
 * - 4px base spacing, compact type scale
 */

type DeltaDir = 'up' | 'down' | 'neutral';

// KPI data — compact, data-dense
const metrics = [
  { label: 'Active Users', value: '47', delta: '+3', deltaDir: 'up' as DeltaDir, sub: 'this week' },
  { label: 'AI Sessions', value: '1,284', delta: '+12%', deltaDir: 'up' as DeltaDir, sub: 'this month' },
  { label: 'Models Online', value: '6/6', delta: 'All healthy', deltaDir: 'neutral' as DeltaDir, sub: '' },
  { label: 'Credits', value: '$2,847', delta: '75%', deltaDir: 'neutral' as DeltaDir, sub: 'remaining' },
];

const healthChecks = [
  { name: 'API Gateway', status: 'positive' as const, uptime: '99.9%', latency: '45ms' },
  { name: 'LLM Service', status: 'positive' as const, uptime: '99.8%', latency: '120ms' },
  { name: 'Vector DB', status: 'positive' as const, uptime: '99.7%', latency: '30ms' },
  { name: 'Auth Service', status: 'positive' as const, uptime: '100%', latency: '15ms' },
  { name: 'Storage', status: 'warning' as const, uptime: '98.5%', latency: '200ms' },
];

const recentActivity = [
  { user: 'Sarah J.', action: 'Created new chat session', time: '2m', icon: '+' },
  { user: 'Mike D.', action: 'Uploaded document to knowledge base', time: '15m', icon: '↑' },
  { user: 'Lisa W.', action: 'Updated user permissions', time: '1h', icon: '✎' },
  { user: 'John S.', action: 'Exported compliance report', time: '3h', icon: '↓' },
  { user: 'Emma G.', action: 'Registered new account', time: '5h', icon: '●' },
  { user: 'Alex T.', action: 'Model switched to Llama 3.1', time: '6h', icon: '⟳' },
  { user: 'Rachel K.', action: 'Revoked API key', time: '8h', icon: '✕' },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4 animate-fade-in">
      {/* KPI strip — horizontal, compact, no cards. Just data. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border-0">
        {metrics.map((m) => (
          <div key={m.label} className="surface p-3 flex flex-col">
            <div className="stat-label">{m.label}</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="stat-value">{m.value}</span>
              <span className={`text-xs font-medium ${
                m.deltaDir === 'up' ? 'status-positive' : 
                m.deltaDir === 'down' ? 'status-negative' : 
                'text-[var(--text-2)]'
              }`}>
                {(m.deltaDir as string) === 'up' && '↑ '}
                {(m.deltaDir as string) === 'down' && '↓ '}
                {m.delta}
              </span>
            </div>
            {m.sub && <span className="text-2xs text-[var(--text-3)]">{m.sub}</span>}
          </div>
        ))}
      </div>

      {/* Main grid — varied anatomy: health table (2/3) + feed (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* System Health — table, not cards. Data-ink maximized. */}
        <div className="lg:col-span-2 surface">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-0)]">
            <h2 className="section-header mb-0 pb-0 border-0">System Health</h2>
            <span className="text-2xs text-[var(--text-3)]">Live</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Status</th>
                <th className="num">Uptime</th>
                <th className="num">Latency</th>
              </tr>
            </thead>
            <tbody>
              {healthChecks.map((s) => (
                <tr key={s.name}>
                  <td className="font-medium text-[var(--text-0)]">{s.name}</td>
                  <td>
                    <span className="flex items-center gap-1.5">
                      <span className={`status-dot ${s.status}`} />
                      <span className={`text-xs font-medium ${
                        s.status === 'positive' ? 'status-positive' : 'status-warning'
                      }`}>
                        {s.status === 'positive' ? 'Online' : 'Degraded'}
                      </span>
                    </span>
                  </td>
                  <td className="num font-data text-[var(--text-1)]">{s.uptime}</td>
                  <td className="num font-data text-[var(--text-1)]">{s.latency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Activity feed — compact, monospaced times */}
        <div className="surface">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-0)]">
            <h2 className="section-header mb-0 pb-0 border-0">Activity</h2>
            <a href="#" className="text-2xs text-primary hover:text-primary-hover font-medium">View all</a>
          </div>
          <div className="divide-y divide-[var(--border-0)]">
            {recentActivity.map((a, i) => (
              <div key={i} className="flex items-center gap-2.5 px-4 py-2 hover:bg-[var(--bg-2)] transition-colors duration-80">
                <span className="w-6 h-6 rounded flex items-center justify-center text-xs font-mono bg-[var(--bg-2)] text-[var(--text-2)] flex-shrink-0">
                  {a.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-[var(--text-0)] font-medium">{a.user}</span>
                  <span className="text-xs text-[var(--text-2)] ml-1">{a.action}</span>
                </div>
                <span className="text-2xs font-data text-[var(--text-3)] flex-shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions — flat links, not gradient cards */}
      <div className="surface">
        <div className="flex items-center gap-6 px-4 py-2.5 border-b border-[var(--border-0)]">
          <h2 className="section-header mb-0 pb-0 border-0">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'New Chat', to: '/chat', key: '⌘N' },
            { label: 'Knowledge Base', to: '/knowledge', key: '⌘K' },
            { label: 'Compliance', to: '/admin/compliance', key: '' },
            { label: 'System Health', to: '/admin/health', key: '' },
          ].map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.to)}
              className="flex items-center justify-between px-4 py-3 text-left hover:bg-[var(--bg-2)] transition-colors duration-80 border-r border-[var(--border-0)] last:border-r-0"
            >
              <span className="text-sm font-medium text-[var(--text-0)]">{action.label}</span>
              {action.key && (
                <kbd className="text-2xs font-mono text-[var(--text-3)] bg-[var(--bg-2)] px-1.5 py-0.5 rounded-sm border border-[var(--border-0)]">
                  {action.key}
                </kbd>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Models overview — different anatomy than above. Dense mini table. */}
      <div className="surface">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-0)]">
          <h2 className="section-header mb-0 pb-0 border-0">Active Models</h2>
          <span className="text-2xs text-[var(--text-3)]">6 configured</span>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-6">
          {[
            { name: 'Llama 3.1 8B', status: 'positive', req: '1.2k', avg: '180ms' },
            { name: 'Mistral 7B', status: 'positive', req: '847', avg: '95ms' },
            { name: 'Phi-3 Mini', status: 'positive', req: '423', avg: '45ms' },
            { name: 'Gemma 2 9B', status: 'positive', req: '298', avg: '210ms' },
            { name: 'CodeLlama', status: 'positive', req: '156', avg: '150ms' },
            { name: 'Qwen 2.5 7B', status: 'positive', req: '89', avg: '120ms' },
          ].map((model) => (
            <div key={model.name} className="px-4 py-3 border-r border-[var(--border-0)] last:border-r-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`status-dot ${model.status}`} />
                <span className="text-xs font-medium text-[var(--text-0)] truncate">{model.name}</span>
              </div>
              <div className="flex gap-3">
                <span className="text-2xs text-[var(--text-3)]"><span className="font-data">{model.req}</span> req</span>
                <span className="text-2xs text-[var(--text-3)]"><span className="font-data">{model.avg}</span> avg</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}