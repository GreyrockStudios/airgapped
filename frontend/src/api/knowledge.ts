import client from './client';
import type {
  Category,
  Document,
  KnowledgeEntry,
  RBACPolicy,
  KnowledgeStats,
} from '../types/knowledge';

export const knowledgeApi = {
  // Categories
  getCategories: (params?: { parent?: string; visibility?: string }) =>
    client.get<Category[]>('/knowledge/categories/', { params }).then((r) => r.data),

  getCategory: (id: string) =>
    client.get<Category>(`/knowledge/categories/${id}/`).then((r) => r.data),

  createCategory: (data: Partial<Category>) =>
    client.post<Category>('/knowledge/categories/', data).then((r) => r.data),

  updateCategory: (id: string, data: Partial<Category>) =>
    client.patch<Category>(`/knowledge/categories/${id}/`, data).then((r) => r.data),

  deleteCategory: (id: string) =>
    client.delete(`/knowledge/categories/${id}/`).then((r) => r.data),

  // Documents
  getDocuments: (params?: { categoryId?: string; status?: string; search?: string }) =>
    client.get<Document[]>('/knowledge/documents/', { params }).then((r) => r.data),

  getDocument: (id: string) =>
    client.get<Document>(`/knowledge/documents/${id}/`).then((r) => r.data),

  uploadDocument: (file: File, data: { title: string; categoryId?: string; format?: string }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', data.title);
    if (data.categoryId) formData.append('category', data.categoryId);
    if (data.format) formData.append('format', data.format);
    return client.post<Document>('/knowledge/documents/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },

  retryDocument: (id: string) =>
    client.post<Document>(`/knowledge/documents/${id}/retry/`).then((r) => r.data),

  deleteDocument: (id: string) =>
    client.delete(`/knowledge/documents/${id}/`).then((r) => r.data),

  // Knowledge Entries
  getEntries: (params?: {
    status?: string;
    entryType?: string;
    category?: string;
    search?: string;
    page?: number;
  }) =>
    client.get<KnowledgeEntry[]>('/knowledge/entries/', { params }).then((r) => r.data),

  getEntry: (id: string) =>
    client.get<KnowledgeEntry>(`/knowledge/entries/${id}/`).then((r) => r.data),

  createEntry: (data: Partial<KnowledgeEntry>) =>
    client.post<KnowledgeEntry>('/knowledge/entries/', data).then((r) => r.data),

  updateEntry: (id: string, data: Partial<KnowledgeEntry>) =>
    client.patch<KnowledgeEntry>(`/knowledge/entries/${id}/`, data).then((r) => r.data),

  deleteEntry: (id: string) =>
    client.delete(`/knowledge/entries/${id}/`).then((r) => r.data),

  publishEntry: (id: string) =>
    client.post<KnowledgeEntry>(`/knowledge/entries/${id}/publish/`).then((r) => r.data),

  archiveEntry: (id: string) =>
    client.post<KnowledgeEntry>(`/knowledge/entries/${id}/archive/`).then((r) => r.data),

  incrementEntryView: (id: string) =>
    client.post(`/knowledge/entries/${id}/increment_view/`).then((r) => r.data),

  getFeaturedEntries: () =>
    client.get<KnowledgeEntry[]>('/knowledge/entries/featured/').then((r) => r.data),

  searchEntries: (query: string, limit?: number) =>
    client.get<KnowledgeEntry[]>('/knowledge/entries/search/', { params: { q: query, limit } }).then((r) => r.data),

  // RBAC Policies
  getPolicies: (params?: { effect?: string; action?: string; categoryId?: string; entryId?: string }) =>
    client.get<RBACPolicy[]>('/knowledge/rbac-policies/', { params }).then((r) => r.data),

  createPolicy: (data: Partial<RBACPolicy>) =>
    client.post<RBACPolicy>('/knowledge/rbac-policies/', data).then((r) => r.data),

  updatePolicy: (id: string, data: Partial<RBACPolicy>) =>
    client.patch<RBACPolicy>(`/knowledge/rbac-policies/${id}/`, data).then((r) => r.data),

  deletePolicy: (id: string) =>
    client.delete(`/knowledge/rbac-policies/${id}/`).then((r) => r.data),

  // Stats
  getStats: () =>
    client.get<KnowledgeStats>('/knowledge/stats/').then((r) => r.data),
};