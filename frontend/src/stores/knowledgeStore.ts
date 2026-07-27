import { create } from 'zustand';
import type { Category, Document } from '../types/knowledge';

interface KnowledgeState {
  categories: Category[];
  documents: Document[];
  currentDocument: Document | null;
  isLoading: boolean;
  error: string | null;
  setCategories: (categories: Category[]) => void;
  setDocuments: (documents: Document[]) => void;
  setCurrentDocument: (doc: Document | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useKnowledgeStore = create<KnowledgeState>((set) => ({
  categories: [],
  documents: [],
  currentDocument: null,
  isLoading: false,
  error: null,
  setCategories: (categories) => set({ categories }),
  setDocuments: (documents) => set({ documents }),
  setCurrentDocument: (currentDocument) => set({ currentDocument }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      categories: [],
      documents: [],
      currentDocument: null,
      isLoading: false,
      error: null,
    }),
}));
