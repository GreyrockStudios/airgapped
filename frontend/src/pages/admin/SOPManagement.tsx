import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar, AdminEmptyState } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface SOP {
  id: string;
  title: string;
  department: string;
  status: 'current' | 'under_review' | 'draft' | 'archived';
  version: string;
  effectiveDate: string;
  reviewDate: string;
  owner: string;
  steps: number;
}

const MOCK_SOPS: SOP[] = [
  { id: 'SOP-001', title: 'Client Onboarding Process', department: 'Compliance', status: 'current', version: '3.2', effectiveDate: '2026-01-15', reviewDate: '2026-07-15', owner: 'Compliance Officer', steps: 12 },
  { id: 'SOP-002', title: 'Suspicious Transaction Reporting', department: 'Compliance', status: 'current', version: '2.1', effectiveDate: '2026-03-01', reviewDate: '2026-09-01', owner: 'Compliance Officer', steps: 8 },
  { id: 'SOP-003', title: 'Data Breach Response', department: 'IT Security', status: 'current', version: '1.5', effectiveDate: '2026-02-10', reviewDate: '2026-08-10', owner: 'CISO', steps: 15 },
  { id: 'SOP-004', title: 'Risk Assessment Procedure', department: 'Risk', status: 'under_review', version: '2.0', effectiveDate: '2025-12-01', reviewDate: '2026-06-01', owner: 'Risk Manager', steps: 10 },
  { id: 'SOP-005', title: 'Employee Offboarding', department: 'HR', status: 'current', version: '2.3', effectiveDate: '2026-04-01', reviewDate: '2026-10-01', owner: 'HR Director', steps: 9 },
  { id: 'SOP-006', title: 'Password Management', department: 'IT', status: 'current', version: '4.0', effectiveDate: '2026-05-15', reviewDate: '2026-11-15', owner: 'IT Director', steps: 6 },
  { id: 'SOP-007', title: 'Vendor Due Diligence', department: 'Risk', status: 'draft', version: '0.9', effectiveDate: '', reviewDate: '', owner: 'Risk Manager', steps: 11 },
  { id: 'SOP-008', title: 'Record Retention Policy', department: 'Compliance', status: 'current', version: '1.8', effectiveDate: '2026-06-01', reviewDate: '2026-12-01', owner: 'Compliance Officer', steps: 7 },
  { id: 'SOP-009', title: 'Incident Escalation Matrix', department: 'IT Security', status: 'under_review', version: '1.3', effectiveDate: '2026-01-20', reviewDate: '2026-07-20', owner: 'CISO', steps: 14 },
  { id: 'SOP-010', title: 'Annual Compliance Review', department: 'Compliance', status: 'archived', version: '1.0', effectiveDate: '2025-01-01', reviewDate: '2025-12-31', owner: 'Compliance Officer', steps: 20 },
];

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'current', label: 'Current' },
  { id: 'under_review', label: 'Under Review' },
  { id: 'draft', label: 'Draft' },
  { id: 'archived', label: 'Archived' },
];

export default function SOPManagement() {
  const [activeTab, setTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSOP, setSelectedSOP] = useState<SOP | null>(null);

  const filtered = MOCK_SOPS.filter((s) => {
    if (activeTab !== 'all' && s.status !== activeTab) return false;
    if (searchQuery && !s.title.toLowerCase().includes(searchQuery.toLowerCase()) && !s.id.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="SOP Management"
        description="Standard Operating Procedures — create, review, and manage SOPs."
        icon="fa-clipboard-list"
        actions={
          <Button icon={<i className="fas fa-plus" />}>New SOP</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-check-circle" label="Current" value={MOCK_SOPS.filter((s) => s.status === 'current').length} color="green" />
        <AdminStatCard icon="fa-clock" label="Under Review" value={MOCK_SOPS.filter((s) => s.status === 'under_review').length} color="yellow" />
        <AdminStatCard icon="fa-edit" label="Drafts" value={MOCK_SOPS.filter((s) => s.status === 'draft').length} color="blue" />
        <AdminStatCard icon="fa-archive" label="Archived" value={MOCK_SOPS.filter((s) => s.status === 'archived').length} color="orange" />
      </div>

      {/* Tabs + Search */}
      <AdminFilterBar>
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex-1">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search SOPs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-text-primary dark:text-white transition-all"
            />
          </div>
        </div>
      </AdminFilterBar>

      {/* SOP Table */}
      <AdminCard title="Procedures" icon="fa-clipboard-list" noPadding>
        {filtered.length === 0 ? (
          <AdminEmptyState icon="fa-clipboard-list" title="No SOPs found" description="Try adjusting your filters or create a new SOP." action={<Button size="sm" icon={<i className="fas fa-plus" />}>New SOP</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-dark-border">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Version</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Steps</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Owner</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Review Date</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                {filtered.map((sop) => (
                  <tr
                    key={sop.id}
                    className="hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors cursor-pointer"
                    onClick={() => setSelectedSOP(sop)}
                  >
                    <td className="px-4 py-3 text-sm font-mono text-primary font-medium">{sop.id}</td>
                    <td className="px-4 py-3 text-sm font-medium text-text-primary dark:text-white">{sop.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{sop.department}</td>
                    <td className="px-4 py-3"><AdminStatusPill status={sop.status} /></td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">v{sop.version}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{sop.steps}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{sop.owner}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={sop.reviewDate && new Date(sop.reviewDate) < new Date() ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-500 dark:text-gray-400'}>
                        {sop.reviewDate || '—'}
                      </span>
                    </td>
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
        )}
      </AdminCard>

      {/* Detail Drawer */}
      {selectedSOP && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedSOP(null)} />
          <div className="relative ml-auto w-full max-w-lg bg-white dark:bg-dark-surface shadow-2xl overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-text-primary dark:text-white">SOP Details</h2>
                <button onClick={() => setSelectedSOP(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-elevated rounded-lg transition-all">
                  <i className="fas fa-times text-gray-500" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">ID</span>
                  <div className="font-mono text-primary font-medium">{selectedSOP.id}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Title</span>
                  <div className="font-semibold text-text-primary dark:text-white text-lg">{selectedSOP.title}</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Department</span>
                    <div className="text-text-primary dark:text-white">{selectedSOP.department}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
                    <div className="mt-1"><AdminStatusPill status={selectedSOP.status} /></div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Version</span>
                    <div className="text-text-primary dark:text-white">v{selectedSOP.version}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Steps</span>
                    <div className="text-text-primary dark:text-white">{selectedSOP.steps} steps</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Owner</span>
                    <div className="text-text-primary dark:text-white">{selectedSOP.owner}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Effective Date</span>
                    <div className="text-text-primary dark:text-white">{selectedSOP.effectiveDate || '—'}</div>
                  </div>
                  <div className="col-span-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Review Date</span>
                    <div className={selectedSOP.reviewDate && new Date(selectedSOP.reviewDate) < new Date() ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-text-primary dark:text-white'}>
                      {selectedSOP.reviewDate || '—'}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-dark-border flex gap-2">
                <Button variant="primary" size="sm" icon={<i className="fas fa-edit" />}>Edit SOP</Button>
                <Button variant="secondary" size="sm" icon={<i className="fas fa-download" />}>Download</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}