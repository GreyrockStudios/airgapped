import client from './client';
import type { SystemHealth, AuditLog, ComplianceResult, BillingInfo } from '../types/admin';
import type { User, Role, Policy } from '../types/auth';

export const adminApi = {
  // System
  getSystemHealth: () =>
    client.get<SystemHealth>('/admin/system/health').then((r) => r.data),

  // Users
  getUsers: (params?: { search?: string; role?: string; status?: string }) =>
    client.get<User[]>('/admin/users', { params }).then((r) => r.data),

  getUser: (id: string) =>
    client.get<User>(`/admin/users/${id}`).then((r) => r.data),

  updateUser: (id: string, data: Partial<User>) =>
    client.patch<User>(`/admin/users/${id}`, data).then((r) => r.data),

  deleteUser: (id: string) =>
    client.delete(`/admin/users/${id}`).then((r) => r.data),

  // Roles
  getRoles: () =>
    client.get<Role[]>('/admin/roles').then((r) => r.data),

  createRole: (data: Partial<Role>) =>
    client.post<Role>('/admin/roles', data).then((r) => r.data),

  updateRole: (id: string, data: Partial<Role>) =>
    client.patch<Role>(`/admin/roles/${id}`, data).then((r) => r.data),

  deleteRole: (id: string) =>
    client.delete(`/admin/roles/${id}`).then((r) => r.data),

  // Policies
  getPolicies: () =>
    client.get<Policy[]>('/admin/policies').then((r) => r.data),

  // Audit
  getAuditLogs: (params?: { userId?: string; action?: string; from?: string; to?: string }) =>
    client.get<AuditLog[]>('/admin/audit', { params }).then((r) => r.data),

  // Compliance
  getComplianceResults: () =>
    client.get<ComplianceResult[]>('/admin/compliance').then((r) => r.data),

  // Billing
  getBillingInfo: () =>
    client.get<BillingInfo>('/admin/billing').then((r) => r.data),
};
