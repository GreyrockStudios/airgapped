import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface RiskAssessment {
  id: string;
  name: string;
  category: 'data_sovereignty' | 'third_party';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'mitigated' | 'accepted' | 'monitoring';
  lastAssessed: string;
  nextAssessment: string;
  owner: string;
}

const MOCK_RISKS: RiskAssessment[] = [
  { id: 'RSK-001', name: 'Cross-Border Data Transfer', category: 'data_sovereignty', riskLevel: 'high', status: 'active', lastAssessed: '2026-06-15', nextAssessment: '2026-09-15', owner: 'DPO' },
  { id: 'RSK-002', name: 'Cloud Storage Location', category: 'data_sovereignty', riskLevel: 'medium', status: 'monitoring', lastAssessed: '2026-05-20', nextAssessment: '2026-08-20', owner: 'CISO' },
  { id: 'RSK-003', name: 'Data Residency Compliance', category: 'data_sovereignty', riskLevel: 'critical', status: 'active', lastAssessed: '2026-07-01', nextAssessment: '2026-10-01', owner: 'DPO' },
  { id: 'RSK-004', name: 'Vendor A - Cloud Services', category: 'third_party', riskLevel: 'medium', status: 'mitigated', lastAssessed: '2026-04-10', nextAssessment: '2026-10-10', owner: 'Risk Manager' },
  { id: 'RSK-005', name: 'Vendor B - Payment Processing', category: 'third_party', riskLevel: 'high', status: 'active', lastAssessed: '2026-06-01', nextAssessment: '2026-09-01', owner: 'Risk Manager' },
  { id: 'RSK-006', name: 'Vendor C - Data Analytics', category: 'third_party', riskLevel: 'low', status: 'accepted', lastAssessed: '2026-03-15', nextAssessment: '2026-09-15', owner: 'IT Director' },
  { id: 'RSK-007', name: 'Data Localization Requirements', category: 'data_sovereignty', riskLevel: 'high', status: 'monitoring', lastAssessed: '2026-07-10', nextAssessment: '2026-10-10', owner: 'DPO' },
  { id: 'RSK-008', name: 'Vendor D - IT Support', category: 'third_party', riskLevel: 'medium', status: 'active', lastAssessed: '2026-05-01', nextAssessment: '2026-11-01', owner: 'IT Director' },
];

const RISK_LEVEL_MAP: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export default function DataRiskManagement() {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterRisk, setFilterRisk] = useState<string>('all');
  const [selectedRisk, setSelectedRisk] = useState<RiskAssessment | null>(null);

  const filtered = MOCK_RISKS.filter((r) => {
    if (filterCategory !== 'all' && r.category !== filterCategory) return false;
    if (filterRisk !== 'all' && r.riskLevel !== filterRisk) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Data Risk Management"
        description="Monitor and manage data sovereignty and third-party risks."
        icon="fa-shield-alt"
        actions={
          <Button icon={<i className="fas fa-plus" />}>New Assessment</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-shield-alt" label="Total Risks" value={MOCK_RISKS.length} color="blue" />
        <AdminStatCard icon="fa-exclamation-triangle" label="Critical" value={MOCK_RISKS.filter((r) => r.riskLevel === 'critical').length} color="red" />
        <AdminStatCard icon="fa-check-circle" label="Mitigated" value={MOCK_RISKS.filter((r) => r.status === 'mitigated').length} color="green" />
        <AdminStatCard icon="fa-eye" label="Monitoring" value={MOCK_RISKS.filter((r) => r.status === 'monitoring').length} color="orange" />
      </div>

      {/* Filters */}
      <AdminFilterBar>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        >
          <option value="all">All Categories</option>
          <option value="data_sovereignty">Data Sovereignty</option>
          <option value="third_party">Third-Party Risk</option>
        </select>
        <select
          value={filterRisk}
          onChange={(e) => setFilterRisk(e.target.value)}
          className="px-3 py-2 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        >
          <option value="all">All Risk Levels</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </AdminFilterBar>

      {/* Risk Table */}
      <AdminCard title="Risk Assessments" icon="fa-shield-alt" noPadding>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-dark-border">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Risk</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Level</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Owner</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Next Review</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {filtered.map((risk) => (
                <tr
                  key={risk.id}
                  className="hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors cursor-pointer"
                  onClick={() => setSelectedRisk(risk)}
                >
                  <td className="px-4 py-3 text-sm font-mono text-primary font-medium">{risk.id}</td>
                  <td className="px-4 py-3 text-sm font-medium text-text-primary dark:text-white">{risk.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {risk.category === 'data_sovereignty' ? 'Data Sovereignty' : 'Third-Party'}
                  </td>
                  <td className="px-4 py-3">
                    <AdminStatusPill status={risk.riskLevel === 'low' ? 'ready' : risk.riskLevel === 'medium' ? 'pending' : risk.riskLevel === 'high' ? 'warning' : 'critical'} label={RISK_LEVEL_MAP[risk.riskLevel]} />
                  </td>
                  <td className="px-4 py-3">
                    <AdminStatusPill status={risk.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{risk.owner}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={new Date(risk.nextAssessment) < new Date() ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-500 dark:text-gray-400'}>
                      {risk.nextAssessment}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all" title="View Details"><i className="fas fa-eye text-sm" /></button>
                      <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-all" title="Mitigate"><i className="fas fa-check text-sm" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {/* Detail Drawer */}
      {selectedRisk && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedRisk(null)} />
          <div className="relative ml-auto w-full max-w-lg bg-white dark:bg-dark-surface shadow-2xl overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-text-primary dark:text-white">Risk Details</h2>
                <button onClick={() => setSelectedRisk(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-elevated rounded-lg transition-all">
                  <i className="fas fa-times text-gray-500" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">ID</span>
                  <div className="font-mono text-primary font-medium">{selectedRisk.id}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Risk Name</span>
                  <div className="font-semibold text-text-primary dark:text-white text-lg">{selectedRisk.name}</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Category</span>
                    <div className="text-text-primary dark:text-white">{selectedRisk.category === 'data_sovereignty' ? 'Data Sovereignty' : 'Third-Party'}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Risk Level</span>
                    <div className="mt-1">
                      <AdminStatusPill status={selectedRisk.riskLevel === 'low' ? 'ready' : selectedRisk.riskLevel === 'medium' ? 'pending' : selectedRisk.riskLevel === 'high' ? 'warning' : 'critical'} label={RISK_LEVEL_MAP[selectedRisk.riskLevel]} />
                    </div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
                    <div className="mt-1"><AdminStatusPill status={selectedRisk.status} /></div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Owner</span>
                    <div className="text-text-primary dark:text-white">{selectedRisk.owner}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Last Assessed</span>
                    <div className="text-text-primary dark:text-white">{selectedRisk.lastAssessed}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Next Assessment</span>
                    <div className={new Date(selectedRisk.nextAssessment) < new Date() ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-text-primary dark:text-white'}>
                      {selectedRisk.nextAssessment}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-dark-border flex gap-2">
                <Button variant="primary" size="sm" icon={<i className="fas fa-edit" />}>Edit Risk</Button>
                <Button variant="secondary" size="sm" icon={<i className="fas fa-check-circle" />}>Mitigate</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}