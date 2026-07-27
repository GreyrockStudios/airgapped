import { NavLink } from 'react-router-dom';

interface AdminSidebarProps {
  collapsed?: boolean;
}

interface AdminNavGroup {
  title: string;
  items: { to: string; icon: string; label: string }[];
}

const adminNavGroups: AdminNavGroup[] = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', icon: 'fa-tachometer-alt', label: 'Dashboard' },
      { to: '/admin/health', icon: 'fa-heartbeat', label: 'System Health' },
      { to: '/admin/alerts', icon: 'fa-bell', label: 'Alerts' },
    ],
  },
  {
    title: 'User & Access',
    items: [
      { to: '/admin/iam', icon: 'fa-users', label: 'Identity & Access' },
      { to: '/admin/rbac', icon: 'fa-shield-alt', label: 'RBAC Management' },
      { to: '/admin/teams', icon: 'fa-user-friends', label: 'Teams' },
    ],
  },
  {
    title: 'AI & Models',
    items: [
      { to: '/admin/ai-models', icon: 'fa-brain', label: 'AI Models' },
      { to: '/admin/ai-analytics', icon: 'fa-chart-line', label: 'Analytics' },
      { to: '/admin/ai-policies', icon: 'fa-cog', label: 'Policies' },
    ],
  },
  {
    title: 'Compliance',
    items: [
      { to: '/admin/compliance', icon: 'fa-clipboard-check', label: 'Dashboard' },
      { to: '/admin/compliance/fintrac', icon: 'fa-file-invoice', label: 'FINTRAC' },
      { to: '/admin/compliance/iso27001', icon: 'fa-certificate', label: 'ISO 27001' },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/admin/sessions', icon: 'fa-user-clock', label: 'Active Sessions' },
      { to: '/admin/billing', icon: 'fa-credit-card', label: 'Billing' },
      { to: '/admin/maintenance', icon: 'fa-tools', label: 'Maintenance' },
      { to: '/admin/backups', icon: 'fa-hdd', label: 'Backups' },
    ],
  },
  {
    title: 'Customers',
    items: [
      { to: '/admin/customers', icon: 'fa-building', label: 'Dashboard' },
      { to: '/admin/customers/profiles', icon: 'fa-id-card', label: 'Profiles' },
      { to: '/admin/customers/onboarding', icon: 'fa-user-plus', label: 'Onboarding' },
      { to: '/admin/customers/billing', icon: 'fa-file-invoice-dollar', label: 'Per-Customer Billing' },
      { to: '/admin/customers/support', icon: 'fa-life-ring', label: 'Support Tickets' },
      { to: '/admin/customers/analytics', icon: 'fa-chart-pie', label: 'Analytics' },
    ],
  },
];

export default function AdminSidebar({ collapsed = false }: AdminSidebarProps) {
  return (
    <aside className={`w-56 bg-white dark:bg-dark-surface border-r border-gray-200 dark:border-dark-border overflow-y-auto ${collapsed ? 'hidden' : ''}`}>
      <div className="p-4 border-b border-gray-200 dark:border-dark-border">
        <div className="flex items-center gap-2">
          <i className="fas fa-shield-alt text-primary" />
          <span className="font-semibold text-sm">Admin Portal</span>
        </div>
      </div>
      <nav className="py-2">
        {adminNavGroups.map((group) => (
          <div key={group.title} className="mb-2">
            <div className="px-4 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
              {group.title}
            </div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors
                  ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-elevated'
                  }`
                }
              >
                <i className={`fas ${item.icon} w-5 text-center text-xs`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
