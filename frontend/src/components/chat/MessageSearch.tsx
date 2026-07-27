import { useState, useEffect, useRef, useCallback } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { useChat } from '../../hooks/useChat';

interface SearchResult {
  id: string;
  content: string;
  role: string;
  timestamp: string;
  snippet: string;
}

interface MessageSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MessageSearch({ isOpen, onClose }: MessageSearchProps) {
  const { messages, currentSession } = useChatStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMode, setSearchMode] = useState<'client' | 'server'>('client');
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    } else {
      setQuery('');
      setResults([]);
      setCurrentIndex(0);
    }
  }, [isOpen]);

  // Client-side search (for loaded messages)
  const clientSearch = useCallback((q: string) => {
    const lower = q.toLowerCase();
    return messages
      .filter(m => m.content.toLowerCase().includes(lower))
      .map((m, i) => ({
        id: m.id,
        content: m.content,
        role: m.role,
        timestamp: m.timestamp,
        snippet: m.content.slice(0, 120) + (m.content.length > 120 ? '...' : ''),
      }));
  }, [messages]);

  // Server-side search (for full history)
  const serverSearch = useCallback(async (q: string) => {
    if (!currentSession) return [];
    
    // Cancel previous request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    
    try {
      const { chatApi } = await import('../../api/chat');
      const response = await chatApi.searchMessages(currentSession.id, q, { limit: 50 });
      return (response.results || []).map((r: any) => ({
        id: r.id,
        content: r.content,
        role: r.message_type,
        timestamp: r.created_at,
        snippet: r.snippet,
      }));
    } catch (err) {
      // Fallback to client search on error
      console.warn('[Search] Server search failed, falling back to client:', err);
      return clientSearch(q);
    }
  }, [currentSession, clientSearch]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const debounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        if (searchMode === 'server' && currentSession) {
          const serverResults = await serverSearch(query);
          setResults(serverResults);
        } else {
          setResults(clientSearch(query));
        }
      } finally {
        setIsSearching(false);
      }
      setCurrentIndex(0);
    }, 300);

    return () => clearTimeout(debounce);
  }, [query, searchMode, currentSession, clientSearch, serverSearch]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results.length > 0) {
          setCurrentIndex(prev => (prev + 1) % results.length);
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCurrentIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCurrentIndex(prev => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, results.length, onClose]);

  const highlightMatch = (content: string, snippet?: string) => {
    const text = snippet || content;
    if (!query.trim()) return text;
    const lower = text.toLowerCase();
    const idx = lower.indexOf(query.toLowerCase());
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.length);
    const after = text.slice(idx + query.length);
    return (
      <>
        {before}
        <mark className="bg-yellow-200 dark:bg-yellow-700 rounded px-0.5">{match}</mark>
        {after.length > 100 ? after.slice(0, 100) + '...' : after}
      </>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-start justify-center pt-[10vh]" onClick={onClose}>
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-dark-border">
          <i className="fas fa-search text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search messages..."
            className="flex-1 bg-transparent text-text-primary dark:text-white placeholder-gray-400 focus:outline-none text-sm"
            autoFocus
          />
          {isSearching && <i className="fas fa-spinner fa-spin text-gray-400 text-xs" />}
          {results.length > 0 && (
            <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
              {currentIndex + 1}/{results.length}
            </span>
          )}
          {/* Server/client toggle */}
          <button
            onClick={() => setSearchMode(prev => prev === 'client' ? 'server' : 'client')}
            className="text-[10px] px-2 py-1 rounded bg-gray-100 dark:bg-dark-elevated text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-border transition-colors"
            title={searchMode === 'server' ? 'Searching full history' : 'Searching loaded messages'}
          >
            {searchMode === 'server' ? '🌐 Full' : '💬 Loaded'}
          </button>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1">
            <i className="fas fa-times" />
          </button>
        </div>

        {query.trim() && (
          <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-dark-border">
            {results.length === 0 && !isSearching ? (
              <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500 text-sm">
                No messages found
              </div>
            ) : (
              results.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors ${
                    i === currentIndex ? 'bg-primary/5 dark:bg-primary/10' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                      r.role === 'user' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    }`}>
                      {r.role === 'user' ? 'You' : 'AI'}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {new Date(r.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-sm text-text-primary dark:text-white line-clamp-2">
                    {highlightMatch(r.content, r.snippet)}
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}