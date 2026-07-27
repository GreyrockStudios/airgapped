import { useState } from 'react';
import { AdminPageHeader, AdminCard } from '../../components/admin/AdminShared';

interface Backup {
  id: string;
  name: string;
  type: 'full' | 'incremental' | 'snapshot';
  status: 'completed' | 'running' | 'failed';
  size: string;
  createdAt: string;
  duration: string;
}

const mockBackups: Backup[] = [
  { id: 'BKP-001', name: 'Full System Backup', type: 'full', status: 'completed', size: '2.4 GB', createdAt: 'Today 01:00 UTC', duration: '45 min' },
  { id: 'BKP-002', name: 'Database Incremental', type: 'incremental', status: 'completed', size: '128 MB', createdAt: 'Today 06:00 UTC', duration: '8 min' },
  { id: 'BKP-003', name: 'Volume Snapshot', type: 'snapshot', status: 'completed', size: '8.1 GB', createdAt: 'Yesterday 01:00 UTC', duration: '2 min' },
  { id: 'BKP-004', name: 'Database Incremental', type: 'incremental', status: 'completed', size: '96 MB', createdAt: 'Yesterday 06:00 UTC', duration: '6 min' },
  { id: 'BKP-005', name: 'Config Backup', type: 'full', status: 'failed', size: '-', createdAt: '2 days ago', duration: '12 min (failed)' },
];

const statusColors = { completed: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400', running: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400', failed: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' };
const typeIcons = { full: 'fa-database', incremental: 'fa-layer-group', snapshot: 'fa-camera' };

export default function Backups() {
  const [backups] = useState(mockBackups);
  const totalSize = '10.7 GB';
  return (
    <><AdminPageHeader title="Backups" description="System backup management and recovery" icon="fa-hdd" />
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-dark-elevated rounded-lg border border-gray-200 dark:border-dark-border p-3 text-center">
            <div className="text-xl font-bold text-gray-900 dark:text-white">{backups.length}</div>
            <div className="text-[10px] text-gray-500 uppercase">Total Backups</div>
          </div>
          <div className="bg-white dark:bg-dark-elevated rounded-lg border border-gray-200 dark:border-dark-border p-3 text-center">
            <div className="text-xl font-bold text-gray-900 dark:text-white">{totalSize}</div>
            <div className="text-[10px] text-gray-500 uppercase">Storage Used</div>
          </div>
          <div className="bg-white dark:bg-dark-elevated rounded-lg border border-gray-200 dark:border-dark-border p-3 text-center">
            <div className="text-xl font-bold text-green-600">{backups.filter(b => b.status === 'completed').length}</div>
            <div className="text-[10px] text-gray-500 uppercase">Successful</div>
          </div>
          <div className="bg-white dark:bg-dark-elevated rounded-lg border border-gray-200 dark:border-dark-border p-3 text-center">
            <div className="text-xl font-bold text-red-600">{backups.filter(b => b.status === 'failed').length}</div>
            <div className="text-[10px] text-gray-500 uppercase">Failed</div>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button className="px-4 py-2 bg-gray-100 dark:bg-dark-elevated text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-dark-border transition-colors"><i className="fas fa-clock mr-2" />Schedule</button>
          <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"><i className="fas fa-plus mr-2" />Backup Now</button>
        </div>
        <div className="bg-white dark:bg-dark-elevated rounded-xl border border-gray-200 dark:border-dark-border">
          {backups.map((backup, i) => (
            <div key={backup.id} className={`p-4 ${i < backups.length - 1 ? 'border-b border-gray-100 dark:border-dark-border' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 dark:bg-dark-border rounded-lg flex items-center justify-center"><i className={`fas ${typeIcons[backup.type]} text-xs text-gray-500`} /></div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{backup.name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${statusColors[backup.status]}`}>{backup.status}</span>
                    </div>
                    <div className="flex gap-3 mt-0.5 text-xs text-gray-500">
                      <span>{backup.size}</span>
                      <span>{backup.createdAt}</span>
                      <span>{backup.duration}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1 text-xs bg-gray-100 dark:bg-dark-border rounded-lg hover:bg-gray-200 dark:hover:bg-dark-border transition-colors">Restore</button>
                  <button className="px-3 py-1 text-xs bg-gray-100 dark:bg-dark-border rounded-lg hover:bg-gray-200 dark:hover:bg-dark-border transition-colors">Download</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
