import { useState } from 'react';
import { useChatStore } from '../../stores/chatStore';

interface ChatSummaryProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatSummary({ isOpen, onClose }: ChatSummaryProps) {
  const { messages, currentSession } = useChatStore();
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const generateSummary = async () => {
    if (messages.length === 0) return;
    setIsGenerating(true);
    setError(null);

    try {
      const { default: client } = await import('../../api/client');
      const conversationText = messages
        .map((m) => `${m.role}: ${m.content}`)
        .join('\n');

      const { data } = await client.post('/chat/summarize/', {
        sessionId: currentSession?.id,
        messages: conversationText,
      });

      setSummary(data.summary || data.content || 'No summary generated.');
    } catch {
      // Fallback: generate a local summary from messages
      const userMsgs = messages.filter((m) => m.role === 'user');
      const aiMsgs = messages.filter((m) => m.role === 'assistant');
      const topics = userMsgs.map((m) => m.content.slice(0, 80)).join(', ');
      setSummary(
        `Local summary: ${messages.length} messages exchanged. ` +
        `${userMsgs.length} user messages, ${aiMsgs.length} AI responses. ` +
        `Topics touched: ${topics || 'none'}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const copySummary = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-dark-border">
          <h2 className="text-lg font-semibold text-text-primary dark:text-white">Chat Summary</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <i className="fas fa-times" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}

          {!summary && !isGenerating && (
            <div className="text-center py-8">
              <i className="fas fa-brain text-4xl text-primary/30 mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Generate an AI-powered summary of this conversation ({messages.length} messages)
              </p>
              <button
                onClick={generateSummary}
                className="mt-4 px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium"
              >
                <i className="fas fa-magic mr-2" />Generate Summary
              </button>
            </div>
          )}

          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">Analyzing conversation...</p>
            </div>
          )}

          {summary && !isGenerating && (
            <div className="prose dark:prose-invert prose-sm max-w-none">
              <p className="text-text-primary dark:text-white whitespace-pre-wrap">{summary}</p>
            </div>
          )}
        </div>

        {summary && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-dark-border">
            <button
              onClick={generateSummary}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
            >
              <i className="fas fa-sync-alt mr-1" />Regenerate
            </button>
            <button
              onClick={copySummary}
              className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              <i className="fas fa-copy mr-1" />Copy
            </button>
          </div>
        )}
      </div>
    </div>
  );
}