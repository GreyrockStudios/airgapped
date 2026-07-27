import { create } from 'zustand';
import type { Session, Message, ChatFilters } from '../types/chat';

interface ChatState {
  sessions: Session[];
  currentSession: Session | null;
  messages: Message[];
  filters: ChatFilters;
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  setSessions: (sessions: Session[]) => void;
  setCurrentSession: (session: Session | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setFilters: (filters: Partial<ChatFilters>) => void;
  setLoading: (loading: boolean) => void;
  setSending: (sending: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const defaultFilters: ChatFilters = {
  search: '',
  model: '',
  dateRange: 'all',
  pinned: false,
  archived: false,
};

export const useChatStore = create<ChatState>((set) => ({
  sessions: [],
  currentSession: null,
  messages: [],
  filters: defaultFilters,
  isLoading: false,
  isSending: false,
  error: null,
  setSessions: (sessions) => set({ sessions }),
  setCurrentSession: (currentSession) => set({ currentSession }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  setLoading: (isLoading) => set({ isLoading }),
  setSending: (isSending) => set({ isSending }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      sessions: [],
      currentSession: null,
      messages: [],
      filters: defaultFilters,
      isLoading: false,
      isSending: false,
      error: null,
    }),
}));
