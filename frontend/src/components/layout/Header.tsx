import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const handleLogout = () => {
    useAuthStore.getState().reset();
    navigate('/login');
  };
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-12 bg-[var(--bg-1)] border-b border-[var(--border-0)] flex items-center px-3 gap-3 flex-shrink-0 z-40">
      {/* Menu toggle */}
      <button
        onClick={onToggleSidebar}
        className="w-8 h-8 flex items-center justify-center text-[var(--text-2)] hover:text-[var(--text-0)] hover:bg-[var(--bg-2)] rounded-md transition-colors"
        aria-label="Toggle sidebar"
      >
        <i className="fas fa-bars text-sm" />
      </button>

      {/* Brand — compact, just the name */}
      <div className="flex items-center gap-2 mr-2">
        <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
          <span className="text-white text-xs font-bold">A</span>
        </div>
        <span className="text-sm font-semibold text-[var(--text-0)] hidden sm:block">AirGapped</span>
      </div>

      {/* Search — minimal, not prominent */}
      <div className={`flex-1 max-w-md transition-all duration-80 ${searchFocused ? 'max-w-lg' : ''}`}>
        <div className="relative">
          <i className="fas fa-search absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-3)] text-xs" />
          <input
            type="text"
            placeholder="Search... ⌘K"
            className="w-full h-8 pl-8 pr-3 text-sm bg-[var(--bg-2)] border border-[var(--border-0)] rounded-md focus:outline-none focus:border-primary focus:bg-[var(--bg-0)] transition-colors"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </div>
      </div>

      {/* Right side — sparse, just what's needed */}
      <div className="flex items-center gap-1 ml-auto">
        {/* Credits — small, data-like */}
        <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded text-xs text-[var(--text-2)]">
          <i className="fas fa-coins text-[var(--warning)]" style={{ fontSize: '10px' }} />
          <span className="font-data">$2,847</span>
        </div>

        {/* Notifications — just a dot, not a badge with count */}
        <button className="w-8 h-8 flex items-center justify-center text-[var(--text-2)] hover:text-[var(--text-0)] hover:bg-[var(--bg-2)] rounded-md relative transition-colors">
          <i className="fas fa-bell text-sm" />
        </button>

        {/* User menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-1.5 h-8 px-2 rounded-md hover:bg-[var(--bg-2)] transition-colors"
          >
            <div className="w-6 h-6 rounded-sm bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
              {user?.email?.[0]?.toUpperCase() || 'A'}
            </div>
            <i className={`fas fa-chevron-down text-[8px] text-[var(--text-3)] transition-transform duration-80 ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-[var(--bg-0)] border border-[var(--border-0)] rounded-md shadow-lg py-1 z-50">
              <div className="px-3 py-2 border-b border-[var(--border-0)]">
                <div className="text-sm font-medium text-[var(--text-0)] truncate">{user?.email || 'Admin User'}</div>
                <div className="text-2xs text-[var(--text-3)]">Administrator</div>
              </div>
              <button onClick={() => { navigate('/admin/settings'); setShowDropdown(false); }} className="w-full text-left px-3 py-1.5 text-sm text-[var(--text-1)] hover:bg-[var(--bg-2)] transition-colors">
                Settings
              </button>
              <button onClick={handleLogout} className="w-full text-left px-3 py-1.5 text-sm status-negative hover:bg-[var(--bg-2)] transition-colors">
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}