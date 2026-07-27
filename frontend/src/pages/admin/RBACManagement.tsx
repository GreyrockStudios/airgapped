import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminEmptyState } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';
import SearchInput from '../../components/common/SearchInput';

interface RBACRole {
  id: string;
  name: string;
  description: string;
  permissions: number;
  users: number;
  status: 'active' | 'deprecated';
  created: string;
}

interface Permission {
  id: string;
  resource: string;
  action: string;
  description: string;
}

const MOCK_ROLES: RBACRole[] = [
  { id: 'role-001', name: 'Super Admin', description: 'Full system access with all permissions', permissions: 48, users: 2, status: 'active', created: '2025-01-15' },
  { id: 'role-002', name: 'Compliance Officer', description: 'Manage compliance policies and reports', permissions: 24, users: 5, status: 'active', created: '2025-02-01' },
  { id: 'role-003', name: 'Risk Analyst', description: 'View and assess risk management data', permissions: 18, users: 8, status: 'active', created: '2025-02-15' },
  { id: 'role-004', name: 'Department Manager', description: 'Manage team members and department policies', permissions: 12, users: 15, status: 'active', created: '2025-03-01' },
  { id: 'role-005', name: 'Auditor', description: 'Read-only access to audit logs and reports', permissions: 8, users: 4, status: 'active', created: '2025-03-10' },
  { id: 'role-006', name: 'Employee', description: 'Basic self-service access', permissions: 6, users: 120, status: 'active', created: '2025-01-15' },
  { id: 'role-007', name: 'Legacy User', description: 'Deprecated role - migrated to Employee', permissions: 0, users: 0, status: 'deprecated', created: '2024-06-01' },
];

const MOCK_PERMISSIONS: Record<string, Permission[]> = {
  'role-001': [
    { id: 'p1', resource: 'system', action: 'manage', description: 'Full system management' },
    { id: 'p2', resource: 'users', action: 'manage', description: 'Create, edit, delete users' },
    { id: 'p3', resource: 'policies', action: 'manage', description: 'Manage all policies' },
    { id: 'p4', resource: 'compliance', action: 'manage', description: 'Manage compliance' },
    { id: 'p5', resource: 'reports', action: 'manage', description: 'Generate and manage reports' },
    { id: 'p6', resource: 'audit', action: 'manage', description: 'Full audit log access' },
  ],
  'role-002': [
    { id: 'p3', resource: 'policies', action: 'manage', description: 'Manage all policies' },
    { id: 'p4', resource: 'compliance', action: 'manage', description: 'Manage compliance' },
    { id: 'p5', resource: 'reports', action: 'manage', description: 'Generate and manage reports' },
    { id: 'p7', resource: 'risk', action: 'read', description: 'View risk assessments' },
  ],
  'role-003': [
    { id: 'p7', resource: 'risk', action: 'manage', description: 'Manage risk assessments' },
    { id: 'p8', resource: 'data', action: 'read', description: 'Read data sovereignty' },
  ],
  'role-004': [
    { id: 'p9', resource: 'team', action: 'manage', description: 'Manage team members' },
    { id: 'p10', resource: 'policies', action: 'read', description: 'View policies' },
  ],
  'role-005': [
    { id: 'p6', resource: 'audit', action: 'read', description: 'Read audit logs' },
    { id: 'p5', resource: 'reports', action: 'read', description: 'View reports' },
  ],
  'role-006': [
    { id: 'p11', resource: 'profile', action: 'manage', description: 'Manage own profile' },
    { id: 'p12', resource: 'chat', action: 'use', description: 'Use AI chat' },
  ],
};

const ACTION_COLORS: Record<string, string> = {
  manage: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  read: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  use: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

export default function RBACManagement() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRoles = MOCK_ROLES.filter((r) => {
    if (searchQuery && !r.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const selectedRoleData = MOCK_ROLES.find((r) => r.id === selectedRole);
  const selectedPermissions = selectedRole ? (MOCK_PERMISSIONS[selectedRole] || []) : [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="RBAC Management"
        description="Manage roles, permissions, and access control policies."
        icon="fa-shield-alt"
        actions={
          <Button icon={<i className="fas fa-plus" />}>New Role</Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-shield-alt" label="Active Roles" value={MOCK_ROLES.filter((r) => r.status === 'active').length} color="blue" />
        <AdminStatCard icon="fa-key" label="Total Permissions" value={MOCK_ROLES.reduce((sum, r) => sum + r.permissions, 0)} color="green" />
        <AdminStatCard icon="fa-users" label="Role Assignments" value={MOCK_ROLES.reduce((sum, r) => sum + r.users, 0)} color="emerald" />
        <AdminStatCard icon="fa-exclamation-triangle" label="Deprecated" value={MOCK_ROLES.filter((r) => r.status === 'deprecated').length} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Roles List */}
        <AdminCard title="Roles" icon="fa-shield-alt" className="lg:col-span-2" noPadding>
          <div className="px-4 pt-4 pb-2">
            <SearchInput placeholder="Search roles..." value={searchQuery} onChange={setSearchQuery} />
          </div>
          <div className="divide-y divide-gray-100 dark:divide-dark-border">
            {filteredRoles.length === 0 ? (
              <AdminEmptyState icon="fa-shield-alt" title="No roles found" description="Try adjusting your search or create a new role." />
            ) : (
              filteredRoles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-elevated transition-all ${
                    selectedRole === role.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-text-primary dark:text-white">{role.name}</span>
                        <AdminStatusPill status={role.status} />
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{role.description}</div>
                    </div>
                    <div className="text-right text-sm">
                      <div className="text-text-primary dark:text-white">
                        {role.permissions} perms · {role.users} users
                      </div>
                      <div className="text-xs text-gray-400">{role.created}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </AdminCard>

        {/* Permissions Detail */}
        <AdminCard title={selectedRoleData ? `Permissions — ${selectedRoleData.name}` : 'Permissions'} icon="fa-key" noPadding>
          {selectedRoleData ? (
            <>
              <div className="px-4 pt-4 pb-2 border-b border-gray-100 dark:border-dark-border">
                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedRoleData.description}</p>
                <div className="flex gap-3 mt-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    <i className="fas fa-key mr-1" />{selectedRoleData.permissions} permissions
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    <i className="fas fa-users mr-1" />{selectedRoleData.users} users
                  </span>
                </div>
              </div>
              <div className="px-4 py-3 space-y-2">
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                  Showing {selectedPermissions.length} key permissions
                </div>
                {selectedPermissions.map((perm) => (
                  <div key={perm.id} className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-dark-elevated rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg transition-colors">
                    <div>
                      <div className="text-sm font-medium text-text-primary dark:text-white">
                        {perm.resource}.{perm.action}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{perm.description}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${ACTION_COLORS[perm.action] || ACTION_COLORS.use}`}>
                      {perm.action}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 border-t border-gray-100 dark:border-dark-border">
                <Button variant="primary" size="sm" icon={<i className="fas fa-edit" />} className="w-full">
                  Edit Role Permissions
                </Button>
              </div>
            </>
          ) : (
            <AdminEmptyState icon="fa-shield-alt" title="Select a role" description="Choose a role from the list to view its permissions." />
          )}
        </AdminCard>
      </div>
    </div>
  );
}