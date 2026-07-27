import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar, AdminEmptyState } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface Report {
  id: string;
  name: string;
  type: 'board' | 'custom' | 'package';
  status: 'ready' | 'generating' | 'scheduled';
  lastGenerated: string;
  schedule: string;
  format: string;
}

const MOCK_REPORTS: Report[] = [
  { id: 'RPT-001', name: 'Monthly Board Report', type: 'board', status: 'ready', lastGenerated: '2026-07-01', schedule: 'Monthly', format: 'PDF' },
  { id: 'RPT-002', name: 'Quarterly Risk Assessment', type: 'board', status: 'ready', lastGenerated: '2026-06-15', schedule: 'Quarterly', format: 'PDF' },
  { id: 'RPT-003', name: 'Compliance Status Summary', type: 'board', status: 'generating', lastGenerated: '2026-07-20', schedule: 'Weekly', format: 'PDF' },
  { id: 'RPT-004', name: 'User Activity Report', type: 'custom', status: 'ready', lastGenerated: '2026-07-24', schedule: 'On Demand', format: 'CSV' },
  { id: 'RPT-005', name: 'Policy Review Status', type: 'custom', status: 'scheduled', lastGenerated: '2026-07-15', schedule: 'Monthly', format: 'PDF' },
  { id: 'RPT-006', name: 'Audit Trail Export', type: 'package', status: 'ready', lastGenerated: '2026-07-22', schedule: 'On Demand', format: 'ZIP' },
  { id: 'RPT-007', name: 'RBAC Access Review', type: 'package', status: 'ready', lastGenerated: '2026-07-18', schedule: 'Monthly', format: 'PDF' },
  { id: 'RPT-008', name: 'System Health Report', type: 'custom', status: 'ready', lastGenerated: '2026-07-25', schedule: 'Daily', format: 'PDF' },
];

const TYPE_ICONS: Record<string, string> = {
  board: 'fa-building',
  custom: 'fa-cogs',
  package: 'fa-box',
};

export default function ReportingAnalytics() {
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = MOCK_REPORTS.filter((r) => {
    if (filterType !== 'all' && r.type !== filterType) return false;
    if (searchQuery && !r.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Reporting & Analytics"
        description="Generate, schedule, and manage reports."
        icon="fa-chart-bar"
        actions={
          <Button icon={<i className="fas fa-plus" />}>New Report</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-file-alt" label="Total Reports" value={MOCK_REPORTS.length} color="blue" />
        <AdminStatCard icon="fa-check-circle" label="Ready" value={MOCK_REPORTS.filter((r) => r.status === 'ready').length} color="green" />
        <AdminStatCard icon="fa-spinner" label="Generating" value={MOCK_REPORTS.filter((r) => r.status === 'generating').length} color="purple" />
        <AdminStatCard icon="fa-clock" label="Scheduled" value={MOCK_REPORTS.filter((r) => r.status === 'scheduled').length} color="yellow" />
      </div>

      {/* Filters */}
      <AdminFilterBar>
        <div className="flex gap-1 overflow-x-auto">
          {['all', 'board', 'custom', 'package'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                filterType === type
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated'
              }`}
            >
              {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex-1">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-text-primary dark:text-white transition-all"
            />
          </div>
        </div>
      </AdminFilterBar>

      {/* Reports Grid */}
      <AdminCard title="Reports" icon="fa-chart-bar">
        {filtered.length === 0 ? (
          <AdminEmptyState icon="fa-chart-bar" title="No reports found" description="Try adjusting your filters or create a new report." action={<Button size="sm" icon={<i className="fas fa-plus" />}>New Report</Button>} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((report) => (
              <div
                key={report.id}
                className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-5 hover:shadow-card-hover transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                      <i className={`fas ${TYPE_ICONS[report.type]}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary dark:text-white">{report.name}</h3>
                      <div className="mt-1">
                        <AdminStatusPill status={report.status} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Schedule</span>
                    <span className="text-text-primary dark:text-white font-medium">{report.schedule}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Format</span>
                    <span className="text-text-primary dark:text-white font-medium">{report.format}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Last Generated</span>
                    <span className="text-text-primary dark:text-white font-medium">{report.lastGenerated}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-dark-border">
                  <Button size="sm" variant="primary" icon={<i className="fas fa-play" />}>Generate</Button>
                  <Button size="sm" variant="secondary" icon={<i className="fas fa-calendar-alt" />}>Schedule</Button>
                  <Button size="sm" variant="outline" icon={<i className="fas fa-download" />} />
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}