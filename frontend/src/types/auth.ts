export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
  roles: Role[];
  team?: Team;
  status: 'active' | 'inactive' | 'pending';
  lastLogin?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  permissions: Permission[];
  description?: string;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: 'read' | 'write' | 'delete' | 'manage';
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  members: string[];
}

export interface Policy {
  id: string;
  name: string;
  description: string;
  rules: PolicyRule[];
  effect: 'allow' | 'deny';
  resources: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PolicyRule {
  field: string;
  operator: 'eq' | 'ne' | 'in' | 'not_in' | 'contains';
  value: string | string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
  expiresIn: number;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RefreshResponse {
  accessToken: string;
  expiresIn: number;
}
