import { useEffect, useMemo, useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar, AdminEmptyState } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';
import Table from '../../../components/common/Table';
import { useSearchParams } from 'react-router-dom';

interface CustomerInvoice {
  id: string;
  customerId: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'overdue' | 'refunded';
  plan: string;
  period: string;
}

const MOCK_INVOICES: CustomerInvoice[] = [
  { id: 'INV-AF-2026-07', customerId: 'CUS-001', date: '2026-07-01', description: 'Enterprise Plan', amount: 2499, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Jul 2026' },
  { id: 'INV-AF-2026-06', customerId: 'CUS-001', date: '2026-06-01', description: 'Enterprise Plan', amount: 2499, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Jun 2026' },
  { id: 'INV-AF-2026-05', customerId: 'CUS-001', date: '2026-05-01', description: 'Enterprise Plan + Add-ons', amount: 2749, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'May 2026' },
  { id: 'INV-AF-2026-04', customerId: 'CUS-001', date: '2026-04-01', description: 'Enterprise Plan', amount: 2499, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Apr 2026' },
  { id: 'INV-AF-2026-03', customerId: 'CUS-001', date: '2026-03-01', description: 'Enterprise Plan', amount: 2499, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Mar 2026' },
  { id: 'INV-TC-2026-07', customerId: 'CUS-002', date: '2026-07-01', description: 'Business Plan', amount: 999, currency: 'USD', status: 'pending', plan: 'Business', period: 'Jul 2026' },
  { id: 'INV-TC-2026-06', customerId: 'CUS-002', date: '2026-06-01', description: 'Business Plan', amount: 999, currency: 'USD', status: 'paid', plan: 'Business', period: 'Jun 2026' },
  { id: 'INV-GB-2026-07', customerId: 'CUS-003', date: '2026-07-01', description: 'Enterprise Plan', amount: 4999, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Jul 2026' },
  { id: 'INV-GB-2026-06', customerId: 'CUS-003', date: '2026-06-01', description: 'Enterprise Plan', amount: 4999, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Jun 2026' },
  { id: 'INV-MC-2026-07', customerId: 'CUS-005', date: '2026-07-01', description: 'Enterprise Plan', amount: 2499, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Jul 2026' },
  { id: 'INV-DV-2026-07', customerId: 'CUS-007', date: '2026-07-01', description: 'Enterprise Plan', amount: 4999, currency: 'USD', status: 'paid', plan: 'Enterprise', period: 'Jul 2026' },
  { id: 'INV-LE-2026-04', customerId: 'CUS-006', date: '2026-04-01', description: 'Business Plan (suspended)', amount: 999, currency: 'USD', status: 'overdue', plan: 'Business', period: 'Apr 2026' },
];

const CUSTOMER_LABELS: Record<string, string> = {
  'CUS-001': 'Acme Financial',
  'CUS-002': 'TechCorp Solutions',
  'CUS-003': 'Global Bank Corp',
  'CUS-004': 'StartupXYZ',
  'CUS-005': 'MediCare Plus',
  'CUS-006': 'LegalEase LLP',
  'CUS-007': 'DataVault Inc',
  'CUS-008': 'CloudNine Services',
  'CUS-009': 'Northern Trust',
};

export default function CustomerBilling() {
  const [searchParams] = useSearchParams();
  const scopedCustomerId = searchParams.get('customerId');
  const [invoices, setInvoices] = useState<CustomerInvoice[]>(MOCK_INVOICES);
  const [filterCustomer, setFilterCustomer] = useState<string>(scopedCustomerId || 'all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { default: client } = await import('../../../api/client');
        // No billing endpoint — graceful silent fallback
        await client.get('/admin-portal/overview/');
      } catch {
        // ignore
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // If scoped via URL, force the filter to that customer.
  useEffect(() => {
    if (scopedCustomerId) setFilterCustomer(scopedCustomerId);
  }, [scopedCustomerId]);

  const filtered = useMemo(() => {
    return invoices.filter((i) => {
      if (filterCustomer !== 'all' && i.customerId !== filterCustomer) return false;
      if (filterStatus !== 'all' && i.status !== filterStatus) return false;
      return true;
    });
  }, [invoices, filterCustomer, filterStatus]);

  const stats = useMemo(() => ({
    total: filtered.length,
    paid: filtered.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0),
    pending: filtered.filter((i) => i.status === 'pending').reduce((s, i) => s + i.amount, 0),
    overdue: filtered.filter((i) => i.status === 'overdue').reduce((s, i) => s + i.amount, 0),
  }), [filtered]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const columns = [
    {
      key: 'id', header: 'Invoice',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as CustomerInvoice;
        return <span className="text-xs font-mono text-primary">{inv.id}</span>;
      },
    },
    {
      key: 'customer', header: 'Customer',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as CustomerInvoice;
        return <span className="text-xs text-[var(--text-0)]">{CUSTOMER_LABELS[inv.customerId] ?? inv.customerId}</span>;
      },
    },
    {
      key: 'period', header: 'Period',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as CustomerInvoice;
        return <span className="text-xs text-[var(--text-2)]">{inv.period}</span>;
      },
    },
    {
      key: 'description', header: 'Description',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as CustomerInvoice;
        return <span className="text-xs text-[var(--text-1)]">{inv.description}</span>;
      },
    },
    {
      key: 'amount', header: 'Amount',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as CustomerInvoice;
        return <span className="text-xs font-medium text-[var(--text-0)]">${inv.amount.toLocaleString()}</span>;
      },
    },
    {
      key: 'status', header: 'Status',
      render: (row: Record<string, unknown>) => {
        const inv = row as unknown as CustomerInvoice;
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
        title="Customer Billing History"
        description={scopedCustomerId
          ? `Invoices for ${CUSTOMER_LABELS[scopedCustomerId] ?? scopedCustomerId}`
          : 'Per-customer invoice history across all accounts.'}
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<i className="fas fa-download" />}>Export CSV</Button>
            <Button variant="primary" size="sm" icon={<i className="fas fa-plus" />}>Manual Invoice</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AdminStatCard icon="fa-file-invoice" label="Invoices" value={stats.total} subtext={`${filtered.length} shown`} />
        <AdminStatCard icon="fa-check-circle" label="Paid" value={`$${stats.paid.toLocaleString()}`} subtext="Collected" />
        <AdminStatCard icon="fa-clock" label="Pending" value={`$${stats.pending.toLocaleString()}`} subtext="Awaiting payment" />
        <AdminStatCard icon="fa-exclamation-triangle" label="Overdue" value={`$${stats.overdue.toLocaleString()}`} subtext="Past due" />
      </div>

      <AdminFilterBar>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-2xs text-[var(--text-3)] uppercase font-medium">Customer:</span>
          <select
            value={filterCustomer}
            onChange={(e) => setFilterCustomer(e.target.value)}
            disabled={!!scopedCustomerId}
            className="bg-[var(--bg-0)] border border-[var(--border-0)] text-xs rounded px-2 py-1 text-[var(--text-0)] disabled:opacity-60"
          >
            <option value="all">All Customers</option>
            {Object.entries(CUSTOMER_LABELS).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
          <span className="text-2xs text-[var(--text-3)] uppercase font-medium ml-2">Status:</span>
          <div className="flex gap-1">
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
          </div>
        </div>
      </AdminFilterBar>

      <AdminCard noPadding>
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon="fa-file-invoice"
            title="No invoices match the selected filters"
            description="Try changing the customer or status filter."
          />
        ) : (
          <Table
            columns={columns}
            data={filtered as unknown as Record<string, unknown>[]}
            keyExtractor={(row) => (row as unknown as CustomerInvoice).id}
            emptyMessage="No invoices found"
          />
        )}
      </AdminCard>

      <div className="text-2xs text-[var(--text-3)]">
        <i className="fas fa-info-circle mr-1" />
        Backend billing endpoint is not yet wired (Stripe not configured). Showing fallback data.
      </div>
    </div>
  );
}