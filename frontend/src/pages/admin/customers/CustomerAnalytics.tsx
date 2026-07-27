import { useEffect, useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';

interface AnalyticsData {
  totalCustomers: number;
  activeCustomers: number;
  trialCustomers: number;
  churn30d: number;
  growth30d: number;
  mrr: number;
  arr: number;
  arpu: number;
  npsScore: number;
  byPlan: { plan: string; customers: number; mrr: number }[];
  byRegion: { region: string; customers: number }[];
  monthlyTrend: { month: string; customers: number; mrr: number }[];
  topByUsage: { customer: string; tokens: number; storage: number; users: number }[];
}

const MOCK_DATA: AnalyticsData = {
  totalCustomers: 9,
  activeCustomers: 5,
  trialCustomers: 1,
  churn30d: 0,
  growth30d: 2,
  mrr: 16542,
  arr: 198504,
  arpu: 1838,
  npsScore: 47,
  byPlan: [
    { plan: 'Enterprise', customers: 4, mrr: 14996 },
    { plan: 'Business', customers: 2, mrr: 1998 },
    { plan: 'Starter', customers: 1, mrr: 49 },
  ],
  byRegion: [
    { region: 'CA-ON', customers: 1 },
    { region: 'CA-QC', customers: 1 },
    { region: 'CA-BC', customers: 1 },
    { region: 'CA-AB', customers: 1 },
    { region: 'US-NY', customers: 1 },
    { region: 'US-CA', customers: 2 },
    { region: 'US-WA', customers: 1 },
    { region: 'US-TX', customers: 1 },
  ],
  monthlyTrend: [
    { month: '2026-02', customers: 5, mrr: 8497 },
    { month: '2026-03', customers: 6, mrr: 9496 },
    { month: '2026-04', customers: 6, mrr: 10495 },
    { month: '2026-05', customers: 7, mrr: 12994 },
    { month: '2026-06', customers: 8, mrr: 13993 },
    { month: '2026-07', customers: 9, mrr: 16542 },
  ],
  topByUsage: [
    { customer: 'DataVault Inc', tokens: 18500000, storage: 38, users: 200 },
    { customer: 'Global Bank Corp', tokens: 12200000, storage: 27, users: 120 },
    { customer: 'MediCare Plus', tokens: 9100000, storage: 22, users: 75 },
    { customer: 'Acme Financial', tokens: 7600000, storage: 18, users: 50 },
    { customer: 'TechCorp Solutions', tokens: 4100000, storage: 11, users: 25 },
  ],
};

function SimpleBarChart({ data, valueKey, labelKey, color = 'bg-primary' }: { data: { [k: string]: string | number }[]; valueKey: string; labelKey: string; color?: string }) {
  const max = Math.max(...data.map((d) => Number(d[valueKey]) || 0));
  return (
    <div className="space-y-2">
      {data.map((d, i) => {
        const val = Number(d[valueKey]) || 0;
        const pct = max > 0 ? (val / max) * 100 : 0;
        return (
          <div key={i}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[var(--text-1)]">{d[labelKey] as string}</span>
              <span className="font-mono text-[var(--text-0)]">{val.toLocaleString()}</span>
            </div>
            <div className="h-2 bg-[var(--bg-2)] rounded-full overflow-hidden">
              <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Sparkline({ data, color = 'stroke-primary' }: { data: number[]; color?: string }) {
  if (data.length === 0) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 200;
  const height = 50;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-12">
      <polyline
        points={points}
        fill="none"
        className={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function CustomerAnalytics() {
  const [data, setData] = useState<AnalyticsData>(MOCK_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [range, setRange] = useState<'30d' | '90d' | '12mo'>('90d');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { default: client } = await import('../../../api/client');
        // Try user-analytics endpoint; not a 1:1 fit but closest thing
        const res = await client.get('/admin-portal/user-analytics/');
        if (mounted && res.data) {
          // Merge backend totals if available
          setData((prev) => ({
            ...prev,
            totalCustomers: res.data.total_users ?? prev.totalCustomers,
            activeCustomers: res.data.active_users ?? prev.activeCustomers,
          }));
        }
      } catch {
        // graceful fallback
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AdminPageHeader
        icon="fa-chart-pie"
        title="Customer Analytics"
        description="Trends, growth, and revenue metrics across the customer base."
        actions={
          <div className="flex gap-1">
            {(['30d', '90d', '12mo'] as const).map((r) => (
              <Button
                key={r}
                variant={range === r ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setRange(r)}
              >
                {r}
              </Button>
            ))}
          </div>
        }
      />

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AdminStatCard icon="fa-building" label="Total Customers" value={data.totalCustomers} subtext={`+${data.growth30d} this month`} />
        <AdminStatCard icon="fa-check-circle" label="Active" value={data.activeCustomers} subtext={`${data.trialCustomers} trial`} />
        <AdminStatCard icon="fa-dollar-sign" label="MRR" value={`$${data.mrr.toLocaleString()}`} subtext={`ARR $${(data.arr / 1000).toFixed(0)}K`} />
        <AdminStatCard icon="fa-user" label="ARPU" value={`$${data.arpu.toLocaleString()}`} subtext="Per customer / mo" />
      </div>

      {/* Growth + Churn */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <AdminCard title="Customer Growth (6mo)" icon="fa-chart-line">
          <Sparkline data={data.monthlyTrend.map((m) => m.customers)} />
          <div className="grid grid-cols-6 gap-1 mt-2 text-2xs text-[var(--text-3)]">
            {data.monthlyTrend.map((m) => (
              <div key={m.month} className="text-center">
                <div className="font-mono text-[var(--text-1)]">{m.customers}</div>
                <div>{m.month.slice(5)}</div>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard title="MRR Growth (6mo)" icon="fa-dollar-sign">
          <Sparkline data={data.monthlyTrend.map((m) => m.mrr)} color="stroke-emerald-500" />
          <div className="grid grid-cols-6 gap-1 mt-2 text-2xs text-[var(--text-3)]">
            {data.monthlyTrend.map((m) => (
              <div key={m.month} className="text-center">
                <div className="font-mono text-[var(--text-1)]">${(m.mrr / 1000).toFixed(1)}K</div>
                <div>{m.month.slice(5)}</div>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard title="Health Indicators" icon="fa-heartbeat">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-2)]">Churn (30d)</span>
              <span className="font-mono text-[var(--text-0)]">{data.churn30d}%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-2)]">Growth (30d)</span>
              <span className="font-mono text-emerald-600">+{data.growth30d}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-2)]">NPS Score</span>
              <span className="font-mono text-[var(--text-0)]">{data.npsScore}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-2)]">LTV (est.)</span>
              <span className="font-mono text-[var(--text-0)]">${(data.arpu * 24).toLocaleString()}</span>
            </div>
          </div>
        </AdminCard>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <AdminCard title="By Plan" icon="fa-layer-group">
          <SimpleBarChart data={data.byPlan.map((p) => ({ plan: p.plan, mrr: p.mrr }))} valueKey="mrr" labelKey="plan" />
          <div className="mt-3 pt-3 border-t border-[var(--border-0)] text-2xs text-[var(--text-3)] space-y-1">
            {data.byPlan.map((p) => (
              <div key={p.plan} className="flex justify-between">
                <span>{p.plan} customers</span>
                <span className="font-mono text-[var(--text-1)]">{p.customers}</span>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard title="By Region" icon="fa-globe">
          <SimpleBarChart data={data.byRegion.map((r) => ({ region: r.region, customers: r.customers }))} valueKey="customers" labelKey="region" color="bg-blue-500" />
        </AdminCard>
      </div>

      <AdminCard title="Top Customers by Usage" icon="fa-trophy">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border-0)]">
                <th className="text-left px-2 py-1.5 text-2xs font-medium text-[var(--text-3)] uppercase">Customer</th>
                <th className="text-right px-2 py-1.5 text-2xs font-medium text-[var(--text-3)] uppercase">AI Tokens</th>
                <th className="text-right px-2 py-1.5 text-2xs font-medium text-[var(--text-3)] uppercase">Storage</th>
                <th className="text-right px-2 py-1.5 text-2xs font-medium text-[var(--text-3)] uppercase">Users</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-0)]">
              {data.topByUsage.map((c) => (
                <tr key={c.customer}>
                  <td className="px-2 py-1.5 text-xs text-[var(--text-0)]">{c.customer}</td>
                  <td className="px-2 py-1.5 text-xs text-right font-mono text-[var(--text-1)]">{(c.tokens / 1000000).toFixed(1)}M</td>
                  <td className="px-2 py-1.5 text-xs text-right font-mono text-[var(--text-1)]">{c.storage} GB</td>
                  <td className="px-2 py-1.5 text-xs text-right font-mono text-[var(--text-1)]">{c.users}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      <div className="text-2xs text-[var(--text-3)]">
        <i className="fas fa-info-circle mr-1" />
        Analytics derived from user-analytics endpoint where available, fallback data otherwise.
      </div>
    </div>
  );
}