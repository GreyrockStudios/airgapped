import { useState } from 'react';
import { AdminPageHeader, AdminCard, AdminFilterBar, AdminStatusPill } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  source: string;
  timestamp: string;
  acknowledged: boolean;
}

interface HealthMetric {
  name: string;
  value: number;
  max: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
}

const MOCK_ALERTS: Alert[] = [
  { id: 'ALT-001', severity: 'critical', message: 'Database connection pool exhausted', source: 'PostgreSQL', timestamp: '2026-07-25T10:45:00Z', acknowledged: false },
  { id: 'ALT-002', severity: 'warning', message: 'Disk usage at 82% on /var/lib/postgresql', source: 'System', timestamp: '2026-07-25T10:30:00Z', acknowledged: false },
  { id: 'ALT-003', severity: 'info', message: 'Celery beat scheduler restarted', source: 'Celery', timestamp: '2026-07-25T09:15:00Z', acknowledged: true },
  { id: 'ALT-004', severity: 'warning', message: 'SSL certificate expires in 14 days', source: 'Nginx', timestamp: '2026-07-25T08:00:00Z', acknowledged: false },
  { id: 'ALT-005', severity: 'critical', message: 'AI service response time > 30s', source: 'AI Service', timestamp: '2026-07-25T10:50:00Z', acknowledged: false },
  { id: 'ALT-006', severity: 'info', message: 'Daily backup completed successfully', source: 'System', timestamp: '2026-07-25T03:00:00Z', acknowledged: true },
  { id: 'ALT-007', severity: 'warning', message: 'Memory usage at 78% on inference server', source: 'System', timestamp: '2026-07-25T10:20:00Z', acknowledged: false },
  { id: 'ALT-008', severity: 'info', message: 'New user account created: jsmith@acme.com', source: 'Auth', timestamp: '2026-07-25T09:45:00Z', acknowledged: true },
];

const HEALTH_METRICS: HealthMetric[] = [
  { name: 'CPU Usage', value: 42, max: 100, unit: '%', status: 'healthy' },
  { name: 'Memory', value: 78, max: 100, unit: '%', status: 'warning' },
  { name: 'Disk', value: 82, max: 100, unit: '%', status: 'warning' },
  { name: 'GPU Memory', value: 65, max: 100, unit: '%', status: 'healthy' },
];

const EXTENDED_METRICS: HealthMetric[] = [
  { name: 'DB Connections', value: 45, max: 100, unit: '', status: 'healthy' },
  { name: 'Redis Queue', value: 12, max: 1000, unit: 'jobs', status: 'healthy' },
  { name: 'AI Latency', value: 2.3, max: 10, unit: 's', status: 'healthy' },
];

const SERVICE_STATUS = [
  { name: 'Daphne (Backend)', status: 'running', uptime: '45d 12h', port: 8000 },
  { name: 'Nginx (Frontend)', status: 'running', uptime: '45d 12h', port: 80 },
  { name: 'PostgreSQL', status: 'running', uptime: '45d 12h', port: 5432 },
  { name: 'Redis', status: 'running', uptime: '45d 12h', port: 6379 },
  { name: 'Celery Worker', status: 'running', uptime: '45d 12h', port: 0 },
  { name: 'Celery Beat', status: 'running', uptime: '45d 12h', port: 0 },
  { name: 'AI Service (Ollama)', status: 'running', uptime: '30d 8h', port: 8001 },
  { name: 'RAG Service', status: 'running', uptime: '30d 8h', port: 8002 },
];

const SEVERITY_STYLES: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800',
};

const SEVERITY_ICONS: Record<string, string> = {
  critical: 'fa-exclamation-circle',
  warning: 'fa-exclamation-triangle',
  info: 'fa-info-circle',
};

function HealthGauge({ metric }: { metric: HealthMetric }) {
  const pct = Math.min(100, (metric.value / metric.max) * 100);
  const color = metric.status === 'healthy' ? 'bg-green-500' : metric.status === 'warning' ? 'bg-amber-500' : 'bg-red-500';
  const dotColor = metric.status === 'healthy' ? 'bg-green-500' : metric.status === 'warning' ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-5 hover:shadow-card-hover transition-all hover:-translate-y-0.5">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-2 h-2 rounded-full ${dotColor}`} />
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{metric.name}</span>
      </div>
      <div className="text-2xl font-bold text-text-primary dark:text-white">
        {metric.value}
        {metric.unit && <span className="text-xs font-normal text-gray-400 ml-0.5">{metric.unit}</span>}
      </div>
      <div className="mt-2 h-2 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function SystemHealth() {
  const [alerts, setAlerts] = useState(MOCK_ALERTS);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  const filteredAlerts = alerts.filter((a) => filterSeverity === 'all' || a.severity === filterSeverity);
  const criticalCount = alerts.filter((a) => a.severity === 'critical' && !a.acknowledged).length;
  const warningCount = alerts.filter((a) => a.severity === 'warning' && !a.acknowledged).length;

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-heartbeat"
        title="System Health"
        description="Monitor infrastructure, services, and alerts."
        actions={
          <div className="flex items-center gap-2">
            {criticalCount > 0 && <AdminStatusPill status="critical" label={`${criticalCount} Critical`} />}
            {warningCount > 0 && <AdminStatusPill status="warning" label={`${warningCount} Warnings`} />}
          </div>
        }
      />

      {/* Health Gauges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {HEALTH_METRICS.map((m) => (
          <HealthGauge key={m.name} metric={m} />
        ))}
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {EXTENDED_METRICS.map((m) => (
          <HealthGauge key={m.name} metric={m} />
        ))}
      </div>

      {/* Service Status */}
      <AdminCard title="Service Status" icon="fa-server" actions={<AdminStatusPill status="online" label="All Services Running" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {SERVICE_STATUS.map((s) => (
            <div key={s.name} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-dark-bg rounded-lg border border-gray-100 dark:border-dark-border hover:shadow-card-hover transition-all hover:-translate-y-0.5">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-text-primary dark:text-white truncate">{s.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Uptime: {s.uptime}{s.port ? ` · :${s.port}` : ''}
                </div>
              </div>
              <span className="text-xs font-medium text-green-600 dark:text-green-400 uppercase">{s.status}</span>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Alerts */}
      <AdminCard
        title="Active Alerts"
        icon="fa-bell"
        actions={
          <AdminFilterBar>
            {['all', 'critical', 'warning', 'info'].map((s) => (
              <Button
                key={s}
                variant={filterSeverity === s ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setFilterSeverity(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </AdminFilterBar>
        }
      >
        <div className="divide-y divide-gray-100 dark:divide-dark-border">
          {filteredAlerts.map((alert) => (
            <div key={alert.id} className={`flex items-start gap-3 p-4 hover:bg-gray-50 dark:hover:bg-dark-bg/50 transition-colors ${alert.acknowledged ? 'opacity-60' : ''}`}>
              <div className={`mt-0.5 px-2 py-0.5 rounded text-xs font-bold uppercase ${SEVERITY_STYLES[alert.severity]}`}>
                <i className={`fas ${SEVERITY_ICONS[alert.severity]} mr-1`} />
                {alert.severity}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-text-primary dark:text-white">{alert.message}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {alert.source} · {new Date(alert.timestamp).toLocaleString()}
                </div>
              </div>
              {!alert.acknowledged ? (
                <Button variant="secondary" size="sm" onClick={() => acknowledgeAlert(alert.id)}>Acknowledge</Button>
              ) : (
                <span className="text-xs text-gray-400 flex items-center gap-1"><i className="fas fa-check" /> Acknowledged</span>
              )}
            </div>
          ))}
          {filteredAlerts.length === 0 && (
            <div className="py-8 text-center text-gray-400 dark:text-gray-500">
              <i className="fas fa-check-circle text-2xl mb-2" />
              <div>No alerts matching filter</div>
            </div>
          )}
        </div>
      </AdminCard>
    </div>
  );
}