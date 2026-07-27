import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill } from '../../components/admin/AdminShared';
import Table from '../../components/common/Table';

interface AIModelStat {
  name: string;
  provider: string;
  totalQueries: number;
  avgLatency: number;
  tokenUsage: number;
  errorRate: number;
  status: string;
}

const MOCK_MODELS: AIModelStat[] = [
  { name: 'Llama 3.1 8B', provider: 'Ollama (Local)', totalQueries: 8450, avgLatency: 850, tokenUsage: 1250000, errorRate: 0.8, status: 'active' },
  { name: 'Llama 3.1 70B', provider: 'Ollama (Local)', totalQueries: 1230, avgLatency: 3200, tokenUsage: 850000, errorRate: 1.2, status: 'active' },
  { name: 'Mistral 7B', provider: 'Ollama (Local)', totalQueries: 340, avgLatency: 720, tokenUsage: 180000, errorRate: 0.5, status: 'beta' },
  { name: 'DeepSeek V4', provider: 'Ollama Cloud', totalQueries: 2100, avgLatency: 1200, tokenUsage: 420000, errorRate: 2.1, status: 'active' },
  { name: 'GLM-5.1', provider: 'Ollama Cloud', totalQueries: 1800, avgLatency: 900, tokenUsage: 350000, errorRate: 1.5, status: 'active' },
];

const DAILY_QUERIES = [
  { date: 'Jul 19', queries: 180 },
  { date: 'Jul 20', queries: 220 },
  { date: 'Jul 21', queries: 195 },
  { date: 'Jul 22', queries: 310 },
  { date: 'Jul 23', queries: 285 },
  { date: 'Jul 24', queries: 340 },
  { date: 'Jul 25', queries: 270 },
];

const TOP_TOPICS = [
  { topic: 'Compliance Questions', count: 890, pct: 22 },
  { topic: 'Policy Lookups', count: 720, pct: 18 },
  { topic: 'Risk Analysis', count: 650, pct: 16 },
  { topic: 'Data Classification', count: 510, pct: 13 },
  { topic: 'Client Verification', count: 480, pct: 12 },
  { topic: 'Other', count: 760, pct: 19 },
];

export default function AIAnalytics() {
  const [timeRange, setTimeRange] = useState('7d');
  const totalQueries = DAILY_QUERIES.reduce((sum, d) => sum + d.queries, 0);
  const maxQueries = Math.max(...DAILY_QUERIES.map((d) => d.queries));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-chart-line"
        title="AI Analytics"
        description="Model performance, usage metrics, and query analytics."
        actions={
          <div className="flex gap-1">
            {['24h', '7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-primary text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-bg'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-chart-line" label="Total Queries" value={totalQueries.toLocaleString()} trend="Last 7 days" color="blue" />
        <AdminStatCard icon="fa-robot" label="Active Models" value={MOCK_MODELS.filter((m) => m.status === 'active').length} trend="All operational" color="purple" />
        <AdminStatCard icon="fa-bolt" label="Avg Latency" value="1.2s" trend="Within SLA" color="green" />
        <AdminStatCard icon="fa-coins" label="Tokens Used" value="3.05M" trend="This period" color="orange" />
      </div>

      {/* Daily Queries Chart */}
      <AdminCard title="Daily Queries" icon="fa-chart-bar">
        <div className="flex items-end gap-3 h-52">
          {DAILY_QUERIES.map((d) => (
            <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5">
              <div className="w-full relative" style={{ height: `${(d.queries / maxQueries) * 100}%` }}>
                <div className="absolute inset-0 bg-primary/20 rounded-t-lg">
                  <div className="absolute inset-0 bg-primary rounded-t-lg opacity-80 hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">{d.date}</span>
              <span className="text-xs font-medium text-text-primary dark:text-white">{d.queries}</span>
            </div>
          ))}
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Model Performance Table */}
        <AdminCard title="Model Performance" icon="fa-microchip" actions={<AdminStatusPill status="active" label="5 Models" />}>
          <Table
            columns={[
              { key: 'name', header: 'Model', render: (row) => {
                const m = row as unknown as AIModelStat;
                return (
                  <div>
                    <div className="text-sm font-medium text-text-primary dark:text-white">{m.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{m.provider}</div>
                  </div>
                );
              }},
              { key: 'totalQueries', header: 'Queries', render: (row) => {
                const m = row as unknown as AIModelStat;
                return <span className="text-sm text-gray-600 dark:text-gray-300">{m.totalQueries.toLocaleString()}</span>;
              }},
              { key: 'avgLatency', header: 'Latency', render: (row) => {
                const m = row as unknown as AIModelStat;
                return <span className="text-sm text-gray-600 dark:text-gray-300">{m.avgLatency}ms</span>;
              }},
              { key: 'errorRate', header: 'Errors', render: (row) => {
                const m = row as unknown as AIModelStat;
                return (
                  <span className={`text-sm font-medium ${m.errorRate > 2 ? 'text-red-600 dark:text-red-400' : m.errorRate > 1 ? 'text-amber-600 dark:text-amber-400' : 'text-green-600 dark:text-green-400'}`}>
                    {m.errorRate}%
                  </span>
                );
              }},
              { key: 'status', header: 'Status', render: (row) => {
                const m = row as unknown as AIModelStat;
                return <AdminStatusPill status={m.status} />;
              }},
            ]}
            data={MOCK_MODELS as unknown as Record<string, unknown>[]}
            keyExtractor={(row) => (row as unknown as AIModelStat).name}
            emptyMessage="No models found"
          />
        </AdminCard>

        {/* Top Topics */}
        <AdminCard title="Top Query Topics" icon="fa-tags">
          <div className="space-y-4">
            {TOP_TOPICS.map((t) => (
              <div key={t.topic}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-text-primary dark:text-white">{t.topic}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{t.count} ({t.pct}%)</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}