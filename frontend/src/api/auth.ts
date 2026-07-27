import client from './client';
import type { LoginRequest, User, RefreshResponse } from '../types/auth';

// Backend response shapes (different from our clean types)
interface BackendLoginResponse {
  message: string;
  user: User;
  tokens: {
    access: string;
    refresh: string;
  };
  session_id: number;
}

interface BackendRefreshResponse {
  access: string;
  refresh?: string;
}

interface BackendProfileResponse {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  initials: string;
  avatar: string | null;
  bio: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  last_activity: string | null;
  last_login: string | null;
  created_at: string;
  updated_at: string;
  profile: any;
}

function mapUser(profile: BackendProfileResponse): User {
  return {
    id: String(profile.id),
    email: profile.email,
    name: profile.full_name || profile.username || profile.email,
    avatar: profile.avatar || undefined,
    roles: profile.is_superuser
      ? [{ id: '1', name: 'superuser', displayName: 'Superuser', permissions: [], description: '' }]
      : profile.is_staff
      ? [{ id: '2', name: 'admin', displayName: 'Admin', permissions: [], description: '' }]
      : [{ id: '3', name: profile.role, displayName: profile.role, permissions: [], description: '' }],
    team: undefined,
    status: profile.is_active ? 'active' : 'inactive',
    lastLogin: profile.last_login || undefined,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
  };
}

export const authApi = {
  login: async (data: LoginRequest) => {
    const resp = await client.post<BackendLoginResponse>('/auth/login/', data);
    const r = resp.data;
    // Normalize: backend uses tokens.access, frontend expects accessToken
    return {
      accessToken: r.tokens.access,
      refreshToken: r.tokens.refresh,
      user: mapUser(r.user as any),
      expiresIn: 3600,
    };
  },

  register: (data: any) =>
    client.post<User>('/auth/register/', data).then((r) => r.data),

  refresh: async (refreshToken: string) => {
    const resp = await client.post<BackendRefreshResponse>('/auth/token/refresh/', { refresh: refreshToken });
    return {
      accessToken: resp.data.access,
      expiresIn: 3600,
    } as RefreshResponse;
  },

  logout: () =>
    client.post('/auth/logout/').then((r) => r.data),

  me: async () => {
    const resp = await client.get<BackendProfileResponse>('/auth/profile/');
    return mapUser(resp.data);
  },

  updateProfile: async (data: Partial<User>) => {
    const resp = await client.patch<BackendProfileResponse>('/auth/profile/', data);
    return mapUser(resp.data);
  },
};
