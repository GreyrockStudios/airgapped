import { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../../stores/chatStore';

interface QuickSwitchProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (sessionId: string) => void;
}

export default function ChatQuickSwitch({ isOpen, onClose, onSelect }: QuickSwitchProps) {
  const { sessions } = useChatStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const filtered = sessions
    .filter((s) => !query || s.title?.toLowerCase().includes(query.toLowerCase()) || s.model?.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-dark-border">
          <i className="fas fa-search text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats..."
            className="flex-1 bg-transparent text-text-primary dark:text-white placeholder-gray-400 focus:outline-none text-sm"
          />
          <kbd className="text-xs text-gray-400 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded">Esc</kbd>
        </div>

        <div className="max-h-72 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500 text-sm">
              {query ? 'No matching chats' : 'No chats yet'}
            </div>
          ) : (
            filtered.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  onSelect(s.id);
                  onClose();
                }}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs">
                  <i className="fas fa-comment" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-text-primary dark:text-white truncate">
                    {s.title || 'Untitled'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {s.model} · {s.messageCount} messages · {new Date(s.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                {s.pinned && <i className="fas fa-thumbtack text-primary text-xs" />}
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-gray-200 dark:border-dark-border text-xs text-gray-400 dark:text-gray-500 text-center">
          <kbd className="bg-gray-100 dark:bg-dark-elevated px-1 rounded">↑↓</kbd> navigate · <kbd className="bg-gray-100 dark:bg-dark-elevated px-1 rounded">Enter</kbd> select · <kbd className="bg-gray-100 dark:bg-dark-elevated px-1 rounded">Esc</kbd> close
        </div>
      </div>
    </div>
  );
}