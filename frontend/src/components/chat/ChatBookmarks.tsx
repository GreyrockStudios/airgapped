import { useState, useEffect, useCallback } from 'react';
import { useChatStore } from '../../stores/chatStore';

interface Bookmark {
  id: string;
  sessionId: string;
  messageId: string;
  content: string;
  role: string;
  timestamp: string;
  bookmarkedAt: string;
}

const STORAGE_KEY = 'airgapped-bookmarks';

function loadBookmarks(): Bookmark[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveBookmarks(bookmarks: Bookmark[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

interface ChatBookmarksProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatBookmarks({ isOpen, onClose }: ChatBookmarksProps) {
  const { messages, currentSession } = useChatStore();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setBookmarks(loadBookmarks());
  }, [isOpen]);

  const toggleBookmark = useCallback(
    (messageId: string) => {
      const existing = bookmarks.find((b) => b.messageId === messageId);
      if (existing) {
        const updated = bookmarks.filter((b) => b.messageId !== messageId);
        setBookmarks(updated);
        saveBookmarks(updated);
      } else {
        const msg = messages.find((m) => m.id === messageId);
        if (!msg || !currentSession) return;
        const bookmark: Bookmark = {
          id: `bm-${Date.now()}`,
          sessionId: currentSession.id,
          messageId: msg.id,
          content: msg.content.slice(0, 200),
          role: msg.role,
          timestamp: msg.timestamp,
          bookmarkedAt: new Date().toISOString(),
        };
        const updated = [...bookmarks, bookmark];
        setBookmarks(updated);
        saveBookmarks(updated);
      }
    },
    [bookmarks, messages, currentSession],
  );

  const filteredBookmarks = bookmarks.filter(
    (b) => !search || b.content.toLowerCase().includes(search.toLowerCase()),
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="bg-white dark:bg-dark-surface rounded-t-xl sm:rounded-xl shadow-2xl w-full max-w-md mx-0 sm:mx-4 max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-dark-border">
          <h2 className="text-lg font-semibold text-text-primary dark:text-white">
            <i className="fas fa-bookmark text-primary mr-2" />
            Bookmarks
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <i className="fas fa-times" />
          </button>
        </div>

        <div className="px-6 py-3">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bookmarks..."
              className="w-full pl-9 pr-4 py-2 bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 text-text-primary dark:text-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-2">
          {filteredBookmarks.length === 0 ? (
            <div className="text-center py-8">
              <i className="far fa-bookmark text-3xl text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {bookmarks.length === 0 ? 'No bookmarks yet' : 'No matching bookmarks'}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Click the bookmark icon on any message to save it
              </p>
            </div>
          ) : (
            filteredBookmarks.map((b) => (
              <div key={b.id} className="p-3 bg-gray-50 dark:bg-dark-elevated rounded-lg group">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                    b.role === 'user' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                  }`}>
                    {b.role === 'user' ? 'You' : 'AI'}
                  </span>
                  <button
                    onClick={() => toggleBookmark(b.messageId)}
                    className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove bookmark"
                  >
                    <i className="fas fa-times text-xs" />
                  </button>
                </div>
                <p className="text-sm text-text-primary dark:text-white line-clamp-3">{b.content}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {new Date(b.timestamp).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export { loadBookmarks, saveBookmarks };
export type { Bookmark };