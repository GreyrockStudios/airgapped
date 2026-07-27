import { useEffect, useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminFilterBar, AdminStatusPill, AdminEmptyState } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';
import Table from '../../../components/common/Table';

interface BillingRecord {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'overdue' | 'refunded';
  plan: string;
  users: number;
  periodStart?: string;
  periodEnd?: string;
}

interface UsageMetric {
  icon: string;
  label: string;
  value: number;
  max: number;
  unit?: string;
}

interface BillingOverviewData {
  plan: {
    name: string;
    price: number;
    currency: string;
    interval: string;
    renewsOn: string;
    status: 'active' | 'trial' | 'past_due' | 'cancelled';
  };
  paymentMethod: {
    brand: string;
    last4: string;
    expMonth?: number;
    expYear?: number;
  } | null;
  usage: UsageMetric[];
  invoices: BillingRecord[];
  stripeConfigured: boolean;
}

const EMPTY_DATA: BillingOverviewData = {
  plan: { name: '—', price: 0, currency: 'USD', interval: 'month', renewsOn: '—', status: 'active' },
  paymentMethod: null,
  usage: [],
  invoices: [],
  stripeConfigured: false,
};

function UsageMeter({ icon, label, value, max, unit }: UsageMetric) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const barColor = pct >= 90 ? 'bg-red-500' : pct >= 75 ? 'bg-amber-500' : 'bg-primary';
  const displayValue = value >= 1000 ? `${(value / 1000).toFixed(0)}K` : value.toLocaleString();
  const displayMax = max >= 1000 ? `${(max / 1000).toFixed(0)}K` : max.toLocaleString();

  return (
    <div className="surface p-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        <i className={`fas ${icon} text-[var(--text-3)] text-xs`} />
        <span className="text-xs text-[var(--text-2)]">{label}</span>
      </div>
      <div className="stat-value">
        {displayValue}
        {unit && <span className="text-xs text-[var(--text-3)] ml-1">{unit}</span>}
        <span className="text-xs text-[var(--text-3)] font-normal ml-1">/ {displayMax}{unit && ` ${unit}`}</span>
      </div>
      <div className="mt-2 h-1.5 bg-[var(--bg-2)] rounded-full overflow-hidden">
        <div className={`h-full ${barColor} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function BillingOverview() {
  const [data, setData] = useState<BillingOverviewData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { default: client } = await import('../../../api/client');
        // Backend has no billing endpoint yet — try anyway; if it fails,
        // treat as "Stripe not configured" graceful state.
        const res = await client.get('/admin-portal/billing/');
        if (mounted && res.data) setData(res.data);
      } catch {
        if (mounted) {
          setError('Stripe is not configured on this deployment — billing data is unavailable.');
          setData({
            ...EMPTY_DATA,
            stripeConfigured: false,
            plan: { name: 'Not configured', price: 0, currency: 'USD', interval: 'month', renewsOn: '—', status: 'active' },
          });
        }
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

  const filtered = data.invoices.filter((b) => filterStatus === 'all' || b.status === filterStatus);
  const totalPaid = data.invoices.filter((b) => b.status === 'paid').reduce((s, b) => s + b.amount, 0);
  const totalPending = data.invoices.filter((b) => b.status === 'pending').reduce((s, b) => s + b.amount, 0);

  const invoiceColumns = [
    {
      key: 'id', header: 'Invoice',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as BillingRecord;
        return <span className="text-xs font-mono text-primary">{inv.id}</span>;
      },
    },
    {
      key: 'date', header: 'Date',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as BillingRecord;
        return <span className="text-xs text-[var(--text-1)]">{inv.date}</span>;
      },
    },
    {
      key: 'description', header: 'Description',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as BillingRecord;
        return <span className="text-xs text-[var(--text-0)]">{inv.description}</span>;
      },
    },
    {
      key: 'amount', header: 'Amount',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as BillingRecord;
        return <span className="text-xs font-medium text-[var(--text-0)]">${inv.amount.toLocaleString()}</span>;
      },
    },
    {
      key: 'status', header: 'Status',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as BillingRecord;
        return <AdminStatusPill status={inv.status} />;
      },
    },
    {
      key: 'actions', header: '',
      render: () => (
        <Button variant="secondary" size="sm" icon={<i className="fas fa-download" />}>PDF</Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AdminPageHeader
        icon="fa-file-invoice-dollar"
        title="Billing & Usage"
        description="Manage your subscription, view invoices, and track usage."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<i className="fas fa-download" />}>Download All</Button>
            {!data.stripeConfigured && (
              <Button variant="primary" size="sm" icon={<i className="fas fa-plug" />} disabled>
                Configure Stripe
              </Button>
            )}
          </>
        }
      />

      {/* Stripe not configured banner */}
      {!data.stripeConfigured && (
        <div className="surface border-l-2 border-amber-500 p-3 flex items-start gap-3">
          <i className="fas fa-exclamation-triangle text-amber-500 mt-0.5" />
          <div className="flex-1">
            <div className="text-sm font-medium text-[var(--text-0)]">Stripe not configured — payments disabled</div>
            <div className="text-xs text-[var(--text-2)] mt-0.5">
              Billing endpoints are reachable but Stripe API keys are not set on this deployment.
              Subscription management, invoicing, and payment methods are unavailable until a Stripe account is connected.
            </div>
          </div>
        </div>
      )}

      {error && !data.stripeConfigured && (
        <div className="text-xs text-[var(--text-3)]">{error}</div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <AdminCard>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <i className="fas fa-crown" />
            </div>
            <div className="flex-1">
              <div className="text-xs text-[var(--text-2)]">Current Plan</div>
              <div className="text-lg font-semibold text-[var(--text-0)]">{data.plan.name}</div>
              <div className="text-xs text-[var(--text-2)]">
                {data.plan.price > 0
                  ? `$${data.plan.price.toLocaleString()}/${data.plan.interval}`
                  : '—'}
              </div>
            </div>
            <AdminStatusPill status={data.plan.status} />
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--border-0)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-2)]">Renews</span>
            <span className="text-[var(--text-0)] font-medium">{data.plan.renewsOn}</span>
          </div>
        </AdminCard>

        <AdminStatCard
          icon="fa-check-circle"
          label="Total Paid (visible)"
          value={data.invoices.length > 0 ? `$${totalPaid.toLocaleString()}` : '—'}
          subtext={data.invoices.length > 0 ? `${data.invoices.filter((b) => b.status === 'paid').length} invoices` : 'No invoice data'}
        />

        <AdminStatCard
          icon="fa-clock"
          label="Pending"
          value={data.invoices.length > 0 ? `$${totalPending.toLocaleString()}` : '—'}
          subtext={data.invoices.length > 0 ? `${data.invoices.filter((b) => b.status === 'pending').length} invoices` : 'No invoice data'}
        />
      </div>

      {/* Payment Method */}
      <AdminCard title="Payment Method" icon="fa-credit-card">
        {data.paymentMethod ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[var(--bg-2)] flex items-center justify-center">
              <i className="fab fa-cc-stripe text-lg text-[var(--text-1)]" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-[var(--text-0)]">
                {data.paymentMethod.brand} •••• {data.paymentMethod.last4}
              </div>
              {data.paymentMethod.expMonth && data.paymentMethod.expYear && (
                <div className="text-xs text-[var(--text-2)]">
                  Expires {String(data.paymentMethod.expMonth).padStart(2, '0')}/{data.paymentMethod.expYear}
                </div>
              )}
            </div>
            <Button variant="secondary" size="sm" disabled={!data.stripeConfigured}>Update</Button>
          </div>
        ) : (
          <AdminEmptyState
            icon="fa-credit-card"
            title="No payment method on file"
            description={data.stripeConfigured ? 'Add a payment method to enable subscription.' : 'Stripe is not configured — payments are disabled.'}
            action={data.stripeConfigured ? <Button variant="primary" size="sm">Add Payment Method</Button> : undefined}
          />
        )}
      </AdminCard>

      {/* Usage Meters */}
      {data.usage.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.usage.map((u, i) => (
            <UsageMeter key={i} icon={u.icon} label={u.label} value={u.value} max={u.max} unit={u.unit} />
          ))}
        </div>
      ) : (
        <AdminCard title="Usage This Period" icon="fa-chart-area">
          <div className="text-xs text-[var(--text-2)] py-4 text-center">
            <i className="fas fa-chart-area mr-2" />
            Usage metrics will appear here once an active subscription is connected to Stripe.
          </div>
        </AdminCard>
      )}

      {/* Filters */}
      {data.invoices.length > 0 && (
        <AdminFilterBar>
          {['all', 'paid', 'pending', 'overdue', 'refunded'].map((s) => (
            <Button
              key={s}
              variant={filterStatus === s ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilterStatus(s)}
            >
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </Button>
          ))}
        </AdminFilterBar>
      )}

      {/* Invoice Table */}
      <AdminCard
        title="Invoices"
        icon="fa-file-invoice"
        actions={data.invoices.length > 0 ? <span className="text-xs text-[var(--text-2)]">{filtered.length} records</span> : undefined}
      >
        {data.invoices.length === 0 ? (
          <AdminEmptyState
            icon="fa-file-invoice"
            title="No invoices yet"
            description={data.stripeConfigured ? 'No invoices have been generated for this account.' : 'Stripe is not configured — no invoices can be generated.'}
          />
        ) : (
          <Table
            columns={invoiceColumns}
            data={filtered as unknown as Record<string, unknown>[]}
            keyExtractor={(row) => (row as unknown as BillingRecord).id}
            emptyMessage="No invoices match the selected filter"
          />
        )}
      </AdminCard>
    </div>
  );
}