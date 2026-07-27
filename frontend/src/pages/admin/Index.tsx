import AdminLayout from '../../components/admin/AdminLayout';
import { AdminPageHeader, AdminStatCard, AdminCard } from '../../components/admin/AdminShared';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

const systemServices = [
  { name: 'API Gateway', status: 'online' as const, uptime: '99.9%', response: '45ms' },
  { name: 'LLM Engine', status: 'online' as const, uptime: '99.8%', response: '120ms' },
  { name: 'Auth Service', status: 'online' as const, uptime: '100%', response: '15ms' },
  { name: 'Vector DB', status: 'online' as const, uptime: '99.7%', response: '30ms' },
  { name: 'Storage', status: 'warning' as const, uptime: '98.5%', response: '200ms' },
  { name: 'Cache', status: 'online' as const, uptime: '99.9%', response: '5ms' },
];

const recentAlerts = [
  { title: 'Storage capacity reaching 85%', severity: 'warning' as const, time: '5 min ago' },
  { title: 'New user registered: emma.garcia', severity: 'info' as const, time: '1 hr ago' },
  { title: 'Backup completed successfully', severity: 'success' as const, time: '2 hrs ago' },
  { title: 'LLM model updated to v2.4.1', severity: 'info' as const, time: '4 hrs ago' },
];

export default function AdminIndex() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <AdminPageHeader
          title="Admin Dashboard"
          description="System overview and management"
          icon="fa-shield-alt"
          actions={
            <Button icon={<i className="fas fa-cog" />}>Settings</Button>
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AdminStatCard icon="fa-users" label="Total Users" value="47" color="blue" />
          <AdminStatCard icon="fa-signal" label="Active Sessions" value="23" color="green" />
          <AdminStatCard icon="fa-brain" label="AI Requests Today" value="1,284" color="purple" />
          <AdminStatCard icon="fa-clipboard-check" label="Compliance Score" value="94%" color="yellow" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* System Health */}
          <div className="lg:col-span-2">
            <AdminCard title="System Health" icon="fa-heartbeat" actions={
              <span className="text-xs text-gray-500">Updated just now</span>
            } noPadding>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-6">
                {systemServices.map((svc) => (
                  <div key={svc.name} className="bg-gray-50 dark:bg-dark-elevated rounded-lg p-4 border border-gray-100 dark:border-dark-border hover:shadow-card-hover transition-all hover:-translate-y-0.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-text-primary dark:text-white">{svc.name}</span>
                      <StatusBadge status={svc.status} size="sm" />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>Uptime: {svc.uptime}</span>
                      <span>{svc.response}</span>
                    </div>
                  </div>
                ))}
              </div>
            </AdminCard>
          </div>

          {/* Alerts */}
          <AdminCard title="Recent Alerts" icon="fa-bell" actions={
            <a href="#" className="text-sm text-primary hover:text-primary-dark transition-colors">View all</a>
          } noPadding>
            <div className="divide-y divide-gray-100 dark:divide-dark-border">
              {recentAlerts.map((alert, i) => (
                <div key={i} className="flex items-start gap-3 px-6 py-3 hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs ${
                    alert.severity === 'warning' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                    alert.severity === 'success' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                    'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                  }`}>
                    <i className={`fas ${alert.severity === 'warning' ? 'fa-exclamation-triangle' : alert.severity === 'success' ? 'fa-check' : 'fa-info'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-text-primary dark:text-white">{alert.title}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">{alert.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>
      </div>
    </AdminLayout>
  );
}