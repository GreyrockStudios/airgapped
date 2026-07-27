import client from './client';
import type { Session, Message, ChatFilters, CreateSessionRequest, SendMessageRequest } from '../types/chat';

/** Map backend message fields to frontend Message type */
function normalizeMessage(raw: any, sessionId?: string): Message {
  return {
    id: raw.id || '',
    sessionId: raw.session_id || raw.sessionId || sessionId || '',
    role: raw.role || raw.message_type || 'user',
    content: raw.content || '',
    contentType: raw.content_type || raw.contentType || 'text',
    timestamp: raw.timestamp || raw.created_at || new Date().toISOString(),
    metadata: raw.metadata,
    tokens: raw.tokens,
  };
}

export const chatApi = {
  getSessions: (filters?: Partial<ChatFilters>) =>
    client.get('/chat/sessions/', { params: filters }).then((r) => {
      const data = r.data;
      const sessions = Array.isArray(data) ? data : (data.sessions || []);
      return sessions.map((s: any) => ({
        ...s,
        createdAt: s.created_at || s.createdAt,
        updatedAt: s.updated_at || s.updatedAt,
        messageCount: s.message_count || s.messageCount || 0,
        lastMessage: s.last_message?.content || s.lastMessage || '',
        pinned: s.pinned || false,
        archived: s.archived || false,
        tags: s.tags || [],
      }));
    }),

  getSession: (id: string) =>
    client.get<Session>(`/chat/sessions/${id}/`).then((r) => r.data),

  createSession: (data: CreateSessionRequest) =>
    client.post<Session>('/chat/sessions/', data).then((r) => r.data),

  deleteSession: (id: string) =>
    client.delete(`/chat/sessions/${id}/`).then((r) => r.data),

  updateSession: (id: string, data: Partial<Session>) =>
    client.patch<Session>(`/chat/sessions/${id}/`, data).then((r) => r.data),

  getMessages: (sessionId: string, params?: { before?: string; limit?: number }) =>
    client.get(`/chat/sessions/${sessionId}/messages/`, { params }).then((r) => {
      const data = r.data;
      const rawMessages = Array.isArray(data) ? data : (data.messages || data.results || []);
      return rawMessages.map((m: any) => normalizeMessage(m, sessionId));
    }),

  sendMessage: (sessionId: string, data: SendMessageRequest) =>
    client.post(`/chat/sessions/${sessionId}/messages/`, data).then((r) => {
      return normalizeMessage(r.data, sessionId);
    }),

  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return client.post('/files/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },

  searchMessages: (sessionId: string, query: string, options?: { limit?: number; offset?: number }) =>
    client.get(`/chat/sessions/${sessionId}/messages/search/`, {
      params: { q: query, limit: options?.limit, offset: options?.offset },
    }).then((r) => r.data),
};