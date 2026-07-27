import { useState, useEffect, useCallback } from 'react';
import { useChatStore } from '../stores/chatStore';
import { useChat } from '../hooks/useChat';
import ChatSessionList from '../components/chat/ChatSessionList';
import ChatMessageList from '../components/chat/ChatMessageList';
import ChatInput from '../components/chat/ChatInput';
import ChatFilters from '../components/chat/ChatFilters';
import ChatExport from '../components/chat/ChatExport';
import ChatSummary from '../components/chat/ChatSummary';
import MessageSearch from '../components/chat/MessageSearch';
import ChatQuickSwitch from '../components/chat/ChatQuickSwitch';
import ChatBookmarks from '../components/chat/ChatBookmarks';
import RenameModal from '../components/chat/RenameModal';
import Button from '../components/common/Button';

export default function Chat() {
  const { sessions, currentSession, messages, setSessions, setCurrentSession, setMessages, setLoading } = useChatStore();
  const { connectWebSocket, disconnectWebSocket, wsConnected } = useChat();
  const [showSidebar, setShowSidebar] = useState(true);
  const [showExport, setShowExport] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showQuickSwitch, setShowQuickSwitch] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showRename, setShowRename] = useState(false);

  // Auto-hide sidebar on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setShowSidebar(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        setLoading(true);
        const { chatApi } = await import('../api/chat');
        const data = await chatApi.getSessions();
        const sessionsArray = Array.isArray(data) ? data : (Array.isArray(data?.sessions) ? data.sessions : []);
        setSessions(sessionsArray);
        if (data.length > 0 && !currentSession) {
          setCurrentSession(data[0]);
          const msgs = await chatApi.getMessages(data[0].id);
          setMessages(msgs);
        }
      } catch {
        // Sessions will be empty — user can create new ones
      } finally {
        setLoading(false);
      }
    };
    loadSessions();
  }, []);

  useEffect(() => {
    if (currentSession) {
      connectWebSocket(currentSession.id);
      return () => disconnectWebSocket();
    }
  }, [currentSession?.id]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        setShowSearch(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowQuickSwitch(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'e') {
        e.preventDefault();
        setShowExport(true);
      }
      if (e.key === 'Escape') {
        setShowSearch(false);
        setShowQuickSwitch(false);
        setShowExport(false);
        setShowSummary(false);
        setShowBookmarks(false);
        setShowFilters(false);
        setShowRename(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNewSession = useCallback(async () => {
    try {
      const { chatApi } = await import('../api/chat');
      const session = await chatApi.createSession({ model: 'llama3' });
      setSessions([session, ...sessions]);
      setCurrentSession(session);
      setMessages([]);
    } catch {
      // Handle error
    }
  }, [sessions]);

  const handleSessionSelect = useCallback(async (sessionId: string) => {
    try {
      const { chatApi } = await import('../api/chat');
      const session = await chatApi.getSession(sessionId);
      setCurrentSession(session);
      const msgs = await chatApi.getMessages(sessionId);
      setMessages(msgs);
    } catch {
      // Handle error
    }
  }, []);

  const handleSlashCommand = useCallback((command: string) => {
    switch (command) {
      case '/export':
        setShowExport(true);
        break;
      case '/summary':
        setShowSummary(true);
        break;
      case '/bookmark':
        setShowBookmarks(true);
        break;
      case '/search':
        setShowSearch(true);
        break;
      case '/new':
        handleNewSession();
        break;
      case '/rename':
        setShowRename(true);
        break;
      default:
        break;
    }
  }, [handleNewSession]);

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-3 md:-m-6 lg:-m-8">
      {/* Mobile sidebar overlay */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* Session list sidebar */}
      <div
        className={`
          ${showSidebar ? 'w-80' : 'w-0'}
          flex-shrink-0 transition-all duration-300 overflow-hidden
          fixed inset-y-0 left-0 top-16 z-40 md:relative md:inset-auto md:top-auto
          ${showSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <ChatSessionList />
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-dark-surface">
        {/* Chat header */}
        <div className="flex items-center justify-between px-3 md:px-4 py-2 md:py-3 border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface">
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors flex-shrink-0"
            >
              <i className={`fas ${showSidebar ? 'fa-indent' : 'fa-outdent'} text-gray-500 dark:text-gray-400`} />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-text-primary dark:text-white truncate">
                {currentSession?.title || 'New Conversation'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 hidden md:block">
                {currentSession?.model || 'Select a model'} · {messages.length} messages · <span className={wsConnected ? 'text-green-500' : 'text-amber-500'}>●</span>
              </p>
            </div>
          </div>

          {/* Desktop toolbar */}
          <div className="hidden md:flex items-center gap-2">
            <ChatFilters />
            <button
              onClick={() => setShowBookmarks(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors text-gray-500 dark:text-gray-400"
              title="Bookmarks"
            >
              <i className="fas fa-bookmark text-sm" />
            </button>
            <button
              onClick={() => setShowSummary(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors text-gray-500 dark:text-gray-400"
              title="AI Summary"
            >
              <i className="fas fa-brain text-sm" />
            </button>
            <button
              onClick={() => setShowExport(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors text-gray-500 dark:text-gray-400"
              title="Export (⌘E)"
            >
              <i className="fas fa-download text-sm" />
            </button>
            <Button variant="secondary" size="sm" icon={<i className="fas fa-plus" />} onClick={handleNewSession}>
              New Chat
            </Button>
          </div>

          {/* Mobile toolbar — compact */}
          <div className="flex md:hidden items-center gap-1">
            <button
              onClick={() => setShowSearch(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated text-gray-500 dark:text-gray-400"
            >
              <i className="fas fa-search text-sm" />
            </button>
            <button
              onClick={() => setShowExport(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated text-gray-500 dark:text-gray-400"
            >
              <i className="fas fa-ellipsis-v text-sm" />
            </button>
          </div>
        </div>

        {/* Mobile action bar (expandable) */}
        <div className="md:hidden flex items-center gap-1 px-3 py-1.5 border-b border-gray-100 dark:border-dark-border overflow-x-auto">
          <button
            onClick={() => setShowBookmarks(true)}
            className="px-2.5 py-1 text-xs rounded-full bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400 whitespace-nowrap"
          >
            <i className="fas fa-bookmark mr-1" />Bookmarks
          </button>
          <button
            onClick={() => setShowSummary(true)}
            className="px-2.5 py-1 text-xs rounded-full bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400 whitespace-nowrap"
          >
            <i className="fas fa-brain mr-1" />Summary
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-2.5 py-1 text-xs rounded-full bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400 whitespace-nowrap"
          >
            <i className="fas fa-filter mr-1" />Filters
          </button>
          <Button variant="secondary" size="sm" icon={<i className="fas fa-plus" />} onClick={handleNewSession}>
            New
          </Button>
        </div>

        {/* Collapsible filters (mobile) */}
        {showFilters && (
          <div className="md:hidden px-3 py-2 border-b border-gray-100 dark:border-dark-border">
            <ChatFilters />
          </div>
        )}

        {/* Messages */}
        <ChatMessageList />

        {/* Input */}
        <ChatInput onSlashCommand={handleSlashCommand} />
      </div>

      {/* Modals */}
      <ChatExport isOpen={showExport} onClose={() => setShowExport(false)} />
      <ChatSummary isOpen={showSummary} onClose={() => setShowSummary(false)} />
      <MessageSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
      <ChatQuickSwitch isOpen={showQuickSwitch} onClose={() => setShowQuickSwitch(false)} onSelect={handleSessionSelect} />
      <ChatBookmarks isOpen={showBookmarks} onClose={() => setShowBookmarks(false)} />
      <RenameModal isOpen={showRename} onClose={() => setShowRename(false)} />
    </div>
  );
}