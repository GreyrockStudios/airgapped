export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId?: string;
  parent?: Category;
  icon?: string;
  color?: string;
  sortOrder: number;
  visibility: 'public' | 'internal' | 'restricted';
  isActive: boolean;
  documentCount: number;
  entryCount: number;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  children?: Category[];
}

export interface Document {
  id: string;
  title: string;
  originalFilename: string;
  file: string;
  fileSize: number;
  fileSizeDisplay: string;
  mimeType: string;
  format: 'pdf' | 'docx' | 'pptx' | 'txt' | 'md' | 'html' | 'csv' | 'json';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  extractedText?: string;
  metadata: Record<string, unknown>;
  errorMessage?: string;
  categoryId?: string;
  category?: Category;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary?: string;
  entryType: 'article' | 'faq' | 'howto' | 'reference' | 'policy' | 'glossary';
  status: 'draft' | 'review' | 'published' | 'archived';
  categoryId?: string;
  category?: Category;
  sourceDocumentId?: string;
  sourceDocument?: Document;
  tags: string[];
  metadata: Record<string, unknown>;
  version: number;
  isFeatured: boolean;
  viewsCount: number;
  authorId?: string;
  author?: { id: string; username: string; email: string };
  reviewedBy?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RBACPolicy {
  id: string;
  name: string;
  description: string;
  effect: 'allow' | 'deny';
  action: 'view' | 'edit' | 'delete' | 'publish' | 'manage';
  roleId?: string;
  role?: { id: string; name: string };
  userId?: string;
  user?: { id: string; username: string };
  teamId?: string;
  team?: { id: string; name: string };
  categoryId?: string;
  category?: Category;
  entryId?: string;
  entry?: KnowledgeEntry;
  conditions: Record<string, unknown>;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeStats {
  totalEntries: number;
  publishedEntries: number;
  draftEntries: number;
  reviewEntries: number;
  categories: number;
  documents: number;
  byType: Record<string, number>;
}

export type EntryType = KnowledgeEntry['entryType'];
export type EntryStatus = KnowledgeEntry['status'];
export type DocFormat = Document['format'];
export type DocStatus = Document['status'];
export type Visibility = Category['visibility'];