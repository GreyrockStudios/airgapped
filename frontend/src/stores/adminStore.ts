import { create } from 'zustand';
import type { SystemHealth, AuditLog, ComplianceResult } from '../types/admin';
import type { User } from '../types/auth';

interface AdminState {
  systemHealth: SystemHealth | null;
  users: User[];
  auditLogs: AuditLog[];
  complianceResults: ComplianceResult[];
  isLoading: boolean;
  error: string | null;
  setSystemHealth: (health: SystemHealth) => void;
  setUsers: (users: User[]) => void;
  setAuditLogs: (logs: AuditLog[]) => void;
  setComplianceResults: (results: ComplianceResult[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  systemHealth: null,
  users: [],
  auditLogs: [],
  complianceResults: [],
  isLoading: false,
  error: null,
  setSystemHealth: (systemHealth) => set({ systemHealth }),
  setUsers: (users) => set({ users }),
  setAuditLogs: (auditLogs) => set({ auditLogs }),
  setComplianceResults: (complianceResults) => set({ complianceResults }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      systemHealth: null,
      users: [],
      auditLogs: [],
      complianceResults: [],
      isLoading: false,
      error: null,
    }),
}));
