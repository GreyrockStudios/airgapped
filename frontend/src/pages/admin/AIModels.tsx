import { useState } from 'react';
import {
  AdminPageHeader,
  AdminStatCard,
  AdminCard,
  AdminStatusPill,
  AdminFilterBar,
  AdminEmptyState,
} from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';
import SearchInput from '../../components/common/SearchInput';

interface AIModel {
  id: string;
  name: string;
  version: string;
  type: string;
  status: 'active' | 'inactive' | 'pending' | 'loading';
  requests: string;
  avgLatency: string;
  memory: string;
  gpu: string;
}

const models: AIModel[] = [
  { id: '1', name: 'LLaMA 3 70B', version: 'v3.1-70B', type: 'Language', status: 'active', requests: '12.4K/day', avgLatency: '120ms', memory: '42GB', gpu: '2x A100' },
  { id: '2', name: 'Mistral 7B', version: 'v0.3-7B', type: 'Language', status: 'active', requests: '8.2K/day', avgLatency: '85ms', memory: '14GB', gpu: '1x A100' },
  { id: '3', name: 'Code LLaMA', version: 'v3.1-34B', type: 'Code', status: 'active', requests: '5.1K/day', avgLatency: '95ms', memory: '24GB', gpu: '1x A100' },
  { id: '4', name: 'Embedding Model', version: 'v2.0', type: 'Embedding', status: 'active', requests: '45K/day', avgLatency: '12ms', memory: '2GB', gpu: 'Shared' },
  { id: '5', name: 'Whisper Large', version: 'v3.0', type: 'Audio', status: 'inactive', requests: '0/day', avgLatency: '-', memory: '8GB', gpu: '1x A100' },
  { id: '6', name: 'SDXL', version: 'v1.0', type: 'Image', status: 'loading', requests: '0/day', avgLatency: '-', memory: '6GB', gpu: '1x A100' },
];

const POLICIES = [
  { name: 'Rate Limiting', desc: 'Limit requests per user per minute', enabled: true },
  { name: 'Content Filtering', desc: 'Filter harmful or inappropriate content', enabled: true },
  { name: 'Data Retention', desc: 'Auto-delete conversation data after 90 days', enabled: true },
  { name: 'Model Access Control', desc: 'Restrict model access by role', enabled: false },
  { name: 'Audit Logging', desc: 'Log all AI interactions for compliance', enabled: true },
];

const TYPE_TABS = [
  { id: 'all', label: 'All' },
  { id: 'Language', label: 'Language' },
  { id: 'Code', label: 'Code' },
  { id: 'Embedding', label: 'Embedding' },
  { id: 'Audio', label: 'Audio' },
  { id: 'Image', label: 'Image' },
];

export default function AIModels() {
  const [activeTab, setActiveTab] = useState<'models' | 'analytics' | 'policies'>('models');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredModels = models.filter((m) => {
    const matchesType = typeFilter === 'all' || m.type === typeFilter;
    const matchesSearch = !searchQuery || m.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const activeCount = models.filter((m) => m.status === 'active').length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-brain"
        title="AI Model Management"
        description="Configure and monitor AI models and policies."
        actions={
          <Button variant="primary" icon={<i className="fas fa-plus" />}>
            Deploy Model
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-arrow-up" label="Total Requests" value="70.7K" trend="+12% from last week" color="green" />
        <AdminStatCard icon="fa-bolt" label="Avg Latency" value="78ms" trend="-5ms from last week" color="blue" />
        <AdminStatCard icon="fa-microchip" label="GPU Utilization" value="67%" trend="+3% from last week" color="orange" />
        <AdminStatCard icon="fa-check-circle" label="Active Models" value={`${activeCount}/${models.length}`} color="emerald" />
      </div>

      {/* Section Tabs */}
      <AdminCard noPadding>
        <div className="flex border-b border-gray-200 dark:border-dark-border">
          {([
            { id: 'models' as const, label: 'Models', icon: 'fa-brain' },
            { id: 'analytics' as const, label: 'Analytics', icon: 'fa-chart-line' },
            { id: 'policies' as const, label: 'Policies', icon: 'fa-cog' },
          ]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-text-primary dark:hover:text-white'
              }`}
            >
              <i className={`fas ${tab.icon}`} />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'models' && (
          <div className="space-y-4 p-6">
            {/* Filter Bar */}
            <AdminFilterBar>
              <div className="flex gap-1 overflow-x-auto">
                {TYPE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setTypeFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      typeFilter === tab.id
                        ? 'bg-primary text-white'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-bg'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex-1">
                <SearchInput
                  placeholder="Search models..."
                  value={searchQuery}
                  onChange={setSearchQuery}
                />
              </div>
            </AdminFilterBar>

            {/* Models Table */}
            {filteredModels.length === 0 ? (
              <AdminEmptyState
                icon="fa-brain"
                title="No models found"
                description="No models match your current filters."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-dark-border">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Model</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Requests</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Latency</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Memory</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">GPU</th>
                      <th className="px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredModels.map((model) => (
                      <tr key={model.id} className="border-b border-gray-100 dark:border-dark-border last:border-0 hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-text-primary dark:text-white">{model.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{model.version}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md text-xs font-medium">{model.type}</span>
                        </td>
                        <td className="px-6 py-4">
                          <AdminStatusPill status={model.status} />
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{model.requests}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{model.avgLatency}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{model.memory}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{model.gpu}</td>
                        <td className="px-6 py-4">
                          <button className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors">
                            <i className="fas fa-ellipsis-v" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <AdminEmptyState
            icon="fa-chart-line"
            title="Analytics Dashboard"
            description="Detailed analytics and usage metrics will be displayed here."
          />
        )}

        {activeTab === 'policies' && (
          <div className="p-6 space-y-4">
            {POLICIES.map((policy) => (
              <div key={policy.name} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-dark-border hover:shadow-card-hover transition-all hover:-translate-y-0.5">
                <div>
                  <h4 className="font-medium text-text-primary dark:text-white">{policy.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{policy.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked={policy.enabled} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                </label>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}