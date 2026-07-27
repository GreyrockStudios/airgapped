import { useState } from 'react';
import { AdminPageHeader, AdminCard } from '../../components/admin/AdminShared';

interface MaintenanceTask {
  id: string;
  name: string;
  type: 'scheduled' | 'recurring' | 'manual';
  status: 'pending' | 'running' | 'completed' | 'failed';
  nextRun: string;
  lastRun: string;
  duration: string;
}

const mockTasks: MaintenanceTask[] = [
  { id: 'MNT-001', name: 'Database Vacuum Analyze', type: 'recurring', status: 'completed', nextRun: 'Tomorrow 02:00 UTC', lastRun: '2 hours ago', duration: '12 min' },
  { id: 'MNT-002', name: 'Log Rotation', type: 'recurring', status: 'completed', nextRun: 'Tonight 23:59 UTC', lastRun: '1 day ago', duration: '2 min' },
  { id: 'MNT-003', name: 'SSL Certificate Renewal', type: 'scheduled', status: 'pending', nextRun: 'In 30 days', lastRun: 'Never', duration: '-' },
  { id: 'MNT-004', name: 'Redis Cache Flush', type: 'manual', status: 'pending', nextRun: 'On demand', lastRun: '3 days ago', duration: '1 min' },
  { id: 'MNT-005', name: 'Full System Backup', type: 'recurring', status: 'pending', nextRun: 'Tonight 01:00 UTC', lastRun: '1 day ago', duration: '45 min' },
];

const statusColors = { pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400', running: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400', completed: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400', failed: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' };

export default function Maintenance() {
  const [tasks] = useState(mockTasks);
  return (
    <><AdminPageHeader title="Maintenance" description="Scheduled and on-demand system maintenance tasks" icon="fa-tools" />
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(['pending', 'running', 'completed', 'failed'] as const).map(s => (
            <div key={s} className="bg-white dark:bg-dark-elevated rounded-lg border border-gray-200 dark:border-dark-border p-3 text-center">
              <div className="text-xl font-bold text-gray-900 dark:text-white">{tasks.filter(t => t.status === s).length}</div>
              <div className="text-[10px] text-gray-500 uppercase">{s}</div>
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-dark-elevated rounded-xl border border-gray-200 dark:border-dark-border">
          {tasks.map((task, i) => (
            <div key={task.id} className={`p-4 ${i < tasks.length - 1 ? 'border-b border-gray-100 dark:border-dark-border' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{task.name}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${statusColors[task.status]}`}>{task.status}</span>
                    <span className="text-[10px] text-gray-400 bg-gray-100 dark:bg-dark-border px-1.5 py-0.5 rounded">{task.type}</span>
                  </div>
                  <div className="flex gap-4 mt-1 text-xs text-gray-500">
                    <span>Last: {task.lastRun}</span>
                    <span>Next: {task.nextRun}</span>
                    <span>Duration: {task.duration}</span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  {task.type === 'manual' && <button className="px-3 py-1 text-xs bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">Run Now</button>}
                  <button className="px-3 py-1 text-xs bg-gray-100 dark:bg-dark-border rounded-lg hover:bg-gray-200 dark:hover:bg-dark-border transition-colors">History</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
