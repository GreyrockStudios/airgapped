export type ContentType = 'text' | 'markdown' | 'code' | 'image' | 'file' | 'error';

export interface Session {
  id: string;
  title: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessage?: string;
  pinned: boolean;
  archived: boolean;
  tags: string[];
}

export interface Message {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  contentType: ContentType;
  timestamp: string;
  metadata?: Record<string, unknown>;
  tokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

export interface ChatFilters {
  search: string;
  model: string;
  dateRange: 'today' | 'week' | 'month' | 'all';
  pinned: boolean;
  archived: boolean;
}

export interface CreateSessionRequest {
  title?: string;
  model: string;
}

export interface SendMessageRequest {
  content: string;
  contentType: ContentType;
  parentMessageId?: string;
}

export interface WebSocketMessage {
  type: 'message' | 'typing' | 'session_update' | 'error';
  payload: Record<string, unknown>;
}
