import { useRef, useEffect, useState } from 'react';
import { useChatStore } from '../../stores/chatStore';

export default function ChatMessageList() {
  const { messages, isSending } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [hoveredRef, setHoveredRef] = useState<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Detect @CH-XXX patterns and render with hover tooltip
  const renderContent = (content: string) => {
    const refPattern = /@CH-([A-Za-z0-9-]+)/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = refPattern.exec(content)) !== null) {
      // Text before the match
      if (match.index > lastIndex) {
        parts.push(content.slice(lastIndex, match.index));
      }

      // The reference link
      const refId = match[1];
      parts.push(
        <span
          key={match.index}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-primary/10 text-primary rounded text-xs font-mono cursor-pointer hover:bg-primary/20 transition-colors relative"
          onMouseEnter={() => setHoveredRef(refId)}
          onMouseLeave={() => setHoveredRef(null)}
        >
          <i className="fas fa-link text-[10px]" />
          {match[0]}
          {hoveredRef === refId && (
            <span className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg whitespace-nowrap z-50">
              <i className="fas fa-comment mr-1" />Session {refId.slice(0, 8)}...
            </span>
          )}
        </span>,
      );
      lastIndex = match.index + match[0].length;
    }

    // Remaining text after last match
    if (lastIndex < content.length) {
      parts.push(content.slice(lastIndex));
    }

    return parts.length > 0 ? parts : content;
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
          <i className="fas fa-robot text-5xl mb-4" />
          <h3 className="text-lg font-medium">Start a conversation</h3>
          <p className="text-sm mt-1">Type a message below to begin chatting</p>
        </div>
      ) : (
        messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-3 group ${
                msg.role === 'user'
                  ? 'bg-primary text-white rounded-br-md'
                  : 'bg-gray-100 dark:bg-dark-elevated text-text-primary dark:text-white rounded-bl-md'
              }`}
            >
              <div className="text-sm whitespace-pre-wrap leading-relaxed">{renderContent(msg.content)}</div>
              <div className="flex items-center justify-between mt-1.5">
                <div
                  className={`text-[10px] ${
                    msg.role === 'user' ? 'text-white/70' : 'text-gray-400 dark:text-gray-500'
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString()}
                  {msg.tokens && (
                    <span className="ml-2">
                      {msg.tokens.total} tokens
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))
      )}

      {isSending && (
        <div className="flex justify-start">
          <div className="bg-gray-100 dark:bg-dark-elevated rounded-2xl rounded-bl-md px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <i className="fas fa-spinner fa-spin" />
              <span>Thinking...</span>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}