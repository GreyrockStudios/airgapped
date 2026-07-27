import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';
import Table from '../../components/common/Table';

interface ISOControl {
  id: string;
  clause: string;
  title: string;
  status: 'implemented' | 'partial' | 'planned' | 'not_applicable';
  category: string;
  owner: string;
  evidence: string;
  lastAudited: string;
  [key: string]: unknown;
}

const MOCK_CONTROLS: ISOControl[] = [
  { id: 'ISO-4.1', clause: '4.1', title: 'Understanding the Organization and its Context', status: 'implemented', category: 'Context', owner: 'CISO', evidence: 'CTX-001', lastAudited: '2026-05-15' },
  { id: 'ISO-4.2', clause: '4.2', title: 'Understanding the Needs and Expectations of Interested Parties', status: 'implemented', category: 'Context', owner: 'CISO', evidence: 'CTX-002', lastAudited: '2026-05-15' },
  { id: 'ISO-4.3', clause: '4.3', title: 'Determining the Scope of the ISMS', status: 'implemented', category: 'Context', owner: 'CISO', evidence: 'SCO-001', lastAudited: '2026-05-20' },
  { id: 'ISO-4.4', clause: '4.4', title: 'Information Security Management System', status: 'implemented', category: 'Context', owner: 'CISO', evidence: 'ISMS-001', lastAudited: '2026-05-20' },
  { id: 'ISO-5.1', clause: '5.1', title: 'Leadership and Commitment', status: 'implemented', category: 'Leadership', owner: 'CEO', evidence: 'LD-001', lastAudited: '2026-06-01' },
  { id: 'ISO-5.2', clause: '5.2', title: 'Policy', status: 'implemented', category: 'Leadership', owner: 'CISO', evidence: 'POL-001', lastAudited: '2026-06-15' },
  { id: 'ISO-5.3', clause: '5.3', title: 'Organizational Roles, Responsibilities and Authorities', status: 'implemented', category: 'Leadership', owner: 'CISO', evidence: 'ROLE-001', lastAudited: '2026-06-01' },
  { id: 'ISO-6.1', clause: '6.1', title: 'Actions to Address Risks and Opportunities', status: 'partial', category: 'Planning', owner: 'Risk Manager', evidence: 'RSK-001', lastAudited: '2026-06-10' },
  { id: 'ISO-6.2', clause: '6.2', title: 'Information Security Objectives', status: 'partial', category: 'Planning', owner: 'CISO', evidence: 'OBJ-001', lastAudited: '2026-05-01' },
  { id: 'ISO-7.1', clause: '7.1', title: 'Resources', status: 'implemented', category: 'Support', owner: 'COO', evidence: 'RES-001', lastAudited: '2026-06-01' },
  { id: 'ISO-7.2', clause: '7.2', title: 'Competence', status: 'implemented', category: 'Support', owner: 'HR Director', evidence: 'COMP-001', lastAudited: '2026-05-15' },
  { id: 'ISO-7.3', clause: '7.3', title: 'Awareness', status: 'implemented', category: 'Support', owner: 'HR Director', evidence: 'AWR-001', lastAudited: '2026-05-15' },
  { id: 'ISO-7.5', clause: '7.5', title: 'Documented Information', status: 'partial', category: 'Support', owner: 'CISO', evidence: 'DOC-001', lastAudited: '2026-04-20' },
  { id: 'ISO-8.1', clause: '8.1', title: 'Operational Planning and Control', status: 'planned', category: 'Operations', owner: 'CISO', evidence: '', lastAudited: '' },
  { id: 'ISO-8.2', clause: '8.2', title: 'Information Security Risk Assessment', status: 'implemented', category: 'Operations', owner: 'Risk Manager', evidence: 'RA-001', lastAudited: '2026-07-01' },
  { id: 'ISO-8.3', clause: '8.3', title: 'Information Security Risk Treatment', status: 'partial', category: 'Operations', owner: 'CISO', evidence: 'RT-001', lastAudited: '2026-07-01' },
  { id: 'ISO-9.1', clause: '9.1', title: 'Monitoring, Measurement, Analysis and Evaluation', status: 'planned', category: 'Performance', owner: 'CISO', evidence: '', lastAudited: '' },
  { id: 'ISO-9.2', clause: '9.2', title: 'Internal Audit', status: 'planned', category: 'Performance', owner: 'CISO', evidence: '', lastAudited: '' },
  { id: 'ISO-9.3', clause: '9.3', title: 'Management Review', status: 'planned', category: 'Performance', owner: 'CEO', evidence: '', lastAudited: '' },
  { id: 'ISO-10.1', clause: '10.1', title: 'Nonconformity and Corrective Action', status: 'not_applicable', category: 'Improvement', owner: 'CISO', evidence: '', lastAudited: '' },
  { id: 'ISO-10.2', clause: '10.2', title: 'Continual Improvement', status: 'planned', category: 'Improvement', owner: 'CISO', evidence: '', lastAudited: '' },
];

const STATUS_LABELS: Record<string, string> = {
  implemented: 'Implemented',
  partial: 'Partial',
  planned: 'Planned',
  not_applicable: 'N/A',
};

export default function ISO27001Compliance() {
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
  const notApplicable = MOCK_CONTROLS.filter((c) => c.status === 'not_applicable').length;
  const total = MOCK_CONTROLS.length;
  const pct = Math.round((implemented / total) * 100);

  // Group by clause for summary view
  const clauses = [
    { clause: '4', title: 'Context of the Organization', count: MOCK_CONTROLS.filter((c) => c.clause.startsWith('4')).length, done: MOCK_CONTROLS.filter((c) => c.clause.startsWith('4') && c.status === 'implemented').length },
    { clause: '5', title: 'Leadership', count: MOCK_CONTROLS.filter((c) => c.clause.startsWith('5')).length, done: MOCK_CONTROLS.filter((c) => c.clause.startsWith('5') && c.status === 'implemented').length },
    { clause: '6', title: 'Planning', count: MOCK_CONTROLS.filter((c) => c.clause.startsWith('6')).length, done: MOCK_CONTROLS.filter((c) => c.clause.startsWith('6') && c.status === 'implemented').length },
    { clause: '7', title: 'Support', count: MOCK_CONTROLS.filter((c) => c.clause.startsWith('7')).length, done: MOCK_CONTROLS.filter((c) => c.clause.startsWith('7') && c.status === 'implemented').length },
    { clause: '8', title: 'Operation', count: MOCK_CONTROLS.filter((c) => c.clause.startsWith('8')).length, done: MOCK_CONTROLS.filter((c) => c.clause.startsWith('8') && c.status === 'implemented').length },
    { clause: '9', title: 'Performance Evaluation', count: MOCK_CONTROLS.filter((c) => c.clause.startsWith('9')).length, done: MOCK_CONTROLS.filter((c) => c.clause.startsWith('9') && c.status === 'implemented').length },
    { clause: '10', title: 'Improvement', count: MOCK_CONTROLS.filter((c) => c.clause.startsWith('10')).length, done: MOCK_CONTROLS.filter((c) => c.clause.startsWith('10') && c.status === 'implemented').length },
  ];

  const columns = [
    { key: 'clause', header: 'Clause', render: (row: ISOControl) => <span className="font-mono text-primary font-medium">{row.clause}</span> },
    { key: 'title', header: 'Title', render: (row: ISOControl) => <span className="font-medium text-text-primary dark:text-white">{row.title}</span> },
    { key: 'status', header: 'Status', render: (row: ISOControl) => <AdminStatusPill status={row.status} label={STATUS_LABELS[row.status]} /> },
    { key: 'category', header: 'Category', render: (row: ISOControl) => <span className="text-gray-600 dark:text-gray-300">{row.category}</span> },
    { key: 'owner', header: 'Owner', render: (row: ISOControl) => <span className="text-gray-600 dark:text-gray-300">{row.owner}</span> },
    { key: 'evidence', header: 'Evidence', render: (row: ISOControl) => <span className="font-mono text-sm text-gray-500">{row.evidence || '—'}</span> },
    { key: 'lastAudited', header: 'Last Audited', render: (row: ISOControl) => <span className="text-gray-500">{row.lastAudited || '—'}</span> },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-certificate"
        title="ISO 27001 Compliance"
        description="Information Security Management System — Statement of Applicability."
        actions={
          <Button icon={<i className="fas fa-download" />}>Export SoA</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-check-circle" label="Implemented" value={`${implemented}/${total}`} color="green" trend={`${pct}% complete`} />
        <AdminStatCard icon="fa-exclamation-circle" label="Partial" value={partial} color="yellow" />
        <AdminStatCard icon="fa-clock" label="Planned" value={planned} color="blue" />
        <AdminStatCard icon="fa-ban" label="N/A" value={notApplicable} color="orange" />
      </div>

      {/* Progress */}
      <AdminCard title="Implementation Progress" icon="fa-chart-line">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-500 dark:text-gray-400">Progress toward ISO 27001 certification readiness</span>
          <span className="text-2xl font-bold text-primary">{pct}%</span>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-green-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-border">
          <div className="grid grid-cols-7 gap-2">
            {clauses.map((c) => (
              <div key={c.clause} className="text-center">
                <div className="text-xs font-mono text-gray-500 dark:text-gray-400 mb-1">Clause {c.clause}</div>
                <div className="h-2 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${c.done === c.count ? 'bg-green-500' : c.done > 0 ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
                    style={{ width: `${c.count > 0 ? Math.round((c.done / c.count) * 100) : 0}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">{c.done}/{c.count}</div>
              </div>
            ))}
          </div>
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
          <option value="not_applicable">Not Applicable</option>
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