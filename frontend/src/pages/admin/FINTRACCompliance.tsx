import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface FINTRACItem {
  id: string;
  title: string;
  status: 'compliant' | 'partial' | 'non_compliant' | 'not_assessed';
  category: string;
  lastReviewed: string;
  nextReview: string;
  owner: string;
  description: string;
}

const MOCK_ITEMS: FINTRACItem[] = [
  { id: 'FIN-001', title: 'Client Verification Procedures', status: 'compliant', category: 'Client Identity', lastReviewed: '2026-06-15', nextReview: '2026-12-15', owner: 'Compliance Officer', description: 'Verify identity of individuals and entities per FINTRAC requirements.' },
  { id: 'FIN-002', title: 'Beneficial Ownership Identification', status: 'compliant', category: 'Client Identity', lastReviewed: '2026-05-20', nextReview: '2026-11-20', owner: 'Compliance Officer', description: 'Identify and verify beneficial owners of entities.' },
  { id: 'FIN-003', title: 'PEP Screening Procedures', status: 'compliant', category: 'Risk Assessment', lastReviewed: '2026-07-01', nextReview: '2027-01-01', owner: 'Risk Manager', description: 'Screen for politically exposed persons.' },
  { id: 'FIN-004', title: 'Suspicious Transaction Reports (STR)', status: 'partial', category: 'Reporting', lastReviewed: '2026-06-01', nextReview: '2026-12-01', owner: 'Compliance Officer', description: 'Detect and report suspicious transactions to FINTRAC.' },
  { id: 'FIN-005', title: 'Large Cash Transaction Reports (LCTR)', status: 'compliant', category: 'Reporting', lastReviewed: '2026-05-15', nextReview: '2026-11-15', owner: 'Compliance Officer', description: 'Report cash transactions of $10,000 or more.' },
  { id: 'FIN-006', title: '24-Hour Rule Compliance', status: 'non_compliant', category: 'Reporting', lastReviewed: '2026-04-01', nextReview: '2026-10-01', owner: 'Risk Manager', description: 'Report prescribed transactions within 24 hours.' },
  { id: 'FIN-007', title: 'Record Keeping Requirements', status: 'compliant', category: 'Records', lastReviewed: '2026-06-15', nextReview: '2026-12-15', owner: 'Compliance Officer', description: 'Maintain all required records for minimum 5 years.' },
  { id: 'FIN-008', title: 'Third Party Determination', status: 'partial', category: 'Client Identity', lastReviewed: '2026-03-20', nextReview: '2026-09-20', owner: 'Compliance Officer', description: 'Determine if acting on behalf of a third party.' },
  { id: 'FIN-009', title: 'Ministerial Directives', status: 'not_assessed', category: 'Compliance', lastReviewed: '', nextReview: '', owner: 'Compliance Officer', description: 'Comply with Ministerial Directives on listed persons.' },
  { id: 'FIN-010', title: 'Virtual Currency Reports', status: 'partial', category: 'Reporting', lastReviewed: '2026-07-10', nextReview: '2027-01-10', owner: 'Compliance Officer', description: 'Report virtual currency transactions per regulations.' },
  { id: 'FIN-011', title: 'Compliance Program', status: 'compliant', category: 'Compliance', lastReviewed: '2026-07-01', nextReview: '2027-01-01', owner: 'Compliance Officer', description: 'Maintain a compliance program per PCMLTFR.' },
  { id: 'FIN-012', title: 'Penalties Management', status: 'compliant', category: 'Enforcement', lastReviewed: '2026-05-01', nextReview: '2026-11-01', owner: 'Legal Counsel', description: 'Track and manage FINTRAC penalties and violations.' },
];

const STATUS_LABELS: Record<string, string> = {
  compliant: 'Compliant',
  partial: 'Partial',
  non_compliant: 'Non-Compliant',
  not_assessed: 'Not Assessed',
};

export default function FINTRACCompliance() {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = Array.from(new Set(MOCK_ITEMS.map((i) => i.category)));
  const filtered = MOCK_ITEMS.filter((i) => {
    if (filterStatus !== 'all' && i.status !== filterStatus) return false;
    if (filterCategory !== 'all' && i.category !== filterCategory) return false;
    return true;
  });

  const compliant = MOCK_ITEMS.filter((i) => i.status === 'compliant').length;
  const partial = MOCK_ITEMS.filter((i) => i.status === 'partial').length;
  const nonCompliant = MOCK_ITEMS.filter((i) => i.status === 'non_compliant').length;
  const notAssessed = MOCK_ITEMS.filter((i) => i.status === 'not_assessed').length;
  const total = MOCK_ITEMS.length;
  const pct = Math.round((compliant / total) * 100);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-university"
        title="FINTRAC Compliance"
        description="Financial Transactions and Reports Analysis Centre compliance tracking."
        actions={
          <Button icon={<i className="fas fa-download" />}>Export Report</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-check-circle" label="Compliant" value={`${compliant}/${total}`} color="green" trend={`${pct}% compliance`} />
        <AdminStatCard icon="fa-exclamation-circle" label="Partial" value={partial} color="yellow" />
        <AdminStatCard icon="fa-times-circle" label="Non-Compliant" value={nonCompliant} color="red" />
        <AdminStatCard icon="fa-minus-circle" label="Not Assessed" value={notAssessed} color="orange" />
      </div>

      {/* Compliance Progress */}
      <AdminCard title="Compliance Progress" icon="fa-chart-line">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-500 dark:text-gray-400">Overall FINTRAC compliance status</span>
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
          <option value="compliant">Compliant</option>
          <option value="partial">Partial</option>
          <option value="non_compliant">Non-Compliant</option>
          <option value="not_assessed">Not Assessed</option>
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <span className="text-sm text-gray-500 dark:text-gray-400 ml-auto">{filtered.length} requirements</span>
      </AdminFilterBar>

      {/* Items */}
      <AdminCard title="Requirements" icon="fa-clipboard-list">
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-gray-50 dark:bg-dark-elevated rounded-xl border border-gray-200 dark:border-dark-border p-5 hover:shadow-card-hover transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono text-xs text-primary font-medium">{item.id}</span>
                    <AdminStatusPill status={item.status} label={STATUS_LABELS[item.status]} />
                  </div>
                  <h3 className="font-semibold text-text-primary dark:text-white">{item.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.description}</p>
                  <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
                    <span><i className="fas fa-tag mr-1" />{item.category}</span>
                    <span><i className="fas fa-user mr-1" />{item.owner}</span>
                    {item.lastReviewed && <span><i className="fas fa-calendar mr-1" />Reviewed: {item.lastReviewed}</span>}
                    {item.nextReview && <span><i className="fas fa-clock mr-1" />Next: {item.nextReview}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}