import { useEffect, useMemo, useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar, AdminEmptyState } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';
import SearchInput from '../../../components/common/SearchInput';
import { useSearchParams } from 'react-router-dom';

type TicketStatus = 'open' | 'pending' | 'resolved' | 'closed';
type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

interface Ticket {
  id: string;
  customerId: string;
  customerName: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: string;
  createdAt: string;
  updatedAt: string;
  messages: number;
}

const MOCK_TICKETS: Ticket[] = [
  { id: 'TKT-1042', customerId: 'CUS-001', customerName: 'Acme Financial', subject: 'SSO login failure for new SAML endpoint', status: 'open', priority: 'high', assignee: 'Sarah Park', createdAt: '2026-07-26', updatedAt: '2026-07-27', messages: 4 },
  { id: 'TKT-1041', customerId: 'CUS-003', customerName: 'Global Bank Corp', subject: 'Compliance report export stuck at 60%', status: 'pending', priority: 'urgent', assignee: 'David Lee', createdAt: '2026-07-25', updatedAt: '2026-07-27', messages: 12 },
  { id: 'TKT-1040', customerId: 'CUS-005', customerName: 'MediCare Plus', subject: 'How do we add a custom PHI detection rule?', status: 'pending', priority: 'normal', assignee: 'Sarah Park', createdAt: '2026-07-24', updatedAt: '2026-07-26', messages: 3 },
  { id: 'TKT-1039', customerId: 'CUS-002', customerName: 'TechCorp Solutions', subject: 'Need API key rotation policy guidance', status: 'resolved', priority: 'normal', assignee: 'Maya Chen', createdAt: '2026-07-22', updatedAt: '2026-07-24', messages: 5 },
  { id: 'TKT-1038', customerId: 'CUS-007', customerName: 'DataVault Inc', subject: 'AI model latency spike at 09:00 UTC', status: 'open', priority: 'high', assignee: 'David Lee', createdAt: '2026-07-26', updatedAt: '2026-07-27', messages: 7 },
  { id: 'TKT-1037', customerId: 'CUS-001', customerName: 'Acme Financial', subject: 'Billing question — additional seats', status: 'closed', priority: 'low', assignee: 'Maya Chen', createdAt: '2026-07-15', updatedAt: '2026-07-18', messages: 2 },
  { id: 'TKT-1036', customerId: 'CUS-006', customerName: 'LegalEase LLP', subject: 'Account suspended — request reactivation', status: 'pending', priority: 'urgent', assignee: 'Sarah Park', createdAt: '2026-07-20', updatedAt: '2026-07-25', messages: 8 },
  { id: 'TKT-1035', customerId: 'CUS-009', customerName: 'Northern Trust', subject: 'Onboarding question — SSO configuration', status: 'open', priority: 'normal', assignee: 'Unassigned', createdAt: '2026-07-27', updatedAt: '2026-07-27', messages: 1 },
];

export default function CustomerSupport() {
  const [searchParams] = useSearchParams();
  const scopedCustomerId = searchParams.get('customerId');
  const [tickets, setTickets] = useState<Ticket[]>(MOCK_TICKETS);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | TicketStatus>('all');
  const [filterPriority, setFilterPriority] = useState<'all' | TicketPriority>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { default: client } = await import('../../../api/client');
        await client.get('/admin-portal/overview/'); // probe
      } catch {
        // silent
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (scopedCustomerId && t.customerId !== scopedCustomerId) return false;
      if (filterStatus !== 'all' && t.status !== filterStatus) return false;
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!t.subject.toLowerCase().includes(q) && !t.customerName.toLowerCase().includes(q) && !t.id.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [tickets, search, filterStatus, filterPriority, scopedCustomerId]);

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    pending: tickets.filter((t) => t.status === 'pending').length,
    urgent: tickets.filter((t) => t.priority === 'urgent').length,
  }), [tickets]);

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
        icon="fa-life-ring"
        title="Customer Support"
        description={scopedCustomerId ? `Tickets for this customer only` : 'Track and respond to customer support tickets.'}
        actions={
          <Button variant="primary" size="sm" icon={<i className="fas fa-plus" />}>New Ticket</Button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AdminStatCard icon="fa-inbox" label="Total Tickets" value={stats.total} />
        <AdminStatCard icon="fa-folder-open" label="Open" value={stats.open} subtext="Awaiting first response" />
        <AdminStatCard icon="fa-clock" label="Pending" value={stats.pending} subtext="Waiting on customer" />
        <AdminStatCard icon="fa-bolt" label="Urgent" value={stats.urgent} subtext="Priority escalated" />
      </div>

      <AdminFilterBar>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-2xs text-[var(--text-3)] uppercase font-medium">Status:</span>
          <div className="flex gap-1">
            {(['all', 'open', 'pending', 'resolved', 'closed'] as const).map((s) => (
              <Button key={s} variant={filterStatus === s ? 'primary' : 'secondary'} size="sm" onClick={() => setFilterStatus(s)}>
                {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </div>
          <span className="text-2xs text-[var(--text-3)] uppercase font-medium ml-2">Priority:</span>
          <div className="flex gap-1">
            {(['all', 'urgent', 'high', 'normal', 'low'] as const).map((p) => (
              <Button key={p} variant={filterPriority === p ? 'primary' : 'secondary'} size="sm" onClick={() => setFilterPriority(p)}>
                {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex-1 min-w-[200px]">
          <SearchInput placeholder="Search by subject, customer, ID…" value={search} onChange={setSearch} />
        </div>
      </AdminFilterBar>

      <AdminCard noPadding>
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon="fa-life-ring"
            title="No tickets match your filters"
            description="Try changing status, priority, or search."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-0)] bg-[var(--bg-2)]">
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">ID</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Customer</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Subject</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Status</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Priority</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Assignee</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Updated</th>
                  <th className="text-right px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-0)]">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-[var(--bg-2)] transition-colors">
                    <td className="px-3 py-2">
                      <span className="text-xs font-mono text-primary">{t.id}</span>
                      <div className="text-2xs text-[var(--text-3)]">{t.messages} msg</div>
                    </td>
                    <td className="px-3 py-2 text-xs text-[var(--text-0)]">{t.customerName}</td>
                    <td className="px-3 py-2 text-xs text-[var(--text-1)] max-w-[280px] truncate">{t.subject}</td>
                    <td className="px-3 py-2"><AdminStatusPill status={t.status} /></td>
                    <td className="px-3 py-2">
                      <span className={`text-2xs font-medium px-1.5 py-0.5 rounded ${
                        t.priority === 'urgent' ? 'bg-red-500/10 text-red-600' :
                        t.priority === 'high' ? 'bg-amber-500/10 text-amber-600' :
                        t.priority === 'normal' ? 'bg-blue-500/10 text-blue-600' :
                        'bg-[var(--bg-2)] text-[var(--text-3)]'
                      }`}>
                        {t.priority.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-[var(--text-1)]">{t.assignee}</td>
                    <td className="px-3 py-2 text-xs text-[var(--text-2)]">{t.updatedAt}</td>
                    <td className="px-3 py-2 text-right">
                      <button className="p-1 text-[var(--text-3)] hover:text-primary rounded transition-colors" title="Open">
                        <i className="fas fa-external-link-alt text-xs" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}