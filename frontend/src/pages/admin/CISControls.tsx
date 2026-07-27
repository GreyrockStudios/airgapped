import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';
import Table from '../../components/common/Table';

interface Control {
  id: string;
  control: string;
  title: string;
  status: 'implemented' | 'partial' | 'planned' | 'not_started';
  category: string;
  owner: string;
  evidence: string;
  lastAssessed: string;
  [key: string]: unknown;
}

const MOCK_CONTROLS: Control[] = [
  { id: 'CIS-1.1', control: '1.1', title: 'Establish and Maintain a Security Policy', status: 'implemented', category: 'Policies', owner: 'CISO', evidence: 'POL-001', lastAssessed: '2026-06-15' },
  { id: 'CIS-1.2', control: '1.2', title: 'Implement Security Awareness Training', status: 'implemented', category: 'Policies', owner: 'HR Director', evidence: 'TRN-001', lastAssessed: '2026-05-20' },
  { id: 'CIS-2.1', control: '2.1', title: 'Establish and Maintain a Hardware Inventory', status: 'partial', category: 'Inventory', owner: 'IT Director', evidence: 'INV-001', lastAssessed: '2026-04-10' },
  { id: 'CIS-3.1', control: '3.1', title: 'Establish and Maintain a Data Flow Diagram', status: 'implemented', category: 'Data', owner: 'DPO', evidence: 'DFD-001', lastAssessed: '2026-07-01' },
  { id: 'CIS-3.2', control: '3.2', title: 'Data Classification and Handling', status: 'partial', category: 'Data', owner: 'DPO', evidence: 'POL-002', lastAssessed: '2026-06-01' },
  { id: 'CIS-4.1', control: '4.1', title: 'Maintain Secure Configuration for Hardware/Software', status: 'implemented', category: 'Configuration', owner: 'IT Director', evidence: 'CFG-001', lastAssessed: '2026-05-15' },
  { id: 'CIS-5.1', control: '5.1', title: 'Establish Secure Network Architecture', status: 'implemented', category: 'Network', owner: 'IT Director', evidence: 'NET-001', lastAssessed: '2026-06-20' },
  { id: 'CIS-6.1', control: '6.1', title: 'Establish and Maintain an Audit Log', status: 'partial', category: 'Logging', owner: 'CISO', evidence: 'LOG-001', lastAssessed: '2026-07-10' },
  { id: 'CIS-7.1', control: '7.1', title: 'Establish and Maintain a Vulnerability Management Process', status: 'planned', category: 'Vulnerability', owner: 'CISO', evidence: '', lastAssessed: '2026-03-01' },
  { id: 'CIS-8.1', control: '8.1', title: 'Establish and Maintain an Incident Response Process', status: 'implemented', category: 'Incident', owner: 'CISO', evidence: 'IRP-001', lastAssessed: '2026-06-01' },
  { id: 'CIS-9.1', control: '9.1', title: 'Establish and Maintain a Recovery Process', status: 'planned', category: 'Recovery', owner: 'COO', evidence: '', lastAssessed: '2026-02-15' },
  { id: 'CIS-10.1', control: '10.1', title: 'Establish and Maintain a Security Awareness Program', status: 'not_started', category: 'Training', owner: 'HR Director', evidence: '', lastAssessed: '' },
];

const STATUS_LABELS: Record<string, string> = {
  implemented: 'Implemented',
  partial: 'Partial',
  planned: 'Planned',
  not_started: 'Not Started',
};

export default function CISControls() {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = Array.from(new Set(MOCK_CONTROLS.map((c) => c.category)));
  const filtered = MOCK_CONTROLS.filter((c) => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    if (filterCategory !== 'all' && c.category !== filterCategory) return false;
    return true;
  });

  const implemented = MOCK_CONTROLS.filter((c) => c.status === 'implemented').length;
  const partial = MOCK_CONTROLS.filter((c) => c.status === 'partial').length;
  const planned = MOCK_CONTROLS.filter((c) => c.status === 'planned').length;
  const notStarted = MOCK_CONTROLS.filter((c) => c.status === 'not_started').length;
  const total = MOCK_CONTROLS.length;
  const pct = Math.round((implemented / total) * 100);

  const columns = [
    { key: 'control', header: 'Control', render: (row: Control) => <span className="font-mono text-primary font-medium">{row.control}</span> },
    { key: 'title', header: 'Title', render: (row: Control) => <span className="font-medium text-text-primary dark:text-white">{row.title}</span> },
    { key: 'status', header: 'Status', render: (row: Control) => <AdminStatusPill status={row.status} label={STATUS_LABELS[row.status]} /> },
    { key: 'category', header: 'Category', render: (row: Control) => <span className="text-gray-600 dark:text-gray-300">{row.category}</span> },
    { key: 'owner', header: 'Owner', render: (row: Control) => <span className="text-gray-600 dark:text-gray-300">{row.owner}</span> },
    { key: 'evidence', header: 'Evidence', render: (row: Control) => <span className="font-mono text-sm text-gray-500">{row.evidence || '—'}</span> },
    { key: 'lastAssessed', header: 'Last Assessed', render: (row: Control) => <span className="text-gray-500">{row.lastAssessed || '—'}</span> },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-shield-alt"
        title="CIS Controls"
        description="Center for Internet Security Controls implementation tracking."
        actions={
          <Button icon={<i className="fas fa-download" />}>Export Assessment</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-check-circle" label="Implemented" value={`${implemented}/${total}`} color="green" trend={`${pct}% complete`} />
        <AdminStatCard icon="fa-exclamation-circle" label="Partial" value={partial} color="yellow" />
        <AdminStatCard icon="fa-clock" label="Planned" value={planned} color="blue" />
        <AdminStatCard icon="fa-minus-circle" label="Not Started" value={notStarted} color="orange" />
      </div>

      {/* Compliance Progress */}
      <AdminCard title="Overall Compliance" icon="fa-chart-line">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-500 dark:text-gray-400">Progress toward full CIS implementation</span>
          <span className="text-2xl font-bold text-primary">{pct}%</span>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-green-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </AdminCard>

      {/* Filters */}
      <AdminFilterBar>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        >
          <option value="all">All Statuses</option>
          <option value="implemented">Implemented</option>
          <option value="partial">Partial</option>
          <option value="planned">Planned</option>
          <option value="not_started">Not Started</option>
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <span className="text-sm text-gray-500 dark:text-gray-400 ml-auto">{filtered.length} controls</span>
      </AdminFilterBar>

      {/* Controls Table */}
      <AdminCard noPadding>
        <Table
          columns={columns}
          data={filtered}
          keyExtractor={(row) => row.id}
          emptyMessage="No controls match the selected filters."
        />
      </AdminCard>
    </div>
  );
}