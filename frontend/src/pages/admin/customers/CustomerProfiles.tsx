import { useEffect, useMemo, useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar, AdminEmptyState } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';
import SearchInput from '../../../components/common/SearchInput';
import { useSearchParams } from 'react-router-dom';

interface Profile {
  id: string;
  customerId: string;
  customerName: string;
  contactName: string;
  contactEmail: string;
  role: string;
  phone?: string;
  status: 'active' | 'invited' | 'suspended';
  lastLogin?: string | null;
  createdAt: string;
}

const MOCK_PROFILES: Profile[] = [
  { id: 'P-001', customerId: 'CUS-001', customerName: 'Acme Financial', contactName: 'Jane Doe', contactEmail: 'jane@acmefinancial.com', role: 'Admin', phone: '+1-416-555-0101', status: 'active', lastLogin: '2026-07-26T10:12:00Z', createdAt: '2026-01-15' },
  { id: 'P-002', customerId: 'CUS-001', customerName: 'Acme Financial', contactName: 'Mark Singh', contactEmail: 'mark@acmefinancial.com', role: 'Compliance Lead', phone: '+1-416-555-0102', status: 'active', lastLogin: '2026-07-25T16:45:00Z', createdAt: '2026-01-20' },
  { id: 'P-003', customerId: 'CUS-002', customerName: 'TechCorp Solutions', contactName: 'Lina Park', contactEmail: 'lina@techcorp.com', role: 'Admin', status: 'active', lastLogin: '2026-07-26T08:30:00Z', createdAt: '2026-02-20' },
  { id: 'P-004', customerId: 'CUS-003', customerName: 'Global Bank Corp', contactName: 'Omar Hassan', contactEmail: 'omar@globalbank.com', role: 'CISO', status: 'active', lastLogin: '2026-07-26T11:00:00Z', createdAt: '2025-11-02' },
  { id: 'P-005', customerId: 'CUS-003', customerName: 'Global Bank Corp', contactName: 'Priya Rao', contactEmail: 'priya@globalbank.com', role: 'Compliance Officer', status: 'active', lastLogin: '2026-07-24T13:20:00Z', createdAt: '2025-11-10' },
  { id: 'P-006', customerId: 'CUS-004', customerName: 'StartupXYZ', contactName: 'Sam Chen', contactEmail: 'sam@startupxyz.com', role: 'Founder', status: 'invited', lastLogin: null, createdAt: '2026-07-22' },
  { id: 'P-007', customerId: 'CUS-005', customerName: 'MediCare Plus', contactName: 'Dr. Anika Roy', contactEmail: 'anika@medicareplus.com', role: 'Admin', status: 'active', lastLogin: '2026-07-25T19:00:00Z', createdAt: '2026-03-12' },
  { id: 'P-008', customerId: 'CUS-006', customerName: 'LegalEase LLP', contactName: 'Quinn Patel', contactEmail: 'quinn@legalease.com', role: 'Partner', status: 'suspended', lastLogin: '2026-06-01T10:00:00Z', createdAt: '2026-04-05' },
  { id: 'P-009', customerId: 'CUS-007', customerName: 'DataVault Inc', contactName: 'Riley Kim', contactEmail: 'riley@datavault.com', role: 'Admin', status: 'active', lastLogin: '2026-07-26T07:55:00Z', createdAt: '2025-09-16' },
  { id: 'P-010', customerId: 'CUS-009', customerName: 'Northern Trust', contactName: 'Taylor Wright', contactEmail: 'taylor@northerntrust.ca', role: 'Admin', status: 'invited', lastLogin: null, createdAt: '2026-07-25' },
];

export default function CustomerProfiles() {
  const [searchParams] = useSearchParams();
  const scopedCustomerId = searchParams.get('customerId');
  const [profiles, setProfiles] = useState<Profile[]>(MOCK_PROFILES);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | Profile['status']>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    // Try to fetch from backend; fall back to mock.
    (async () => {
      try {
        const { default: client } = await import('../../../api/client');
        // admin-portal does not currently expose a profile endpoint.
        // Future: GET /api/admin-portal/customers/<id>/profiles/
        await client.get('/admin-portal/overview/'); // warm probe
        if (mounted) setError(null);
      } catch {
        if (mounted) setError(null); // silent fallback
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    return profiles.filter((p) => {
      if (scopedCustomerId && p.customerId !== scopedCustomerId) return false;
      if (filterStatus !== 'all' && p.status !== filterStatus) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !p.contactName.toLowerCase().includes(q) &&
          !p.contactEmail.toLowerCase().includes(q) &&
          !p.customerName.toLowerCase().includes(q) &&
          !p.role.toLowerCase().includes(q)
        ) return false;
      }
      return true;
    });
  }, [profiles, search, filterStatus, scopedCustomerId]);

  const stats = useMemo(() => ({
    total: profiles.length,
    active: profiles.filter((p) => p.status === 'active').length,
    invited: profiles.filter((p) => p.status === 'invited').length,
    suspended: profiles.filter((p) => p.status === 'suspended').length,
  }), [profiles]);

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
        icon="fa-id-card"
        title="Customer Profiles"
        description={scopedCustomerId ? `Profiles for customer ${scopedCustomerId}` : 'Drill into the people behind each customer account.'}
        actions={
          <Button variant="primary" size="sm" icon={<i className="fas fa-user-plus" />}>Invite Profile</Button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AdminStatCard icon="fa-user" label="Total Profiles" value={stats.total} />
        <AdminStatCard icon="fa-check-circle" label="Active" value={stats.active} subtext="Currently signed in" />
        <AdminStatCard icon="fa-envelope" label="Invited" value={stats.invited} subtext="Awaiting acceptance" />
        <AdminStatCard icon="fa-ban" label="Suspended" value={stats.suspended} subtext="Access revoked" />
      </div>

      <AdminFilterBar>
        <div className="flex gap-1">
          {(['all', 'active', 'invited', 'suspended'] as const).map((s) => (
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
        <div className="flex-1 min-w-[200px]">
          <SearchInput placeholder="Search by name, email, role…" value={search} onChange={setSearch} />
        </div>
      </AdminFilterBar>

      <AdminCard noPadding>
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon="fa-id-card"
            title="No profiles match your filters"
            description="Try adjusting search or status."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-0)] bg-[var(--bg-2)]">
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Contact</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Customer</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Role</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Status</th>
                  <th className="text-left px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Last Login</th>
                  <th className="text-right px-3 py-2 text-2xs font-medium text-[var(--text-3)] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-0)]">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--bg-2)] transition-colors">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-medium">
                          {p.contactName.split(' ').map((s) => s[0]).slice(0, 2).join('')}
                        </div>
                        <div>
                          <div className="font-medium text-[var(--text-0)] text-xs">{p.contactName}</div>
                          <div className="text-2xs text-[var(--text-3)]">{p.contactEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs text-[var(--text-1)]">{p.customerName}</td>
                    <td className="px-3 py-2 text-xs text-[var(--text-1)]">{p.role}</td>
                    <td className="px-3 py-2"><AdminStatusPill status={p.status} /></td>
                    <td className="px-3 py-2 text-xs text-[var(--text-2)]">
                      {p.lastLogin ? new Date(p.lastLogin).toLocaleString() : <span className="text-[var(--text-3)]">Never</span>}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-1 text-[var(--text-3)] hover:text-primary rounded transition-colors" title="Resend invite">
                          <i className="fas fa-paper-plane text-xs" />
                        </button>
                        <button className="p-1 text-[var(--text-3)] hover:text-primary rounded transition-colors" title="Suspend">
                          <i className="fas fa-ban text-xs" />
                        </button>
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
          <i className="fas fa-info-circle mr-1" />{error}
        </div>
      )}
    </div>
  );
}