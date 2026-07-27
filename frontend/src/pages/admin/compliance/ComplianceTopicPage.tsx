import { type ReactNode } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminEmptyState } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';

export type ComplianceCategory = 'fintrac' | 'fsra' | 'iso27001' | 'cis';

export interface ComplianceStat {
  label: string;
  value: string | number;
  icon?: string;
  color?: 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'teal' | 'orange' | 'emerald' | 'yellow';
  subtext?: string;
}

export interface ComplianceCard {
  title: string;
  subtitle?: string;
  icon: string;
  risk?: 'low' | 'medium' | 'high';
  description: string;
  features?: string[];
  action?: { label: string; primary?: boolean };
}

export interface ComplianceRow {
  id: string;
  title: string;
  status: 'compliant' | 'partial' | 'non_compliant' | 'not_assessed' | 'implemented' | 'planned' | 'not_started' | 'pending' | 'active';
  category?: string;
  owner?: string;
  details?: string;
  meta?: string;
}

export interface ComplianceTopicConfig {
  topic: string;
  category: ComplianceCategory;
  icon: string;
  description: string;
  badge?: string;
  alert?: { type: 'info' | 'warning' | 'danger'; message: string };
  stats: ComplianceStat[];
  cards?: ComplianceCard[];
  rows?: ComplianceRow[];
  notes?: string[];
  emptyState?: { title: string; description: string; icon?: string };
}

const STATUS_LABELS: Record<string, string> = {
  compliant: 'Compliant',
  partial: 'Partial',
  non_compliant: 'Non-Compliant',
  not_assessed: 'Not Assessed',
  implemented: 'Implemented',
  planned: 'Planned',
  not_started: 'Not Started',
  pending: 'Pending',
  active: 'Active',
};

const ALERT_STYLES: Record<string, string> = {
  info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
  warning: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200',
  danger: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
};

const ALERT_ICONS: Record<string, string> = {
  info: 'fa-info-circle',
  warning: 'fa-exclamation-triangle',
  danger: 'fa-times-circle',
};

const RISK_STYLES: Record<string, string> = {
  low: 'bg-green-500',
  medium: 'bg-amber-500',
  high: 'bg-red-500',
};

export interface ComplianceTopicPageProps {
  config: ComplianceTopicConfig;
  children?: ReactNode;
}

export default function ComplianceTopicPage({ config, children }: ComplianceTopicPageProps) {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={config.icon}
        title={config.topic}
        description={config.description}
        actions={
          <>
            <Button icon={<i className="fas fa-download" />}>Export</Button>
            <Button icon={<i className="fas fa-plus" />}>New {config.category === 'fintrac' ? 'Report' : config.category === 'fsra' ? 'Filing' : 'Assessment'}</Button>
          </>
        }
      />

      {config.badge && (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-md text-xs font-medium">
          <i className="fas fa-circle-check" />
          {config.badge}
        </div>
      )}

      {config.alert && (
        <div className={`border rounded-lg p-4 flex items-start gap-3 ${ALERT_STYLES[config.alert.type]}`}>
          <i className={`fas ${ALERT_ICONS[config.alert.type]} text-lg flex-shrink-0 mt-0.5`} />
          <div className="text-sm leading-relaxed">{config.alert.message}</div>
        </div>
      )}

      {/* Stats */}
      {config.stats?.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {config.stats.map((s, i) => (
            <AdminStatCard
              key={i}
              icon={s.icon}
              label={s.label}
              value={s.value}
              color={s.color}
              trend={s.subtext}
            />
          ))}
        </div>
      )}

      {/* Cards grid */}
      {config.cards && config.cards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {config.cards.map((c, i) => (
            <div
              key={i}
              className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-5 hover:shadow-card-hover transition-all hover:-translate-y-0.5 relative"
            >
              {c.risk && (
                <span className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${RISK_STYLES[c.risk]}`} title={`Risk: ${c.risk}`} />
              )}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <i className={`fas ${c.icon}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-text-primary dark:text-white truncate">{c.title}</h3>
                  {c.subtitle && <p className="text-xs text-gray-500 dark:text-gray-400">{c.subtitle}</p>}
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3">{c.description}</p>
              {c.features && c.features.length > 0 && (
                <ul className="space-y-1.5 mb-4">
                  {c.features.map((f, fi) => (
                    <li key={fi} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                      <i className="fas fa-check text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
              {c.action && (
                <button
                  className={`w-full px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                    c.action.primary
                      ? 'bg-primary text-white hover:bg-primary-dark'
                      : 'bg-gray-100 dark:bg-dark-elevated text-text-primary dark:text-white hover:bg-gray-200 dark:hover:bg-dark-bg border border-gray-200 dark:border-dark-border'
                  }`}
                >
                  {c.action.label}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Rows */}
      {config.rows && config.rows.length > 0 && (
        <AdminCard title="Recent Activity" icon="fa-list-ul" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-dark-border">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Item</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Owner</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Meta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                {config.rows.map((r, i) => (
                  <tr key={i} className="hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors">
                    <td className="px-6 py-3 text-xs font-mono text-primary font-medium whitespace-nowrap">{r.id}</td>
                    <td className="px-6 py-3 text-sm">
                      <div className="font-medium text-text-primary dark:text-white">{r.title}</div>
                      {r.details && <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{r.details}</div>}
                    </td>
                    <td className="px-6 py-3">
                      <AdminStatusPill status={r.status} label={STATUS_LABELS[r.status] || r.status} />
                    </td>
                    <td className="px-6 py-3 text-xs text-gray-600 dark:text-gray-300">{r.owner || '—'}</td>
                    <td className="px-6 py-3 text-xs text-gray-500 dark:text-gray-400">{r.meta || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}

      {/* Notes */}
      {config.notes && config.notes.length > 0 && (
        <AdminCard title="Implementation Notes" icon="fa-clipboard-list">
          <ul className="space-y-2">
            {config.notes.map((n, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300">
                <i className="fas fa-chevron-right text-primary text-xs mt-1.5 flex-shrink-0" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </AdminCard>
      )}

      {children}

      {config.emptyState && (
        <AdminEmptyState
          title={config.emptyState.title}
          description={config.emptyState.description}
          icon={config.emptyState.icon}
        />
      )}
    </div>
  );
}
