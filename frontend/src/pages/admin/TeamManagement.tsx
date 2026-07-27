import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard, AdminStatusPill, AdminFilterBar } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';
import SearchInput from '../../components/common/SearchInput';

interface Team {
  id: string;
  name: string;
  description: string;
  members: number;
  lead: string;
  status: 'active' | 'archived';
  created: string;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  status: 'active' | 'inactive' | 'invited';
  lastActive: string;
}

const MOCK_TEAMS: Team[] = [
  { id: 'team-001', name: 'Compliance Team', description: 'Manages regulatory compliance and policy enforcement', members: 8, lead: 'Sarah Chen', status: 'active', created: '2025-11-15' },
  { id: 'team-002', name: 'IT Security', description: 'Handles information security, incident response, and risk assessment', members: 6, lead: 'James Wilson', status: 'active', created: '2025-12-01' },
  { id: 'team-003', name: 'Risk Management', description: 'Oversees enterprise risk assessment and mitigation strategies', members: 5, lead: 'Maria Garcia', status: 'active', created: '2026-01-10' },
  { id: 'team-004', name: 'Data Governance', description: 'Manages data classification, privacy, and sovereignty compliance', members: 4, lead: 'David Kim', status: 'active', created: '2026-02-01' },
  { id: 'team-005', name: 'Operations', description: 'Day-to-day platform operations and monitoring', members: 10, lead: 'Alex Turner', status: 'active', created: '2026-03-15' },
  { id: 'team-006', name: 'Legacy Team', description: 'Archived team from initial deployment phase', members: 0, lead: '—', status: 'archived', created: '2025-06-01' },
];

const MOCK_MEMBERS: TeamMember[] = [
  { id: 'usr-001', name: 'Sarah Chen', email: 'sarah@acme.com', role: 'Compliance Officer', team: 'Compliance Team', status: 'active', lastActive: '2 min ago' },
  { id: 'usr-002', name: 'James Wilson', email: 'james@acme.com', role: 'CISO', team: 'IT Security', status: 'active', lastActive: '15 min ago' },
  { id: 'usr-003', name: 'Maria Garcia', email: 'maria@acme.com', role: 'Risk Manager', team: 'Risk Management', status: 'active', lastActive: '1 hour ago' },
  { id: 'usr-004', name: 'David Kim', email: 'david@acme.com', role: 'DPO', team: 'Data Governance', status: 'active', lastActive: '30 min ago' },
  { id: 'usr-005', name: 'Alex Turner', email: 'alex@acme.com', role: 'Operations Lead', team: 'Operations', status: 'active', lastActive: '5 min ago' },
  { id: 'usr-006', name: 'Emily Brown', email: 'emily@acme.com', role: 'Auditor', team: 'Compliance Team', status: 'active', lastActive: '2 hours ago' },
  { id: 'usr-007', name: 'Tom Harris', email: 'tom@acme.com', role: 'Analyst', team: 'IT Security', status: 'invited', lastActive: '—' },
  { id: 'usr-008', name: 'Lisa Wang', email: 'lisa@acme.com', role: 'Compliance Analyst', team: 'Compliance Team', status: 'active', lastActive: '1 day ago' },
  { id: 'usr-009', name: 'Mike Johnson', email: 'mike@acme.com', role: 'Developer', team: 'Operations', status: 'inactive', lastActive: '30 days ago' },
];

export default function TeamManagement() {
  const [activeTab, setActiveTab] = useState<'teams' | 'members'>('teams');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTeams = MOCK_TEAMS.filter((t) => {
    if (searchQuery && !t.name.toLowerCase().includes(searchQuery.toLowerCase()) && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const filteredMembers = MOCK_MEMBERS.filter((m) => {
    if (searchQuery && !m.name.toLowerCase().includes(searchQuery.toLowerCase()) && !m.email.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-users-cog"
        title="Team Management"
        description="Manage teams, members, and role assignments."
        actions={
          <Button variant="primary" icon={<i className="fas fa-plus" />}>
            {activeTab === 'teams' ? 'New Team' : 'Invite Member'}
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminStatCard icon="fa-users-cog" label="Active Teams" value={MOCK_TEAMS.filter((t) => t.status === 'active').length} color="blue" />
        <AdminStatCard icon="fa-user-check" label="Active Members" value={MOCK_MEMBERS.filter((m) => m.status === 'active').length} color="green" />
        <AdminStatCard icon="fa-user-plus" label="Pending Invites" value={MOCK_MEMBERS.filter((m) => m.status === 'invited').length} color="purple" />
        <AdminStatCard icon="fa-user-clock" label="Inactive" value={MOCK_MEMBERS.filter((m) => m.status === 'inactive').length} color="orange" />
      </div>

      {/* Tabs + Search */}
      <AdminFilterBar>
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab('teams')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'teams'
                ? 'bg-primary text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-bg'
            }`}
          >
            Teams
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'members'
                ? 'bg-primary text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-bg'
            }`}
          >
            Members
          </button>
        </div>
        <div className="flex-1">
          <SearchInput
            placeholder={activeTab === 'teams' ? 'Search teams...' : 'Search members...'}
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>
      </AdminFilterBar>

      {/* Teams Grid */}
      {activeTab === 'teams' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeams.map((team) => (
            <AdminCard key={team.id} className="hover:shadow-card-hover transition-all hover:-translate-y-0.5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-text-primary dark:text-white">{team.name}</h3>
                  <div className="mt-1">
                    <AdminStatusPill status={team.status} />
                  </div>
                </div>
                <button className="p-1.5 text-gray-400 hover:text-primary hover:bg-gray-50 dark:hover:bg-dark-bg rounded transition-colors">
                  <i className="fas fa-ellipsis-v" />
                </button>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{team.description}</p>
              <div className="flex items-center justify-between text-sm pt-3 border-t border-gray-100 dark:border-dark-border">
                <span className="text-gray-500 dark:text-gray-400">
                  <i className="fas fa-users mr-1" />{team.members} members
                </span>
                <span className="text-gray-500 dark:text-gray-400">Lead: {team.lead}</span>
              </div>
            </AdminCard>
          ))}
        </div>
      ) : (
        /* Members Table */
        <AdminCard noPadding>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-bg">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Member</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Team</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-dark-bg/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-medium">
                          {member.name[0]}
                        </div>
                        <div>
                          <div className="font-medium text-text-primary dark:text-white text-sm">{member.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{member.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{member.role}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{member.team}</td>
                    <td className="px-4 py-3">
                      <AdminStatusPill status={member.status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{member.lastActive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
}