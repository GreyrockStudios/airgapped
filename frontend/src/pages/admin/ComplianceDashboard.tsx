import AdminLayout from '../../components/admin/AdminLayout';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface ComplianceFramework {
  name: string;
  icon: string;
  score: number;
  totalControls: number;
  passedControls: number;
  status: 'compliant' | 'partial' | 'non-compliant';
  lastAudit: string;
}

const frameworks: ComplianceFramework[] = [
  { name: 'FINTRAC', icon: 'fa-file-invoice', score: 94, totalControls: 48, passedControls: 45, status: 'compliant', lastAudit: '2024-01-15' },
  { name: 'ISO 27001', icon: 'fa-certificate', score: 87, totalControls: 114, passedControls: 99, status: 'partial', lastAudit: '2024-02-01' },
  { name: 'SOC 2 Type II', icon: 'fa-shield-alt', score: 91, totalControls: 62, passedControls: 56, status: 'compliant', lastAudit: '2023-12-20' },
  { name: 'GDPR', icon: 'fa-lock', score: 82, totalControls: 35, passedControls: 29, status: 'partial', lastAudit: '2024-01-28' },
  { name: 'PIPEDA', icon: 'fa-gavel', score: 96, totalControls: 28, passedControls: 27, status: 'compliant', lastAudit: '2024-03-01' },
];

const recentAudits = [
  { framework: 'FINTRAC', type: 'Scheduled Audit', status: 'completed' as const, date: 'Jan 15, 2024', findings: 3 },
  { framework: 'ISO 27001', type: 'Internal Review', status: 'completed' as const, date: 'Feb 1, 2024', findings: 15 },
  { framework: 'SOC 2', type: 'External Audit', status: 'in-progress' as const, date: 'Mar 5, 2024', findings: 0 },
  { framework: 'GDPR', type: 'Compliance Check', status: 'scheduled' as const, date: 'Mar 20, 2024', findings: 0 },
];

export default function ComplianceDashboard() {
  const overallScore = Math.round(frameworks.reduce((sum, f) => sum + f.score, 0) / frameworks.length);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <AdminPageHeader
          title="Compliance Dashboard"
          description="Monitor regulatory compliance across all frameworks"
          icon="fa-clipboard-check"
          actions={
            <Button icon={<i className="fas fa-download" />}>Export Report</Button>
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AdminStatCard icon="fa-chart-line" label="Overall Score" value={`${overallScore}%`} color="green" trend="↑ 3% from last quarter" />
          <AdminStatCard icon="fa-shield-alt" label="Frameworks" value={frameworks.length} color="blue" />
          <AdminStatCard icon="fa-check-circle" label="Compliant" value={frameworks.filter(f => f.status === 'compliant').length} color="emerald" />
          <AdminStatCard icon="fa-exclamation-triangle" label="Needs Attention" value={frameworks.filter(f => f.status === 'partial').length} color="orange" />
        </div>

        {/* Framework Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {frameworks.map((fw) => (
            <div key={fw.name} className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-6 hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    fw.score >= 90 ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                    fw.score >= 80 ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                    'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    <i className={`fas ${fw.icon}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary dark:text-white">{fw.name}</h3>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{fw.totalControls} controls</div>
                  </div>
                </div>
                <AdminStatusPill status={fw.status === 'compliant' ? 'compliant' : fw.status === 'partial' ? 'partial' : 'non_compliant'} />
              </div>

              {/* Score bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Score</span>
                  <span className="text-sm font-semibold text-text-primary dark:text-white">{fw.score}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-dark-elevated rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      fw.score >= 90 ? 'bg-green-500' :
                      fw.score >= 80 ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${fw.score}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{fw.passedControls}/{fw.totalControls} passed</span>
                <span>Last audit: {fw.lastAudit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Audits */}
        <AdminCard title="Recent Audits" icon="fa-history" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-dark-border">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Framework</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Findings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                {recentAudits.map((audit, i) => (
                  <tr key={i} className="hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors">
                    <td className="px-6 py-3 text-sm font-medium text-text-primary dark:text-white">{audit.framework}</td>
                    <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-300">{audit.type}</td>
                    <td className="px-6 py-3">
                      <AdminStatusPill
                        status={audit.status === 'completed' ? 'compliant' : audit.status === 'in-progress' ? 'partial' : 'planned'}
                        label={audit.status === 'in-progress' ? 'In Progress' : audit.status.charAt(0).toUpperCase() + audit.status.slice(1)}
                      />
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-500 dark:text-gray-400">{audit.date}</td>
                    <td className="px-6 py-3 text-sm text-gray-500 dark:text-gray-400">{audit.findings > 0 ? audit.findings : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      </div>
    </AdminLayout>
  );
}