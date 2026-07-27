import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface FSRAItem {
  id: string;
  title: string;
  status: 'compliant' | 'partial' | 'non_compliant' | 'not_assessed';
  category: string;
  lastReviewed: string;
  nextReview: string;
  owner: string;
  description: string;
}

const MOCK_ITEMS: FSRAItem[] = [
  { id: 'FSRA-001', title: 'Compliance Program Requirements', status: 'compliant', category: 'Program', lastReviewed: '2026-06-15', nextReview: '2026-12-15', owner: 'Compliance Officer', description: 'Maintain a written compliance program per FSRA requirements.' },
  { id: 'FSRA-002', title: 'Risk Assessment Framework', status: 'compliant', category: 'Risk', lastReviewed: '2026-05-20', nextReview: '2026-11-20', owner: 'Risk Manager', description: 'Conduct and document risk assessments for money laundering and terrorist financing.' },
  { id: 'FSRA-003', title: 'Reporting Obligations', status: 'partial', category: 'Reporting', lastReviewed: '2026-07-01', nextReview: '2027-01-01', owner: 'Compliance Officer', description: 'Submit required reports to FINTRAC and FSRA within specified timeframes.' },
  { id: 'FSRA-004', title: 'Record Keeping Requirements', status: 'compliant', category: 'Records', lastReviewed: '2026-06-01', nextReview: '2026-12-01', owner: 'Compliance Officer', description: 'Maintain all required records for minimum retention periods.' },
  { id: 'FSRA-005', title: 'Training Program', status: 'partial', category: 'Training', lastReviewed: '2026-04-15', nextReview: '2026-10-15', owner: 'HR Director', description: 'Provide ongoing AML/ATF training to all relevant staff.' },
  { id: 'FSRA-006', title: 'Money Laundering Compliance', status: 'compliant', category: 'Compliance', lastReviewed: '2026-07-10', nextReview: '2027-01-10', owner: 'Compliance Officer', description: 'Implement controls to detect and prevent money laundering activities.' },
  { id: 'FSRA-007', title: 'Audit Trail Management', status: 'partial', category: 'Audit', lastReviewed: '2026-05-01', nextReview: '2026-11-01', owner: 'CISO', description: 'Maintain complete audit trails for all compliance-relevant activities.' },
  { id: 'FSRA-008', title: 'Customer Due Diligence', status: 'non_compliant', category: 'Client Identity', lastReviewed: '2026-03-20', nextReview: '2026-09-20', owner: 'Compliance Officer', description: 'Verify customer identity and conduct ongoing due diligence per FSRA requirements.' },
];

const STATUS_LABELS: Record<string, string> = {
  compliant: 'Compliant',
  partial: 'Partial',
  non_compliant: 'Non-Compliant',
  not_assessed: 'Not Assessed',
};

export default function FSRACompliance() {
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filtered = MOCK_ITEMS.filter((i) => filterStatus === 'all' || i.status === filterStatus);
  const compliant = MOCK_ITEMS.filter((i) => i.status === 'compliant').length;
  const partial = MOCK_ITEMS.filter((i) => i.status === 'partial').length;
  const nonCompliant = MOCK_ITEMS.filter((i) => i.status === 'non_compliant').length;
  const notAssessed = MOCK_ITEMS.filter((i) => i.status === 'not_assessed').length;
  const total = MOCK_ITEMS.length;
  const pct = Math.round((compliant / total) * 100);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-balance-scale"
        title="FSRA Compliance"
        description="Financial Services Regulatory Authority compliance tracking."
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
          <span className="text-sm text-gray-500 dark:text-gray-400">Overall FSRA compliance status</span>
          <span className="text-2xl font-bold text-primary">{pct}%</span>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-green-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </AdminCard>

      {/* Filters */}
      <AdminFilterBar>
        {['all', 'compliant', 'partial', 'non_compliant', 'not_assessed'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filterStatus === s
                ? 'bg-primary text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-bg'
            }`}
          >
            {s === 'all' ? 'All' : s === 'non_compliant' ? 'Non-Compliant' : s === 'not_assessed' ? 'Not Assessed' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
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