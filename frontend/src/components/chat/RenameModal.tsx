import { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { chatApi } from '../../api/chat';

interface RenameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RenameModal({ isOpen, onClose }: RenameModalProps) {
  const { currentSession, setCurrentSession } = useChatStore();
  const [title, setTitle] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && currentSession) {
      setTitle(currentSession.title || '');
      setTimeout(() => inputRef.current?.select(), 50);
    }
  }, [isOpen, currentSession]);

  if (!isOpen || !currentSession) return null;

  const handleRename = async () => {
    if (!title.trim() || title === currentSession.title) {
      onClose();
      return;
    }
    setIsRenaming(true);
    try {
      const updated = await chatApi.updateSession(currentSession.id, { title: title.trim() });
      setCurrentSession(updated);
    } catch {
      // Optimistic update — keep the new title locally even if API fails
      setCurrentSession({ ...currentSession, title: title.trim() });
    } finally {
      setIsRenaming(false);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleRename();
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl w-full max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-200 dark:border-dark-border">
          <h2 className="text-lg font-semibold text-text-primary dark:text-white">Rename Chat</h2>
        </div>
        <div className="p-6">
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Chat name..."
            className="w-full px-4 py-3 bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            autoFocus
          />
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-dark-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-elevated rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleRename}
            disabled={isRenaming || !title.trim()}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isRenaming ? 'Saving...' : 'Rename'}
          </button>
        </div>
      </div>
    </div>
  );
}