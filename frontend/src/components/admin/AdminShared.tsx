/*
 * AdminShared — Compact, data-dense admin components.
 * 
 * NO gradient icon containers (AI tell)
 * NO rounded-2xl (template signature)
 * NO glassmorphism on data surfaces
 * Color ONLY for status, never decoration
 * Mono font for numbers
 * Tight spacing — 4-8px base
 */

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  icon?: string;
}

export function AdminPageHeader({ title, description, actions, icon }: AdminPageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h1 className="text-base font-semibold text-[var(--text-0)]">
          {icon && <i className={`fas ${icon} mr-1.5 text-[var(--text-2)]`} />}
          {title}
        </h1>
        {description && <p className="text-xs text-[var(--text-2)] mt-0.5">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

interface AdminStatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: string;
  color?: string;
  trend?: { value: string; direction: 'up' | 'down' | 'neutral' } | string;
}

export function AdminStatCard({ label, value, subtext, trend }: AdminStatCardProps) {
  const trendObj = typeof trend === 'string' ? undefined : trend;
  const trendStr = typeof trend === 'string' ? trend : undefined;
  return (
    <div className="surface p-3">
      <div className="stat-label">{label}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="stat-value">{value}</span>
        {trendObj && (
          <span className={`text-xs font-medium ${
            trendObj.direction === 'up' ? 'status-positive' : 
            trendObj.direction === 'down' ? 'status-negative' : 
            'text-[var(--text-3)]'
          }`}>
            {trendObj.direction === 'up' && '↑'}
            {trendObj.direction === 'down' && '↓'}
            {trendObj.value}
          </span>
        )}
        {trendStr && <span className="text-xs text-[var(--text-3)]">{trendStr}</span>}
      </div>
      {subtext && <div className="text-2xs text-[var(--text-3)] mt-0.5">{subtext}</div>}
    </div>
  );
}

interface AdminCardProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  noPadding?: boolean;
  icon?: string;
  className?: string;
}

export function AdminCard({ title, subtitle, actions, children, noPadding, icon, className }: AdminCardProps) {
  return (
    <div className={`surface ${className || ''}`}>
      {title && (
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-0)]">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-0)]">
              {icon && <i className={`fas ${icon} mr-1.5 text-[var(--text-2)]`} />}
              {title}
            </h3>
            {subtitle && <p className="text-2xs text-[var(--text-3)]">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={noPadding ? '' : 'p-4'}>
        {children}
      </div>
    </div>
  );
}

interface AdminStatusPillProps {
  status: 'positive' | 'negative' | 'warning' | 'neutral' | 'active' | 'pending' | string;
  label?: string;
}

export function AdminStatusPill({ status, label }: AdminStatusPillProps) {
  const displayLabel = label || status;
  const colorClass = 
    status === 'positive' || status === 'active' ? 'status-positive' :
    status === 'negative' ? 'status-negative' :
    status === 'warning' ? 'status-warning' :
    'text-[var(--text-3)]';
  const dotClass =
    status === 'positive' || status === 'active' ? 'positive' :
    status === 'negative' ? 'negative' :
    status === 'warning' ? 'warning' :
    'neutral';
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${colorClass}`}>
      <span className={`status-dot ${dotClass}`} />
      {displayLabel}
    </span>
  );
}

interface AdminFilterBarProps {
  children: React.ReactNode;
}

export function AdminFilterBar({ children }: AdminFilterBarProps) {
  return (
    <div className="flex items-center gap-2 mb-4 flex-wrap">
      {children}
    </div>
  );
}

interface AdminEmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: string;
}

export function AdminEmptyState({ title, description, action, icon }: AdminEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-10 h-10 rounded-md bg-[var(--bg-2)] border border-[var(--border-0)] flex items-center justify-center mb-3">
        <i className={`fas ${icon || 'fa-inbox'} text-[var(--text-3)]`} />
      </div>
      <h3 className="text-sm font-medium text-[var(--text-0)]">{title}</h3>
      {description && <p className="text-xs text-[var(--text-2)] mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}