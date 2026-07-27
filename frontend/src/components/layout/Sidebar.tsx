import { NavLink } from 'react-router-dom';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavGroup {
  label: string;
  items: { to: string; icon: string; label: string }[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
      { to: '/chat', icon: 'fa-comments', label: 'Chat' },
      { to: '/knowledge', icon: 'fa-book', label: 'Knowledge' },
      { to: '/files', icon: 'fa-folder', label: 'Files' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { to: '/admin', icon: 'fa-shield-alt', label: 'Overview' },
      { to: '/admin/iam', icon: 'fa-users', label: 'IAM' },
      { to: '/admin/sessions', icon: 'fa-desktop', label: 'Sessions' },
      { to: '/admin/ai-models', icon: 'fa-brain', label: 'AI Models' },
      { to: '/admin/compliance', icon: 'fa-clipboard-check', label: 'Compliance' },
    ],
  },
  {
    label: 'Customers',
    items: [
      { to: '/admin/customers', icon: 'fa-building', label: 'Dashboard' },
      { to: '/admin/customers/profiles', icon: 'fa-id-card', label: 'Profiles' },
      { to: '/admin/customers/onboarding', icon: 'fa-user-plus', label: 'Onboarding' },
      { to: '/admin/customers/billing', icon: 'fa-file-invoice-dollar', label: 'Billing' },
      { to: '/admin/customers/support', icon: 'fa-life-ring', label: 'Support' },
      { to: '/admin/customers/analytics', icon: 'fa-chart-pie', label: 'Analytics' },
      { to: '/admin/billing', icon: 'fa-credit-card', label: 'My Billing' },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/health', icon: 'fa-heartbeat', label: 'Health' },
      { to: '/admin/settings', icon: 'fa-cog', label: 'Settings' },
    ],
  },
];

export default function Sidebar({ collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onMobileClose} />
      )}

      {/* Desktop sidebar — flex child, no gaps */}
      <aside className={`
        hidden md:flex flex-col flex-shrink-0
        bg-[var(--bg-1)] border-r border-[var(--border-0)]
        transition-[width] duration-80 overflow-hidden
        ${collapsed ? 'w-[52px]' : 'w-[200px]'}
      `}>
        <nav className="flex-1 overflow-y-auto py-2">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-1">
              {!collapsed && (
                <div className="px-3 py-1 text-2xs font-semibold uppercase tracking-wider text-[var(--text-3)]">
                  {group.label}
                </div>
              )}
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin'}
                  className={({ isActive }) =>
                    `sidebar-nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <i className={`fas ${item.icon} text-xs w-4 text-center flex-shrink-0`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {!collapsed && (
          <div className="px-3 py-2 border-t border-[var(--border-0)] text-2xs text-[var(--text-3)]">
            v7.8 · <span className="status-dot positive inline-block align-middle mr-0.5" /> Operational
          </div>
        )}
      </aside>

      {/* Mobile sidebar — overlay */}
      {mobileOpen && (
        <aside className="fixed top-12 left-0 bottom-0 w-[200px] z-50 md:hidden bg-[var(--bg-1)] border-r border-[var(--border-0)] flex flex-col">
          <nav className="flex-1 overflow-y-auto py-2">
            {navGroups.map((group) => (
              <div key={group.label} className="mb-1">
                <div className="px-3 py-1 text-2xs font-semibold uppercase tracking-wider text-[var(--text-3)]">
                  {group.label}
                </div>
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/admin'}
                    className={({ isActive }) =>
                      `sidebar-nav-item ${isActive ? 'active' : ''}`
                    }
                    onClick={onMobileClose}
                  >
                    <i className={`fas ${item.icon} text-xs w-4 text-center flex-shrink-0`} />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="px-3 py-2 border-t border-[var(--border-0)] text-2xs text-[var(--text-3)]">
            v7.8 · <span className="status-dot positive inline-block align-middle mr-0.5" /> Operational
          </div>
        </aside>
      )}
    </>
  );
}