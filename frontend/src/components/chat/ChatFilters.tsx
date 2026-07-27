import { useState, useEffect } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { chatApi } from '../../api/chat';

export default function ChatFilters() {
  const { filters, setFilters } = useChatStore();
  const [models, setModels] = useState<{ value: string; label: string }[]>([
    { value: '', label: 'All Models' },
  ]);

  const dateRangeOptions = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
  ] as const;

  // Fetch available models from API
  useEffect(() => {
    let mounted = true;
    const fetchModels = async () => {
      try {
        const data = await chatApi.getSessions();
        // Extract unique models from sessions
        const uniqueModels = [...new Set(data.map((s) => s.model).filter(Boolean))];
        if (mounted) {
          setModels([
            { value: '', label: 'All Models' },
            ...uniqueModels.map((m) => ({
              value: m,
              label: m.charAt(0).toUpperCase() + m.slice(1).replace(/[-_]/g, ' '),
            })),
          ]);
        }
      } catch {
        // Fallback to common defaults
        if (mounted) {
          setModels([
            { value: '', label: 'All Models' },
            { value: 'llama3', label: 'LLaMA 3' },
            { value: 'mistral', label: 'Mistral' },
            { value: 'codellama', label: 'Code LLaMA' },
          ]);
        }
      }
    };
    fetchModels();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <select
        value={filters.dateRange}
        onChange={(e) => setFilters({ dateRange: e.target.value as typeof filters.dateRange })}
        className="px-2.5 py-1.5 bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-xs text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        {dateRangeOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        value={filters.model}
        onChange={(e) => setFilters({ model: e.target.value })}
        className="px-2.5 py-1.5 bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-lg text-xs text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        {models.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {(filters.dateRange !== 'all' || filters.model || filters.pinned || filters.archived) && (
        <button
          onClick={() =>
            setFilters({
              search: '',
              model: '',
              dateRange: 'all',
              pinned: false,
              archived: false,
            })
          }
          className="px-2.5 py-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-text-primary dark:hover:text-white transition-colors"
        >
          <i className="fas fa-times mr-1" />Clear
        </button>
      )}
    </div>
  );
}