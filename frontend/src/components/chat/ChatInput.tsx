import { useState, useRef, useCallback, useEffect } from 'react';
import { useChat } from '../../hooks/useChat';
import { chatApi } from '../../api/chat';
import { useChatStore } from '../../stores/chatStore';

interface SlashCommand {
  command: string;
  label: string;
  description: string;
  icon: string;
}

const SLASH_COMMANDS: SlashCommand[] = [
  { command: '/export', label: 'Export Chat', description: 'Export conversation as PDF, Markdown, JSON, or Text', icon: 'fa-download' },
  { command: '/summary', label: 'AI Summary', description: 'Generate an AI-powered summary of this chat', icon: 'fa-brain' },
  { command: '/bookmark', label: 'Bookmarks', description: 'View your saved bookmarks', icon: 'fa-bookmark' },
  { command: '/search', label: 'Search Messages', description: 'Search through messages in this chat', icon: 'fa-search' },
  { command: '/clear', label: 'Clear Chat', description: 'Clear all messages in the current session', icon: 'fa-trash-alt' },
  { command: '/rename', label: 'Rename Chat', description: 'Rename the current chat session', icon: 'fa-pen' },
  { command: '/new', label: 'New Chat', description: 'Start a new chat session', icon: 'fa-plus' },
];

interface ChatInputProps {
  onSlashCommand?: (command: string) => void;
}

export default function ChatInput({ onSlashCommand }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [slashFilter, setSlashFilter] = useState('');
  const [selectedSlashIndex, setSelectedSlashIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { sendMessage } = useChat();
  const { currentSession, isSending, setMessages } = useChatStore();

  const filteredCommands = SLASH_COMMANDS.filter(
    (c) => !slashFilter || c.command.includes(slashFilter) || c.label.toLowerCase().includes(slashFilter.toLowerCase()),
  );

  useEffect(() => {
    setSelectedSlashIndex(0);
  }, [slashFilter]);


  const handleFileSelect = useCallback(async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be under 10MB');
      return;
    }
    setAttachedFile(file);
  }, []);

  const handleFileUpload = useCallback(async () => {
    if (!attachedFile || !currentSession) return null;
    setIsUploading(true);
    try {
      const result = await chatApi.uploadFile(attachedFile);
      setAttachedFile(null);
      return result;
    } catch (err) {
      console.error('File upload failed:', err);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [attachedFile, currentSession]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const removeAttachment = useCallback(() => {
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleSubmit = useCallback(async () => {
    const trimmed = message.trim();
    if (!trimmed || !currentSession || isSending) return;

    // Check for slash commands
    if (trimmed.startsWith('/')) {
      const command = trimmed.split(' ')[0].toLowerCase();
      if (onSlashCommand) {
        onSlashCommand(command);
      }
      setMessage('');
      setShowSlashMenu(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
      return;
    }

    setMessage('');
    setShowSlashMenu(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    let fileUrl = null;
    if (attachedFile) {
      const uploadResult = await handleFileUpload();
      if (uploadResult?.file) fileUrl = uploadResult.file;
    }
    await sendMessage(currentSession.id, fileUrl ? `${trimmed}\n\n\u{1F4CE} ${attachedFile?.name || "file"}: ${fileUrl}` : trimmed);
    setAttachedFile(null);
  }, [message, currentSession, isSending, sendMessage, onSlashCommand, attachedFile, handleFileUpload]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Slash command menu navigation
      if (showSlashMenu) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedSlashIndex((prev) => Math.min(prev + 1, filteredCommands.length - 1));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedSlashIndex((prev) => Math.max(prev - 1, 0));
          return;
        }
        if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault();
          if (filteredCommands[selectedSlashIndex]) {
            const cmd = filteredCommands[selectedSlashIndex].command;
            if (cmd === '/clear') {
              setMessages([]);
              setMessage('');
              setShowSlashMenu(false);
            } else if (onSlashCommand) {
              onSlashCommand(cmd);
              setMessage('');
              setShowSlashMenu(false);
            } else {
              setMessage(cmd + ' ');
              setShowSlashMenu(false);
            }
          }
          return;
        }
        if (e.key === 'Escape') {
          setShowSlashMenu(false);
          return;
        }
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [showSlashMenu, filteredCommands, selectedSlashIndex, handleSubmit, onSlashCommand, setMessages],
  );

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);

    // Show slash menu when typing /
    if (value.startsWith('/')) {
      setShowSlashMenu(true);
      setSlashFilter(value.slice(1).split(' ')[0]);
    } else {
      setShowSlashMenu(false);
    }

    // Auto-resize
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  const handleSlashSelect = (cmd: SlashCommand) => {
    if (cmd.command === '/clear') {
      setMessages([]);
      setMessage('');
      setShowSlashMenu(false);
    } else if (onSlashCommand) {
      onSlashCommand(cmd.command);
      setMessage('');
      setShowSlashMenu(false);
    } else {
      setMessage(cmd.command + ' ');
      setShowSlashMenu(false);
    }
    textareaRef.current?.focus();
  };

  return (
    <div className="border-t border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface p-4 relative">
      {/* Slash command dropdown */}
      {showSlashMenu && filteredCommands.length > 0 && (
        <div className="absolute bottom-full left-4 right-4 mb-2 bg-white dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-xl shadow-lg overflow-hidden z-20 max-h-64 overflow-y-auto">
          <div className="px-3 py-2 border-b border-gray-100 dark:border-dark-border">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Commands</span>
          </div>
          {filteredCommands.map((cmd, i) => (
            <button
              key={cmd.command}
              onClick={() => handleSlashSelect(cmd)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                i === selectedSlashIndex
                  ? 'bg-primary/10 dark:bg-primary/20 text-primary'
                  : 'hover:bg-gray-50 dark:hover:bg-dark-surface text-text-primary dark:text-white'
              }`}
            >
              <i className={`fas ${cmd.icon} w-5 text-center text-sm ${i === selectedSlashIndex ? 'text-primary' : 'text-gray-400'}`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{cmd.command}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{cmd.description}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-3 max-w-4xl mx-auto" onDrop={handleDrop} onDragOver={handleDragOver}>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isSending || !currentSession}
          className="w-10 h-10 text-gray-400 hover:text-primary rounded-lg flex items-center justify-center transition-colors disabled:opacity-50 flex-shrink-0"
          title="Attach file"
        >
          <i className="fas fa-paperclip" />
        </button>
        <div className="flex-1 relative">
          <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])} accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx,.json" />
          {attachedFile && (
            <div className="flex items-center gap-2 px-4 pt-2">
              <i className="fas fa-paperclip text-xs text-primary" />
              <span className="text-xs text-gray-600 dark:text-gray-300 truncate max-w-[200px]">{attachedFile.name}</span>
              <span className="text-[10px] text-gray-400">{(attachedFile.size / 1024).toFixed(1)}KB</span>
              <button onClick={removeAttachment} className="text-gray-400 hover:text-red-500"><i className="fas fa-times text-xs" /></button>
            </div>
          )}
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message... or / for commands"
            disabled={isSending || !currentSession}
            rows={1}
            className="w-full px-4 py-3 bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-xl text-sm text-text-primary dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none disabled:opacity-50 transition-all"
            style={{ minHeight: '48px', maxHeight: '200px' }}
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={!message.trim() || isSending || !currentSession}
          className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
        >
          <i className={`fas ${isSending ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} />
        </button>
      </div>
      <div className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-center">
        Enter to send · Shift+Enter for new line · <span className="text-primary">/</span> for commands
      </div>
    </div>
  );
}