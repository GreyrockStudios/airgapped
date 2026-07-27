import { useState } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { chatApi } from '../../api/chat';

export default function ChatSessionList() {
  const { sessions, currentSession, filters, setFilters, setCurrentSession, setSessions } = useChatStore();
  const [searchQuery, setSearchQuery] = useState(filters.search);

  const sessionsArray = Array.isArray(sessions) ? sessions : [];
  const filteredSessions = sessionsArray.filter((s) => {
    if (filters.search && !s.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.archived && !s.archived) return false;
    if (filters.pinned && !s.pinned) return false;
    if (filters.model && s.model !== filters.model) return false;
    if (filters.dateRange !== 'all') {
      const sessionDate = new Date(s.updatedAt);
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (filters.dateRange === 'today' && sessionDate < startOfToday) return false;
      if (filters.dateRange === 'week') {
        const weekAgo = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (sessionDate < weekAgo) return false;
      }
      if (filters.dateRange === 'month') {
        const monthAgo = new Date(startOfToday.getTime() - 30 * 24 * 60 * 60 * 1000);
        if (sessionDate < monthAgo) return false;
      }
    }
    return true;
  });

  const togglePin = async (e: React.MouseEvent, session: typeof sessions[0]) => {
    e.stopPropagation();
    const newPinned = !session.pinned;
    // Optimistic update
    const updated = sessions.map((s) =>
      s.id === session.id ? { ...s, pinned: newPinned } : s,
    );
    setSessions(updated);
    try {
      await chatApi.updateSession(session.id, { pinned: newPinned });
    } catch {
      // Revert on failure
      setSessions(sessions);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-dark-surface border-r border-gray-200 dark:border-dark-border">
      {/* Header */}
      <div className="p-3 md:p-4 border-b border-gray-200 dark:border-dark-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-text-primary dark:text-white">Conversations</h2>
          <button className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center hover:bg-primary-dark transition-colors">
            <i className="fas fa-plus text-sm" />
          </button>
        </div>
        <div className="relative">
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setFilters({ search: e.target.value });
            }}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 px-3 md:px-4 py-2 border-b border-gray-100 dark:border-dark-border overflow-x-auto">
        <button
          onClick={() => setFilters({ pinned: !filters.pinned })}
          className={`px-2.5 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap ${
            filters.pinned
              ? 'bg-primary text-white'
              : 'bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400'
          }`}
        >
          <i className="fas fa-thumbtack mr-1" /> Pinned
        </button>
        <button
          onClick={() => setFilters({ archived: !filters.archived })}
          className={`px-2.5 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap ${
            filters.archived
              ? 'bg-primary text-white'
              : 'bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400'
          }`}
        >
          <i className="fas fa-archive mr-1" /> Archived
        </button>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto">
        {filteredSessions.length === 0 ? (
          <div className="p-6 text-center text-gray-400 dark:text-gray-500">
            <i className="fas fa-comments text-3xl mb-3 block" />
            <p className="text-sm">No conversations yet</p>
            <p className="text-xs mt-1">Start a new chat to begin</p>
          </div>
        ) : (
          filteredSessions.map((session) => (
            <button
              key={session.id}
              onClick={() => setCurrentSession(session)}
              className={`w-full text-left px-3 md:px-4 py-3 border-b border-gray-100 dark:border-dark-border transition-colors group ${
                currentSession?.id === session.id
                  ? 'bg-primary/5 border-l-2 border-l-primary'
                  : 'hover:bg-gray-50 dark:hover:bg-dark-elevated'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-text-primary dark:text-white truncate">
                    {session.title || 'New Conversation'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                    {session.lastMessage || 'No messages yet'}
                  </div>
                </div>
                <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                  <button
                    onClick={(e) => togglePin(e, session)}
                    className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
                      session.pinned ? 'opacity-100 text-primary' : 'text-gray-400 hover:text-primary'
                    }`}
                    title={session.pinned ? 'Unpin' : 'Pin'}
                  >
                    <i className={`fas fa-thumbtack text-[10px] ${session.pinned ? '' : 'opacity-50'}`} />
                  </button>
                  <span className="text-[10px] text-gray-400">
                    {formatTime(session.updatedAt)}
                  </span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}