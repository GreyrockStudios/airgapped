import { createContext, useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Message } from '../types/chat';
import { useChatStore } from '../stores/chatStore';

interface ChatContextValue {
  sendMessage: (sessionId: string, content: string) => Promise<Message>;
  connectWebSocket: (sessionId: string) => void;
  disconnectWebSocket: () => void;
  wsConnected: boolean;
}

export const ChatContext = createContext<ChatContextValue | null>(null);

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_BASE_DELAY = 1000;
const MAX_RECONNECT_DELAY = 30000;

/** Map backend WS message fields to frontend Message type */
function normalizeWsMessage(raw: any, sessionId: string): Message {
  return {
    id: raw.id || '',
    sessionId: raw.session_id || raw.sessionId || sessionId,
    role: (raw.role || raw.message_type || 'user') as Message['role'],
    content: raw.content || '',
    contentType: (raw.content_type || raw.contentType || 'text') as Message['contentType'],
    timestamp: raw.timestamp || raw.created_at || new Date().toISOString(),
    metadata: raw.metadata,
    tokens: raw.tokens,
  };
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const { addMessage, setSending } = useChatStore();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const intentionalClose = useRef(false);
  const [wsConnected, setWsConnected] = useState(false);
  const streamingMessageRef = useRef<{ id: string; content: string } | null>(null);

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
  }, []);

  const connectWebSocket = useCallback((sessionId: string) => {
    if (wsRef.current) {
      intentionalClose.current = true;
      wsRef.current.close();
      wsRef.current = null;
    }
    clearReconnectTimer();
    intentionalClose.current = false;
    sessionIdRef.current = sessionId;

    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    let wsHost: string;
    if (apiBase.startsWith('http')) {
      wsHost = apiBase.replace(/^https?:\/\//, '');
    } else {
      wsHost = window.location.host;
    }
    const wsBase = wsProtocol + '//' + wsHost + '/ws';
    const token = localStorage.getItem('accessToken') || '';
    const url = wsBase + '/chat/' + sessionId + '?token=' + encodeURIComponent(token);

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      reconnectAttempts.current = 0;
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const sid = sessionIdRef.current || sessionId;

        switch (data.type) {
          case 'message':
            addMessage(normalizeWsMessage(data.payload, sid));
            break;

          case 'chat_message':
            addMessage(normalizeWsMessage(data.message, sid));
            break;

          case 'ai_response_chunk': {
            // Streaming token — append to current message
            const chunk = data.chunk || '';
            const messageId = data.message_id;
            const isComplete = data.is_complete;

            if (streamingMessageRef.current && streamingMessageRef.current.id === messageId) {
              // Append to existing streaming message
              streamingMessageRef.current.content += chunk;
              const store = useChatStore.getState();
              const existingIdx = store.messages.findIndex(m => m.id === messageId);
              if (existingIdx >= 0) {
                const updated = [...store.messages];
                updated[existingIdx] = {
                  ...updated[existingIdx],
                  content: streamingMessageRef.current.content,
                };
                useChatStore.getState().setMessages(updated);
              }
            } else {
              // New streaming message — create placeholder
              streamingMessageRef.current = {
                id: messageId,
                content: chunk,
              };
              const newMsg: Message = {
                id: messageId,
                sessionId: sid,
                content: chunk,
                role: 'assistant',
                contentType: 'text',
                timestamp: new Date().toISOString(),
              };
              addMessage(newMsg);
            }

            if (isComplete) {
              streamingMessageRef.current = null;
            }
            break;
          }

          case 'ai_response_complete': {
            // Streaming finished — replace placeholder with final message
            streamingMessageRef.current = null;
            if (data.message) {
              const store = useChatStore.getState();
              const finalMsg = normalizeWsMessage(data.message, sid);
              const idx = store.messages.findIndex(m => m.id === finalMsg.id);
              if (idx >= 0) {
                const updated = [...store.messages];
                updated[idx] = finalMsg;
                useChatStore.getState().setMessages(updated);
              } else {
                addMessage(finalMsg);
              }
            }
            setSending(false);
            break;
          }

          case 'ai_response_error':
            streamingMessageRef.current = null;
            setSending(false);
            console.error('[WS] AI error:', data.error);
            break;

          case 'typing':
            // Typing indicator
            break;

          case 'title_updated':
            // Session title updated by AI
            if (data.title) {
              const store = useChatStore.getState();
              if (store.currentSession) {
                useChatStore.getState().setCurrentSession({
                  ...store.currentSession,
                  title: data.title,
                });
              }
            }
            break;

          case 'session_info':
            // Session info on join
            break;

          case 'error':
            console.error('[WS] Error from server:', data.message || data.error);
            break;

          default:
            break;
        }
      } catch (err) {
        console.error('[WS] Failed to parse message:', err);
      }
    };

    ws.onclose = (event) => {
      wsRef.current = null;
      setWsConnected(false);

      if (!intentionalClose.current && !event.wasClean && reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
        const delay = Math.min(RECONNECT_BASE_DELAY * Math.pow(2, reconnectAttempts.current), MAX_RECONNECT_DELAY);
        reconnectAttempts.current += 1;
        reconnectTimer.current = setTimeout(() => {
          if (sessionIdRef.current) {
            connectWebSocket(sessionIdRef.current);
          }
        }, delay);
      }
    };

    ws.onerror = () => {
      // onclose will fire after this, which handles reconnect
    };
  }, [addMessage, setSending, clearReconnectTimer]);

  const disconnectWebSocket = useCallback(() => {
    intentionalClose.current = true;
    clearReconnectTimer();
    sessionIdRef.current = null;
    reconnectAttempts.current = 0;
    streamingMessageRef.current = null;
    setWsConnected(false);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, [clearReconnectTimer]);

  const sendMessage = useCallback(
    async (sessionId: string, content: string) => {
      setSending(true);
      try {
        const { chatApi } = await import('../api/chat');
        const message = await chatApi.sendMessage(sessionId, {
          content,
          contentType: 'text',
        });
        addMessage(message);
        return message;
      } catch (err) {
        setSending(false);
        throw err;
      }
      // Note: sending is set to false by the ai_response_complete WS event.
      // If WS isn't connected, the REST response still works but the caller
      // should handle the sending state.
    },
    [addMessage, setSending],
  );

  return (
    <ChatContext.Provider value={{ sendMessage, connectWebSocket, disconnectWebSocket, wsConnected }}>
      {children}
    </ChatContext.Provider>
  );
}