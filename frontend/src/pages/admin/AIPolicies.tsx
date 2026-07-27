import { useState } from 'react';
import { AdminPageHeader, AdminCard } from '../../components/admin/AdminShared';

interface Policy {
  id: string;
  name: string;
  category: string;
  status: 'active' | 'draft' | 'archived';
  lastModified: string;
  description: string;
}

const mockPolicies: Policy[] = [
  { id: 'POL-001', name: 'AI Model Usage Policy', category: 'Usage', status: 'active', lastModified: '2024-01-15', description: 'Defines acceptable use of AI models, including prohibited content generation and rate limits.' },
  { id: 'POL-002', name: 'Data Retention Policy', category: 'Data', status: 'active', lastModified: '2024-01-10', description: 'Specifies retention periods for AI-generated content, chat logs, and training data.' },
  { id: 'POL-003', name: 'Model Access Control', category: 'Access', status: 'active', lastModified: '2024-01-08', description: 'Controls which users and roles can access which AI models and capabilities.' },
  { id: 'POL-004', name: 'Bias Mitigation Policy', category: 'Ethics', status: 'draft', lastModified: '2024-01-05', description: 'Procedures for detecting and mitigating bias in AI model outputs.' },
  { id: 'POL-005', name: 'Incident Response Plan', category: 'Security', status: 'active', lastModified: '2023-12-20', description: 'Response procedures for AI-related security incidents and content violations.' },
];

const statusColors = { active: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400', draft: 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400', archived: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400' };

export default function AIPolicies() {
  const [policies] = useState(mockPolicies);
  return (
    <><AdminPageHeader title="AI Policies" description="Manage AI model usage policies and compliance rules" icon="fa-cog" />
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-3">
            {(['active', 'draft', 'archived'] as const).map(s => {
              const count = policies.filter(p => p.status === s).length;
              return <div key={s} className="px-3 py-2 bg-white dark:bg-dark-elevated rounded-lg border border-gray-200 dark:border-dark-border text-center">
                <div className="text-lg font-bold text-gray-900 dark:text-white">{count}</div>
                <div className="text-[10px] text-gray-500 uppercase">{s}</div>
              </div>;
            })}
          </div>
          <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors">
            <i className="fas fa-plus mr-2" />New Policy
          </button>
        </div>
        <div className="bg-white dark:bg-dark-elevated rounded-xl border border-gray-200 dark:border-dark-border">
          {policies.map((policy, i) => (
            <div key={policy.id} className={`p-4 ${i < policies.length - 1 ? 'border-b border-gray-100 dark:border-dark-border' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{policy.name}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${statusColors[policy.status]}`}>{policy.status}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{policy.description}</p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <span className="text-xs text-gray-400">{policy.lastModified}</span>
                  <button className="text-xs text-primary hover:underline">Edit</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
