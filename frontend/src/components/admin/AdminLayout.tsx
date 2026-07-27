import { NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';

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
      { to: '/admin/sessions', icon: 'fa-user-clock', label: 'Active Sessions' },
    ],
  },
  {
    title: 'Users & Access',
    items: [
      { to: '/admin/iam', icon: 'fa-users', label: 'IAM' },
      { to: '/admin/rbac', icon: 'fa-shield-alt', label: 'RBAC' },
      { to: '/admin/teams', icon: 'fa-user-friends', label: 'Teams' },
    ],
  },
  {
    title: 'AI & Intelligence',
    items: [
      { to: '/admin/ai-models', icon: 'fa-brain', label: 'AI Models' },
      { to: '/admin/ai-analytics', icon: 'fa-chart-line', label: 'Analytics' },
    ],
  },
  {
    title: 'Compliance',
    items: [
      { to: '/admin/compliance', icon: 'fa-clipboard-check', label: 'Dashboard' },
      { to: '/admin/policies', icon: 'fa-file-contract', label: 'Policies' },
      { to: '/admin/fintrac', icon: 'fa-file-invoice', label: 'FINTRAC' },
      { to: '/admin/fsra', icon: 'fa-university', label: 'FSRA' },
      { to: '/admin/cis', icon: 'fa-lock', label: 'CIS Controls' },
      { to: '/admin/iso27001', icon: 'fa-certificate', label: 'ISO 27001' },
      { to: '/admin/sops', icon: 'fa-list-check', label: 'SOPs' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { to: '/admin/reports', icon: 'fa-chart-bar', label: 'Reports' },
      { to: '/admin/risk', icon: 'fa-exclamation-triangle', label: 'Risk' },
      { to: '/admin/billing', icon: 'fa-credit-card', label: 'Billing' },
      { to: '/admin/customers', icon: 'fa-building', label: 'Customers' },
      { to: '/admin/customers/profiles', icon: 'fa-id-card', label: 'Profiles' },
      { to: '/admin/customers/onboarding', icon: 'fa-user-plus', label: 'Onboarding' },
      { to: '/admin/customers/billing', icon: 'fa-file-invoice-dollar', label: 'Per-Cust Billing' },
      { to: '/admin/customers/support', icon: 'fa-life-ring', label: 'Support' },
      { to: '/admin/customers/analytics', icon: 'fa-chart-pie', label: 'Cust Analytics' },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/admin/settings', icon: 'fa-cog', label: 'Settings' },
      { to: '/admin/super-admin', icon: 'fa-crown', label: 'Super Admin' },
    ],
  },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="flex gap-6">
      {/* Admin sub-sidebar */}
      <nav className="hidden lg:block w-56 flex-shrink-0">
        <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border overflow-hidden sticky top-20 shadow-card">
          <div className="p-4 border-b border-gray-200 dark:border-dark-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary-dark rounded-lg flex items-center justify-center">
                <i className="fas fa-shield-alt text-white text-sm" />
              </div>
              <span className="font-semibold text-sm text-text-primary dark:text-white">Admin Portal</span>
            </div>
          </div>
          <div className="py-2 max-h-[calc(100vh-200px)] overflow-y-auto">
            {adminNavGroups.map((group) => (
              <div key={group.title} className="mb-1">
                <div className="px-4 py-1.5 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  {group.title}
                </div>
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/admin'}
                    className={({ isActive }: { isActive: boolean }) =>
                      `flex items-center gap-3 px-4 py-2 text-sm font-medium transition-all duration-200
                      ${
                        isActive
                          ? 'bg-primary/10 text-primary border-r-2 border-primary'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-elevated hover:text-text-primary dark:hover:text-white'
                      }`
                    }
                  >
                    <i className={`fas ${item.icon} w-5 text-center text-xs`} />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}