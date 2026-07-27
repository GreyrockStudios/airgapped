import { Outlet } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';

interface AppShellProps {
  children?: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[var(--bg-2)]">
      <Header onToggleSidebar={() => {
        if (window.innerWidth < 768) {
          setMobileOpen(!mobileOpen);
        } else {
          setSidebarCollapsed(!sidebarCollapsed);
        }
      }} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />

        <main
          className={`flex-1 overflow-y-auto transition-[margin] duration-80 ${
            sidebarCollapsed ? 'md:ml-0' : 'md:ml-0'
          }`}
        >
          <div className="p-3 md:p-4 lg:p-5 max-w-[1400px] mx-auto">
            {children || <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}