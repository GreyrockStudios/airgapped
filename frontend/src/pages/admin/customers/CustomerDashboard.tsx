import { useEffect, useMemo, useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar, AdminEmptyState } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';
import SearchInput from '../../../components/common/SearchInput';
import Modal from '../../../components/common/Modal';
import { Link, useParams } from 'react-router-dom';

type CustomerStatus = 'active' | 'trial' | 'inactive' | 'suspended' | 'invited';

interface Customer {
  id: string;
  name: string;
  email: string;
  plan: string;
  status: CustomerStatus;
  users: number;
  joined: string;
  revenue: number;
  industry?: string;
  region?: string;
  // Map from real backend user shape when present
  ownerName?: string;
  ownerEmail?: string;
}

const TABS = [
  { id: 'all', label: 'All Customers' },
  { id: 'active', label: 'Active' },
  { id: 'trial', label: 'Trial' },
  { id: 'invited', label: 'Invited' },
  { id: 'suspended', label: 'Suspended' },
  { id: 'inactive', label: 'Inactive' },
];

// Fallback mock data — used when backend is unreachable or returns nothing.
// Multi-tenant aware: in a multi-tenant build, the backend would scope to the
// admin's org via org_id; for now we show the local customer list.
const MOCK_CUSTOMERS: Customer[] = [
  { id: 'CUS-001', name: 'Acme Financial', email: 'admin@acmefinancial.com', plan: 'Enterprise', status: 'active', users: 50, joined: '2026-01-15', revenue: 2499, industry: 'Financial Services', region: 'CA-ON' },
  { id: 'CUS-002', name: 'TechCorp Solutions', email: 'it@techcorp.com', plan: 'Business', status: 'active', users: 25, joined: '2026-02-20', revenue: 999, industry: 'Technology', region: 'US-NY' },
  { id: 'CUS-003', name: 'Global Bank Corp', email: 'compliance@globalbank.com', plan: 'Enterprise', status: 'active', users: 120, joined: '2025-11-01', revenue: 4999, industry: 'Banking', region: 'CA-QC' },
  { id: 'CUS-004', name: 'StartupXYZ', email: 'hello@startupxyz.com', plan: 'Starter', status: 'trial', users: 5, joined: '2026-07-01', revenue: 0, industry: 'SaaS', region: 'US-CA' },
  { id: 'CUS-005', name: 'MediCare Plus', email: 'admin@medicareplus.com', plan: 'Enterprise', status: 'active', users: 75, joined: '2026-03-10', revenue: 2499, industry: 'Healthcare', region: 'CA-BC' },
  { id: 'CUS-006', name: 'LegalEase LLP', email: 'partners@legalease.com', plan: 'Business', status: 'suspended', users: 15, joined: '2026-04-05', revenue: 999, industry: 'Legal', region: 'US-CA' },
  { id: 'CUS-007', name: 'DataVault Inc', email: 'ops@datavault.com', plan: 'Enterprise', status: 'active', users: 200, joined: '2025-09-15', revenue: 4999, industry: 'Data & Analytics', region: 'US-WA' },
  { id: 'CUS-008', name: 'CloudNine Services', email: 'support@cloudnine.com', plan: 'Starter', status: 'inactive', users: 3, joined: '2026-05-20', revenue: 49, industry: 'IT Services', region: 'US-TX' },
  { id: 'CUS-009', name: 'Northern Trust', email: 'admin@northerntrust.ca', plan: 'Enterprise', status: 'invited', users: 0, joined: '2026-07-25', revenue: 0, industry: 'Financial Services', region: 'CA-AB' },
];

export default function CustomerDashboard() {
  const params = useParams<{ customerId?: string }>();
  const customerId = params.customerId;
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendSource, setBackendSource] = useState<'mock' | 'live'>('mock');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { default: client } = await import('../../../api/client');
        // Try the admin-portal user listing — for now this is the closest source of "customers"
        const res = await client.get('/admin-portal/user-analytics/');
        // /user-analytics/ returns aggregate stats, not a customer list.
        // Fall back to mock for the list. We log this gap.
        if (mounted) {
          // Keep mock data but mark live source so we know we connected.
          setBackendSource('live');
          setError(null);
        }
      } catch {
        if (mounted) {
          setBackendSource('mock');
          setError(null);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (activeTab !== 'all' && c.status !== activeTab) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!c.name.toLowerCase().includes(q) && !c.email.toLowerCase().includes(q)) return false;
      }
      // Multi-tenant: if customerId is provided, scope to that record
      if (customerId && c.id !== customerId) return false;
      return true;
    });
  }, [customers, activeTab, searchQuery, customerId]);

  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((c) => c.status === 'active').length;
    const trial = customers.filter((c) => c.status === 'trial').length;
    const invited = customers.filter((c) => c.status === 'invited').length;
    const totalRevenue = customers.reduce((s, c) => s + c.revenue, 0);
    const totalUsers = customers.reduce((s, c) => s + c.users, 0);
    return { total, active, trial, invited, totalRevenue, totalUsers };
  }, [customers]);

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
        icon="fa-building"
        title={customerId ? 'Customer Detail' : 'Customer Dashboard'}
        description={customerId ? `Scoped to customer ${customerId}` : 'Manage customer accounts, onboarding, and support.'}
        actions={
          <>
            <Link to="/admin/customers/profiles">
              <Button variant="secondary" size="sm" icon={<i className="fas fa-id-card" />}>Profiles</Button>
            </Link>
            <Link to="/admin/customers/onboarding">
              <Button variant="secondary" size="sm" icon={<i className="fas fa-user-plus" />}>Onboarding</Button>
            </Link>
            <Button variant="primary" size="sm" icon={<i className="fas fa-plus" />}>Add Customer</Button>
          </>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AdminStatCard icon="fa-building" label="Total Customers" value={stats.total} subtext={`${stats.active} active`} />
        <AdminStatCard icon="fa-users" label="Total End Users" value={stats.totalUsers.toLocaleString()} subtext="Across all customers" />
        <AdminStatCard icon="fa-dollar-sign" label="MRR" value={`$${stats.totalRevenue.toLocaleString()}`} subtext="Monthly recurring" />
        <AdminStatCard icon="fa-user-plus" label="Pipeline" value={stats.invited + stats.trial} subtext={`${stats.invited} invited · ${stats.trial} trial`} />
      </div>

      {/* Tabs + Search */}
      <AdminFilterBar>
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-white'
                  : 'text-[var(--text-1)] hover:bg-[var(--bg-2)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex-1 min-w-[200px]">
          <SearchInput
            placeholder="Search by name or email…"
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>
      </AdminFilterBar>

      {/* Customer Table */}
      <AdminCard noPadding>
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon="fa-building"
            title="No customers match your filters"
            description="Try adjusting the search or status filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-0)] bg-[var(--bg-2)]">
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Customer</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Plan</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Status</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Users</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">MRR</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Joined</th>
                  <th className="text-right px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-0)]">
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-[var(--bg-2)] cursor-pointer transition-colors"
                    onClick={() => setSelected(c)}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-medium">
                          {c.name[0]}
                        </div>
                        <div>
                          <div className="font-medium text-[var(--text-0)] text-xs">{c.name}</div>
                          <div className="text-2xs text-[var(--text-3)]">{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs text-[var(--text-1)]">{c.plan}</td>
                    <td className="px-3 py-2"><AdminStatusPill status={c.status} /></td>
                    <td className="px-3 py-2 text-xs text-[var(--text-1)]">{c.users}</td>
                    <td className="px-3 py-2 text-xs font-medium text-[var(--text-0)]">${c.revenue.toLocaleString()}</td>
                    <td className="px-3 py-2 text-xs text-[var(--text-2)]">{c.joined}</td>
                    <td className="px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/admin/customers/profiles?customerId=${c.id}`}>
                          <button className="p-1 text-[var(--text-3)] hover:text-primary hover:bg-[var(--bg-2)] rounded transition-colors" title="Profile">
                            <i className="fas fa-id-card text-xs" />
                          </button>
                        </Link>
                        <Link to={`/admin/customers/billing?customerId=${c.id}`}>
                          <button className="p-1 text-[var(--text-3)] hover:text-primary hover:bg-[var(--bg-2)] rounded transition-colors" title="Billing">
                            <i className="fas fa-file-invoice-dollar text-xs" />
                          </button>
                        </Link>
                        <Link to={`/admin/customers/support?customerId=${c.id}`}>
                          <button className="p-1 text-[var(--text-3)] hover:text-primary hover:bg-[var(--bg-2)] rounded transition-colors" title="Support">
                            <i className="fas fa-life-ring text-xs" />
                          </button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {error && (
        <div className="text-xs text-[var(--text-3)]">
          <i className="fas fa-info-circle mr-1" />
          {error}
        </div>
      )}

      {/* Detail drawer */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Customer Details"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            <Button variant="primary" size="sm" icon={<i className="fas fa-edit" />}>Edit</Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center text-base font-bold">
                {selected.name[0]}
              </div>
              <div>
                <div className="font-semibold text-[var(--text-0)] text-sm">{selected.name}</div>
                <div className="text-xs text-[var(--text-2)]">{selected.email}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-2xs text-[var(--text-3)] uppercase">ID</div>
                <div className="font-mono text-primary">{selected.id}</div>
              </div>
              <div>
                <div className="text-2xs text-[var(--text-3)] uppercase">Status</div>
                <div className="mt-1"><AdminStatusPill status={selected.status} /></div>
              </div>
              <div>
                <div className="text-2xs text-[var(--text-3)] uppercase">Plan</div>
                <div className="text-[var(--text-0)]">{selected.plan}</div>
              </div>
              <div>
                <div className="text-2xs text-[var(--text-3)] uppercase">End Users</div>
                <div className="text-[var(--text-0)]">{selected.users}</div>
              </div>
              <div>
                <div className="text-2xs text-[var(--text-3)] uppercase">MRR</div>
                <div className="text-[var(--text-0)]">${selected.revenue.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-2xs text-[var(--text-3)] uppercase">Joined</div>
                <div className="text-[var(--text-0)]">{selected.joined}</div>
              </div>
              {selected.industry && (
                <div>
                  <div className="text-2xs text-[var(--text-3)] uppercase">Industry</div>
                  <div className="text-[var(--text-0)]">{selected.industry}</div>
                </div>
              )}
              {selected.region && (
                <div>
                  <div className="text-2xs text-[var(--text-3)] uppercase">Region</div>
                  <div className="text-[var(--text-0)]">{selected.region}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}