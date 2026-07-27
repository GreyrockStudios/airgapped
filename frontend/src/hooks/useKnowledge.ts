import { useCallback, useEffect } from 'react';
import { useKnowledgeStore } from '../stores/knowledgeStore';
import { knowledgeApi } from '../api/knowledge';

export function useKnowledge() {
  const { categories, documents, currentDocument, isLoading, error, setCategories, setDocuments, setCurrentDocument, setLoading, setError } = useKnowledgeStore();

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const cats = await knowledgeApi.getCategories();
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories');
    }
  }, [setCategories, setLoading, setError]);

  const fetchDocuments = useCallback(async (categoryId?: string) => {
    try {
      setLoading(true);
      const docs = await knowledgeApi.getDocuments({ categoryId });
      setDocuments(docs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch documents');
    }
  }, [setDocuments, setLoading, setError]);

  const searchEntries = useCallback(async (query: string) => {
    try {
      return await knowledgeApi.searchEntries(query);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      return [];
    }
  }, [setError]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    documents,
    currentDocument,
    isLoading,
    error,
    fetchCategories,
    fetchDocuments,
    searchEntries,
    setCurrentDocument,
  };
}
