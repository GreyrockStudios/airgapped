import { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill } from '../../components/admin/AdminShared';
import Table from '../../components/common/Table';
import SearchInput from '../../components/common/SearchInput';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'inactive' | 'pending';
  lastLogin: string;
  mfa: boolean;
  [key: string]: unknown;
}

const mockUsers: User[] = [
  { id: '1', name: 'John Smith', email: 'john.smith@company.com', role: 'Admin', department: 'Engineering', status: 'active', lastLogin: '2 hours ago', mfa: true },
  { id: '2', name: 'Sarah Johnson', email: 'sarah.j@company.com', role: 'User', department: 'Marketing', status: 'active', lastLogin: '1 day ago', mfa: true },
  { id: '3', name: 'Mike Davis', email: 'mike.d@company.com', role: 'Manager', department: 'Sales', status: 'active', lastLogin: '3 hours ago', mfa: false },
  { id: '4', name: 'Lisa Wang', email: 'lisa.w@company.com', role: 'User', department: 'Support', status: 'pending', lastLogin: 'Never', mfa: false },
  { id: '5', name: 'Emma Garcia', email: 'emma.g@company.com', role: 'User', department: 'HR', status: 'inactive', lastLogin: '30 days ago', mfa: true },
];

const mockRoles = [
  { name: 'Super Admin', users: 2, permissions: 45, description: 'Full system access' },
  { name: 'Admin', users: 5, permissions: 32, description: 'Administrative access' },
  { name: 'Manager', users: 12, permissions: 18, description: 'Team management access' },
  { name: 'User', users: 47, permissions: 8, description: 'Standard user access' },
  { name: 'Viewer', users: 15, permissions: 3, description: 'Read-only access' },
];

const mockTeams = [
  { name: 'Engineering', members: 12, lead: 'John Smith', status: 'active' },
  { name: 'Marketing', members: 8, lead: 'Sarah Johnson', status: 'active' },
  { name: 'Sales', members: 15, lead: 'Mike Davis', status: 'active' },
  { name: 'Support', members: 10, lead: 'Lisa Wang', status: 'active' },
  { name: 'HR', members: 5, lead: 'Emma Garcia', status: 'inactive' },
];

const userColumns = [
  { key: 'name', header: 'Name', render: (row: User) => (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-semibold">
        {row.name.split(' ').map(n => n[0]).join('')}
      </div>
      <div>
        <div className="font-medium text-text-primary dark:text-white">{row.name}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">{row.email}</div>
      </div>
    </div>
  )},
  { key: 'role', header: 'Role', render: (row: User) => (
    <span className="px-2.5 py-1 bg-primary/10 text-primary rounded-md text-xs font-medium">{row.role}</span>
  )},
  { key: 'department', header: 'Department' },
  { key: 'status', header: 'Status', render: (row: User) => <AdminStatusPill status={row.status} /> },
  { key: 'mfa', header: '2FA', render: (row: User) => (
    <span className={`text-sm ${row.mfa ? 'text-green-500' : 'text-gray-400'}`}>
      <i className={`fas ${row.mfa ? 'fa-check-circle' : 'fa-times-circle'}`} />
    </span>
  )},
  { key: 'lastLogin', header: 'Last Login', className: 'text-gray-500 dark:text-gray-400' },
];

export default function IAM() {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'teams'>('users');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { id: 'users' as const, label: 'Users', icon: 'fa-users', count: 47 },
    { id: 'roles' as const, label: 'Roles & Permissions', icon: 'fa-shield-alt', count: 5 },
    { id: 'teams' as const, label: 'Teams', icon: 'fa-user-friends', count: 5 },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <AdminPageHeader
          title="Identity & Access Management"
          description="Manage users, roles, and team access"
          icon="fa-users"
          actions={
            <Button icon={<i className="fas fa-plus" />} onClick={() => setShowInviteModal(true)}>
              Invite User
            </Button>
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <AdminStatCard icon="fa-users" label="Total Users" value="47" color="blue" />
          <AdminStatCard icon="fa-user-check" label="Active" value="38" color="green" />
          <AdminStatCard icon="fa-shield-alt" label="Roles" value="5" color="purple" />
          <AdminStatCard icon="fa-user-friends" label="Teams" value="5" color="yellow" />
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border shadow-card">
          <div className="flex border-b border-gray-200 dark:border-dark-border">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                  activeTab === tab.id
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-text-primary dark:hover:text-white'
                }`}
              >
                <i className={`fas ${tab.icon}`} />
                {tab.label}
                <span className="bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full text-xs">{tab.count}</span>
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'users' && (
          <div className="space-y-4">
            <AdminCard title="Users" icon="fa-users" actions={
              <div className="flex items-center gap-3">
                <SearchInput placeholder="Search users..." value={searchQuery} onChange={setSearchQuery} />
              </div>
            } noPadding>
              <Table
                columns={userColumns}
                data={mockUsers.filter((u) =>
                  searchQuery
                    ? u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      u.email.toLowerCase().includes(searchQuery.toLowerCase())
                    : true
                )}
                keyExtractor={(row) => row.id}
                onRowClick={(row) => console.log('User clicked:', row.id)}
              />
            </AdminCard>
          </div>
        )}

        {activeTab === 'roles' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockRoles.map((role) => (
              <AdminCard key={role.name} className="hover:-translate-y-0.5 transition-all duration-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-text-primary dark:text-white">{role.name}</h3>
                  <span className="px-2.5 py-1 bg-primary/10 text-primary rounded-md text-xs font-medium">{role.permissions} permissions</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{role.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    <i className="fas fa-users mr-1" /> {role.users} users
                  </span>
                  <button className="text-sm text-primary hover:text-primary-dark transition-colors">
                    Edit Permissions <i className="fas fa-arrow-right ml-1" />
                  </button>
                </div>
              </AdminCard>
            ))}
          </div>
        )}

        {activeTab === 'teams' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button variant="primary" icon={<i className="fas fa-plus" />}>Create Team</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockTeams.map((team) => (
                <AdminCard key={team.name} className="hover:-translate-y-0.5 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text-primary dark:text-white">{team.name}</h3>
                    <AdminStatusPill status={team.status} />
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    <i className="fas fa-user mr-1" /> Led by {team.lead}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">{team.members} members</span>
                    <button className="text-sm text-primary hover:text-primary-dark transition-colors">
                      Manage <i className="fas fa-arrow-right ml-1" />
                    </button>
                  </div>
                </AdminCard>
              ))}
            </div>
          </div>
        )}

        {/* Invite User Modal */}
        <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title="Invite User" size="md"
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowInviteModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => setShowInviteModal(false)}>Send Invitation</Button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-primary dark:text-white mb-1.5">Email Address</label>
              <input type="email" placeholder="user@company.com" className="w-full px-4 py-2.5 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary dark:text-white mb-1.5">Role</label>
              <select className="w-full px-4 py-2.5 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option>Select role...</option>
                <option>User</option>
                <option>Manager</option>
                <option>Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary dark:text-white mb-1.5">Team</label>
              <select className="w-full px-4 py-2.5 bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option>Select team...</option>
                <option>Engineering</option>
                <option>Marketing</option>
                <option>Sales</option>
                <option>Support</option>
              </select>
            </div>
          </div>
        </Modal>
      </div>
    </AdminLayout>
  );
}