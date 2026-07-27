import { useState } from 'react';
import AdminShared from '../../components/admin/AdminShared';

interface Alert {
  id: string;
  type: 'security' | 'compliance' | 'system' | 'performance';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  timestamp: string;
  acknowledged: boolean;
}

const mockAlerts: Alert[] = [
  { id: 'ALT-001', type: 'security', severity: 'critical', title: 'Failed Login Attempts Exceeded', description: 'User account locked after 5 consecutive failed login attempts from IP 192.168.1.45', timestamp: '2 minutes ago', acknowledged: false },
  { id: 'ALT-002', type: 'compliance', severity: 'warning', title: 'FINTRAC Report Deadline Approaching', description: '3 Large Cash Transaction Reports due within 24 hours', timestamp: '15 minutes ago', acknowledged: false },
  { id: 'ALT-003', type: 'system', severity: 'info', title: 'Database Maintenance Scheduled', description: 'PostgreSQL vacuum analyze scheduled for 02:00 UTC tonight', timestamp: '1 hour ago', acknowledged: true },
  { id: 'ALT-004', type: 'performance', severity: 'warning', title: 'High Memory Usage', description: 'Server memory usage at 87%. Consider scaling or optimizing queries.', timestamp: '3 hours ago', acknowledged: false },
  { id: 'ALT-005', type: 'security', severity: 'info', title: 'SSL Certificate Renewal', description: 'SSL certificate expires in 30 days. Auto-renewal is configured.', timestamp: '1 day ago', acknowledged: true },
];

const severityColors = { critical: 'text-red-600 bg-red-50 dark:bg-red-900/20', warning: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20', info: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' };
const typeIcons = { security: 'fa-shield-alt', compliance: 'fa-clipboard-check', system: 'fa-server', performance: 'fa-tachometer-alt' };

export default function Alerts() {
  const [alerts, setAlerts] = useState(mockAlerts);
  const [filter, setFilter] = useState<'all' | 'security' | 'compliance' | 'system' | 'performance'>('all');
  const [showAcknowledged, setShowAcknowledged] = useState(false);

  const filtered = alerts.filter(a => (filter === 'all' || a.type === filter) && (showAcknowledged || !a.acknowledged));

  return (
    <><AdminPageHeader title="Alerts" description="System alerts and notifications" icon="fa-bell" />
      <div className="mb-4 flex gap-2 flex-wrap">
        {(['all', 'security', 'compliance', 'system', 'performance'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <label className="flex items-center gap-2 ml-auto text-xs text-gray-500">
          <input type="checkbox" checked={showAcknowledged} onChange={e => setShowAcknowledged(e.target.checked)} className="rounded" />
          Show acknowledged
        </label>
      </div>
      <div className="space-y-3">
        {filtered.length === 0 && <p className="text-center text-gray-400 py-8">No active alerts</p>}
        {filtered.map(alert => (
          <div key={alert.id} className={`rounded-lg border p-4 ${alert.acknowledged ? 'border-gray-200 dark:border-dark-border opacity-60' : 'border-gray-300 dark:border-dark-border'}`}>
            <div className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${severityColors[alert.severity]}`}>
                <i className={`fas ${typeIcons[alert.type]} text-sm`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{alert.title}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${severityColors[alert.severity]}`}>{alert.severity}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{alert.description}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[10px] text-gray-400">{alert.id}</span>
                  <span className="text-[10px] text-gray-400">{alert.timestamp}</span>
                </div>
              </div>
              {!alert.acknowledged && (
                <button onClick={() => setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, acknowledged: true } : a))} className="px-3 py-1 text-xs bg-gray-100 dark:bg-dark-elevated rounded-lg hover:bg-gray-200 dark:hover:bg-dark-border transition-colors">Acknowledge</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
