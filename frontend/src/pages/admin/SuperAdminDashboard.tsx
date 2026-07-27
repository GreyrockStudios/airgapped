import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

const STATS = [
  { icon: 'fa-users', label: 'Total Users', value: '187', trend: '+12 this month', color: 'blue' as const },
  { icon: 'fa-signal', label: 'Active Sessions', value: '34', trend: '+5 today', color: 'green' as const },
  { icon: 'fa-robot', label: 'AI Queries (24h)', value: '1,247', trend: '+18%', color: 'purple' as const },
  { icon: 'fa-shield-alt', label: 'Compliance Score', value: '87%', trend: '+3%', color: 'emerald' as const },
  { icon: 'fa-exclamation-triangle', label: 'Open Alerts', value: '7', trend: '-2 from yesterday', color: 'orange' as const },
  { icon: 'fa-file-contract', label: 'Policies Due Review', value: '3', trend: 'This week', color: 'yellow' as const },
  { icon: 'fa-dollar-sign', label: 'Revenue (MTD)', value: '$14.2K', trend: '+8%', color: 'green' as const },
  { icon: 'fa-server', label: 'System Uptime', value: '99.97%', trend: '30d', color: 'blue' as const },
];

const RECENT_ACTIVITY = [
  { action: 'New user registered', detail: 'jsmith@acmefinancial.com', time: '2 min ago', icon: 'fa-user-plus', color: 'blue' },
  { action: 'Policy approved', detail: 'Information Security Policy v2.1', time: '15 min ago', icon: 'fa-check-circle', color: 'green' },
  { action: 'Compliance alert', detail: 'FINTRAC 24-hour rule overdue review', time: '1 hour ago', icon: 'fa-exclamation-triangle', color: 'orange' },
  { action: 'AI model updated', detail: 'Llama 3.1 70B available', time: '2 hours ago', icon: 'fa-robot', color: 'purple' },
  { action: 'Risk assessment completed', detail: 'Cross-Border Data Transfer (RSK-001)', time: '3 hours ago', icon: 'fa-shield-alt', color: 'emerald' },
  { action: 'New customer onboarded', detail: 'TechCorp Solutions', time: '5 hours ago', icon: 'fa-building', color: 'blue' },
  { action: 'Backup completed', detail: 'Daily automated backup', time: '6 hours ago', icon: 'fa-database', color: 'green' },
  { action: 'SOP review requested', detail: 'Incident Escalation Matrix v1.3', time: '8 hours ago', icon: 'fa-clipboard-list', color: 'yellow' },
];

const QUICK_LINKS = [
  { label: 'Manage Users', icon: 'fa-users-cog', to: '/admin/iam', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30' },
  { label: 'View Reports', icon: 'fa-chart-bar', to: '/admin/reports', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30' },
  { label: 'Compliance', icon: 'fa-clipboard-check', to: '/admin/compliance', color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/30' },
  { label: 'System Health', icon: 'fa-heartbeat', to: '/admin/health', color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30' },
  { label: 'AI Models', icon: 'fa-brain', to: '/admin/ai-models', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30' },
  { label: 'Settings', icon: 'fa-cog', to: '/admin/settings', color: 'bg-gray-50 dark:bg-gray-900/20 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900/30' },
  { label: 'Policies', icon: 'fa-file-contract', to: '/admin/policies', color: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/30' },
  { label: 'Risk Mgmt', icon: 'fa-shield-virus', to: '/admin/risk', color: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30' },
];

const COLOR_MAP: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  green: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
  yellow: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  red: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
};

const SERVICES = [
  { name: 'Backend (Daphne)', status: 'healthy' as const, uptime: '99.99%', latency: '12ms' },
  { name: 'Frontend (Nginx)', status: 'healthy' as const, uptime: '100%', latency: '3ms' },
  { name: 'Database (PostgreSQL)', status: 'healthy' as const, uptime: '99.97%', latency: '2ms' },
  { name: 'Cache (Redis)', status: 'healthy' as const, uptime: '100%', latency: '<1ms' },
  { name: 'AI Service (Ollama)', status: 'healthy' as const, uptime: '99.5%', latency: '850ms' },
  { name: 'RAG Service', status: 'healthy' as const, uptime: '99.9%', latency: '120ms' },
  { name: 'Celery Worker', status: 'healthy' as const, uptime: '99.8%', latency: '—' },
  { name: 'Celery Beat', status: 'healthy' as const, uptime: '99.8%', latency: '—' },
];

const COMPLIANCE = [
  { name: 'FINTRAC', score: 83, total: 12, compliant: 7 },
  { name: 'CIS Controls', score: 67, total: 12, compliant: 5 },
  { name: 'ISO 27001', score: 45, total: 20, compliant: 9 },
  { name: 'FSRA', score: 72, total: 8, compliant: 6 },
  { name: 'Data Risk', score: 75, total: 8, compliant: 2 },
];

export default function SuperAdminDashboard() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-tachometer-alt"
        title="Super Admin Dashboard"
        description="Platform overview and quick access to all management functions."
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={<i className="fas fa-sync-alt" />}>Refresh</Button>
            <Button variant="primary" icon={<i className="fas fa-cog" />}>System Settings</Button>
          </div>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STATS.map((stat) => (
          <AdminStatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Links */}
        <AdminCard title="Quick Links" icon="fa-th-large">
          <div className="grid grid-cols-2 gap-3">
            {QUICK_LINKS.map((link) => (
              <a key={link.label} href={link.to} className={`flex items-center gap-2 p-3 rounded-lg transition-all hover:shadow-card-hover hover:-translate-y-0.5 ${link.color}`}>
                <i className={`fas ${link.icon}`} />
                <span className="text-sm font-medium">{link.label}</span>
              </a>
            ))}
          </div>
        </AdminCard>

        {/* Recent Activity */}
        <AdminCard title="Recent Activity" icon="fa-clock" actions={<a href="#" className="text-sm text-primary hover:text-primary-dark">View all</a>}>
          <div className="space-y-1">
            {RECENT_ACTIVITY.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-bg/50 transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${COLOR_MAP[item.color]}`}>
                  <i className={`fas ${item.icon} text-sm`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-text-primary dark:text-white">{item.action}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{item.detail}</div>
                </div>
                <div className="text-xs text-gray-400 whitespace-nowrap">{item.time}</div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Service Health */}
        <AdminCard title="Service Health" icon="fa-heartbeat" actions={<AdminStatusPill status="healthy" label="All Systems Go" />}>
          <div className="space-y-1">
            {SERVICES.map((svc) => (
              <div key={svc.name} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-bg/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm font-medium text-text-primary dark:text-white">{svc.name}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <span>{svc.uptime}</span>
                  <span>{svc.latency}</span>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        {/* Compliance Summary */}
        <AdminCard title="Compliance Summary" icon="fa-clipboard-check" actions={<a href="/admin/compliance" className="text-sm text-primary hover:text-primary-dark">View details</a>}>
          <div className="space-y-4">
            {COMPLIANCE.map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-text-primary dark:text-white">{item.name}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{item.compliant}/{item.total} compliant ({item.score}%)</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      item.score >= 80 ? 'bg-green-500' : item.score >= 60 ? 'bg-amber-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}