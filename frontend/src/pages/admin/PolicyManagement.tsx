import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface Policy {
  id: string;
  title: string;
  category: string;
  status: 'active' | 'draft' | 'under_review' | 'archived';
  version: string;
  lastReviewed: string;
  nextReview: string;
  owner: string;
  department: string;
}

const MOCK_POLICIES: Policy[] = [
  { id: 'POL-001', title: 'Information Security Policy', category: 'Security', status: 'active', version: '2.1', lastReviewed: '2026-06-15', nextReview: '2026-12-15', owner: 'CISO', department: 'IT Security' },
  { id: 'POL-002', title: 'Data Classification Standard', category: 'Security', status: 'active', version: '1.3', lastReviewed: '2026-05-20', nextReview: '2026-11-20', owner: 'CISO', department: 'IT Security' },
  { id: 'POL-003', title: 'Acceptable Use Policy', category: 'IT', status: 'active', version: '3.0', lastReviewed: '2026-04-10', nextReview: '2026-10-10', owner: 'IT Director', department: 'IT' },
  { id: 'POL-004', title: 'Remote Work Policy', category: 'HR', status: 'under_review', version: '1.2', lastReviewed: '2026-03-01', nextReview: '2026-09-01', owner: 'HR Director', department: 'Human Resources' },
  { id: 'POL-005', title: 'Incident Response Plan', category: 'Security', status: 'active', version: '2.0', lastReviewed: '2026-06-01', nextReview: '2026-12-01', owner: 'CISO', department: 'IT Security' },
  { id: 'POL-006', title: 'Vendor Risk Management', category: 'Risk', status: 'draft', version: '0.9', lastReviewed: '2026-07-01', nextReview: '2027-01-01', owner: 'Risk Manager', department: 'Risk Management' },
  { id: 'POL-007', title: 'Business Continuity Plan', category: 'Risk', status: 'active', version: '1.5', lastReviewed: '2026-02-15', nextReview: '2026-08-15', owner: 'COO', department: 'Operations' },
  { id: 'POL-008', title: 'Password Management Policy', category: 'IT', status: 'active', version: '2.2', lastReviewed: '2026-05-01', nextReview: '2026-11-01', owner: 'IT Director', department: 'IT' },
];

const TABS = [
  { id: 'all', label: 'All Policies' },
  { id: 'security', label: 'Security' },
  { id: 'it', label: 'IT' },
  { id: 'hr', label: 'HR' },
  { id: 'risk', label: 'Risk' },
];

export default function PolicyManagement() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);

  const filtered = MOCK_POLICIES.filter((p) => {
    if (activeTab !== 'all' && p.category.toLowerCase() !== activeTab) return false;
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase()) && !p.id.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Policy Document Management"
        description="Create, review, and manage organizational policies and procedures."
        icon="fa-file-contract"
        actions={
          <Button icon={<i className="fas fa-plus" />}>New Policy</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-file-alt" label="Total Policies" value={MOCK_POLICIES.length} color="blue" />
        <AdminStatCard icon="fa-check-circle" label="Active" value={MOCK_POLICIES.filter((p) => p.status === 'active').length} color="green" />
        <AdminStatCard icon="fa-clock" label="Under Review" value={MOCK_POLICIES.filter((p) => p.status === 'under_review').length} color="yellow" />
        <AdminStatCard icon="fa-exclamation-triangle" label="Overdue Review" value={MOCK_POLICIES.filter((p) => new Date(p.nextReview) < new Date()).length} color="red" />
      </div>

      {/* Tabs + Search */}
      <AdminFilterBar>
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${activeTab === tab.id ? 'bg-primary text-white shadow-sm' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated'}`}>
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex-1">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search policies..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-text-primary dark:text-white transition-all" />
          </div>
        </div>
      </AdminFilterBar>

      {/* Policy Table */}
      <AdminCard title="Policies" icon="fa-file-contract" noPadding>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-dark-border">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Version</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Next Review</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Owner</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {filtered.map((policy) => (
                <tr key={policy.id} className="hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors cursor-pointer" onClick={() => setSelectedPolicy(policy)}>
                  <td className="px-4 py-3 text-sm font-mono text-primary font-medium">{policy.id}</td>
                  <td className="px-4 py-3 text-sm font-medium text-text-primary dark:text-white">{policy.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{policy.category}</td>
                  <td className="px-4 py-3"><AdminStatusPill status={policy.status} /></td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">v{policy.version}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={new Date(policy.nextReview) < new Date() ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-500 dark:text-gray-400'}>
                      {policy.nextReview}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{policy.owner}</td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all" title="Edit"><i className="fas fa-edit text-sm" /></button>
                      <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-all" title="Download"><i className="fas fa-download text-sm" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {/* Detail Drawer */}
      {selectedPolicy && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedPolicy(null)} />
          <div className="relative ml-auto w-full max-w-lg bg-white dark:bg-dark-surface shadow-2xl overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-text-primary dark:text-white">Policy Details</h2>
                <button onClick={() => setSelectedPolicy(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-elevated rounded-lg transition-all"><i className="fas fa-times text-gray-500" /></button>
              </div>
              <div className="space-y-4">
                <div><span className="text-sm text-gray-500 dark:text-gray-400">ID</span><div className="font-mono text-primary font-medium">{selectedPolicy.id}</div></div>
                <div><span className="text-sm text-gray-500 dark:text-gray-400">Title</span><div className="font-semibold text-text-primary dark:text-white text-lg">{selectedPolicy.title}</div></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><span className="text-sm text-gray-500 dark:text-gray-400">Category</span><div className="text-text-primary dark:text-white">{selectedPolicy.category}</div></div>
                  <div><span className="text-sm text-gray-500 dark:text-gray-400">Status</span><div className="mt-1"><AdminStatusPill status={selectedPolicy.status} /></div></div>
                  <div><span className="text-sm text-gray-500 dark:text-gray-400">Version</span><div className="text-text-primary dark:text-white">v{selectedPolicy.version}</div></div>
                  <div><span className="text-sm text-gray-500 dark:text-gray-400">Department</span><div className="text-text-primary dark:text-white">{selectedPolicy.department}</div></div>
                  <div><span className="text-sm text-gray-500 dark:text-gray-400">Owner</span><div className="text-text-primary dark:text-white">{selectedPolicy.owner}</div></div>
                  <div><span className="text-sm text-gray-500 dark:text-gray-400">Last Reviewed</span><div className="text-text-primary dark:text-white">{selectedPolicy.lastReviewed}</div></div>
                  <div className="col-span-2"><span className="text-sm text-gray-500 dark:text-gray-400">Next Review</span><div className={new Date(selectedPolicy.nextReview) < new Date() ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-text-primary dark:text-white'}>{selectedPolicy.nextReview}</div></div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-dark-border flex gap-2">
                <Button variant="primary" size="sm" icon={<i className="fas fa-edit" />}>Edit Policy</Button>
                <Button variant="secondary" size="sm" icon={<i className="fas fa-download" />}>Download</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}