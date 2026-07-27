import { useState, useEffect, useCallback } from 'react';
import { knowledgeApi } from '../api/knowledge';
import type { KnowledgeEntry, Category, KnowledgeStats, EntryType, EntryStatus } from '../types/knowledge';

const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  article: 'Article',
  faq: 'FAQ',
  howto: 'How-To',
  reference: 'Reference',
  policy: 'Policy',
  glossary: 'Glossary',
};

const ENTRY_TYPE_ICONS: Record<EntryType, string> = {
  article: 'fa-file-alt',
  faq: 'fa-question-circle',
  howto: 'fa-list-ol',
  reference: 'fa-book',
  policy: 'fa-shield-alt',
  glossary: 'fa-spell-check',
};

const STATUS_COLORS: Record<EntryStatus, string> = {
  draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  review: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  published: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  archived: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function KnowledgeBase() {
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<EntryStatus | ''>('');
  const [filterType, setFilterType] = useState<EntryType | ''>('');
  const [filterCategory, setFilterCategory] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<KnowledgeEntry | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [entriesData, categoriesData, statsData] = await Promise.all([
        knowledgeApi.getEntries({
          status: filterStatus || undefined,
          entryType: filterType || undefined,
          category: filterCategory || undefined,
          search: searchQuery || undefined,
        } as Record<string, string>),
        knowledgeApi.getCategories(),
        knowledgeApi.getStats(),
      ]);
      setEntries(Array.isArray(entriesData) ? entriesData : (entriesData as { results?: KnowledgeEntry[] }).results || []);
      setCategories(Array.isArray(categoriesData) ? categoriesData : (categoriesData as { results?: Category[] }).results || []);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load knowledge data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus, filterType, filterCategory, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handlePublish = async (id: string) => {
    try {
      await knowledgeApi.publishEntry(id);
      loadData();
    } catch (err) {
      console.error('Failed to publish entry:', err);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await knowledgeApi.archiveEntry(id);
      loadData();
    } catch (err) {
      console.error('Failed to archive entry:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;
    try {
      await knowledgeApi.deleteEntry(id);
      setSelectedEntry(null);
      loadData();
    } catch (err) {
      console.error('Failed to delete entry:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <StatCard icon="fa-book" label="Total Entries" value={stats.totalEntries} color="blue" />
          <StatCard icon="fa-check-circle" label="Published" value={stats.publishedEntries} color="green" />
          <StatCard icon="fa-edit" label="Drafts" value={stats.draftEntries} color="gray" />
          <StatCard icon="fa-eye" label="In Review" value={stats.reviewEntries} color="yellow" />
          <StatCard icon="fa-folder" label="Categories" value={stats.categories} color="purple" />
          <StatCard icon="fa-file" label="Documents" value={stats.documents} color="indigo" />
          <StatCard icon="fa-star" label="Featured" value={Object.entries(stats.byType || {}).reduce((a: number, [, b]: [string, number]) => a + (b as number), 0)} color="orange" />
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-4 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1">
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search knowledge base..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as EntryStatus | '')}
              className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as EntryType | '')}
              className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white"
            >
              <option value="">All Types</option>
              {Object.entries(ENTRY_TYPE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <div className="flex items-center bg-gray-100 dark:bg-dark-bg rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1.5 rounded text-sm ${viewMode === 'list' ? 'bg-white dark:bg-dark-surface shadow text-primary' : 'text-gray-500'}`}
              >
                <i className="fas fa-list" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1.5 rounded text-sm ${viewMode === 'grid' ? 'bg-white dark:bg-dark-surface shadow text-primary' : 'text-gray-500'}`}
              >
                <i className="fas fa-th-large" />
              </button>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium text-sm"
            >
              <i className="fas fa-plus mr-2" />New Entry
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : entries.length === 0 ? (
        <EmptyState onUpload={() => setShowCreateModal(true)} />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} onClick={() => setSelectedEntry(entry)} onPublish={handlePublish} onArchive={handleArchive} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-bg">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Views</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Updated</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {entries.map((entry) => (
                <EntryRow key={entry.id} entry={entry} onClick={() => setSelectedEntry(entry)} onPublish={handlePublish} onArchive={handleArchive} onDelete={handleDelete} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Entry Detail Drawer */}
      {selectedEntry && (
        <EntryDetail entry={selectedEntry} onClose={() => setSelectedEntry(null)} onPublish={handlePublish} onArchive={handleArchive} onDelete={handleDelete} />
      )}

      {/* Create Entry Modal */}
      {showCreateModal && (
        <CreateEntryModal categories={categories} onClose={() => setShowCreateModal(false)} onCreated={loadData} />
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    gray: 'bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    indigo: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
  };
  return (
    <div className={`rounded-xl border border-gray-200 dark:border-dark-border p-4 ${colorClasses[color]}`}>
      <div className="flex items-center gap-3">
        <i className={`fas ${icon} text-lg`} />
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs opacity-75">{label}</div>
        </div>
      </div>
    </div>
  );
}

function EntryRow({ entry, onClick, onPublish, onArchive, onDelete }: { entry: KnowledgeEntry; onClick: () => void; onPublish: (id: string) => void; onArchive: (id: string) => void; onDelete: (id: string) => void }) {
  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-dark-bg/50 cursor-pointer transition-colors" onClick={onClick}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <i className={`fas ${ENTRY_TYPE_ICONS[entry.entryType]} text-gray-400`} />
          <div>
            <div className="font-medium text-text-primary dark:text-white">{entry.title}</div>
            {entry.summary && <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{entry.summary}</div>}
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{ENTRY_TYPE_LABELS[entry.entryType]}</td>
      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{entry.category?.name || '—'}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[entry.status]}`}>
          {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{entry.viewsCount}</td>
      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
        {new Date(entry.updatedAt).toLocaleDateString()}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          {entry.status === 'draft' && (
            <button onClick={() => onPublish(entry.id)} className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded" title="Publish">
              <i className="fas fa-check-circle text-sm" />
            </button>
          )}
          {entry.status === 'published' && (
            <button onClick={() => onArchive(entry.id)} className="p-1.5 text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-bg rounded" title="Archive">
              <i className="fas fa-archive text-sm" />
            </button>
          )}
          <button onClick={() => onDelete(entry.id)} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded" title="Delete">
            <i className="fas fa-trash text-sm" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function EntryCard({ entry, onClick, onPublish, onArchive }: { entry: KnowledgeEntry; onClick: () => void; onPublish: (id: string) => void; onArchive: (id: string) => void }) {
  return (
    <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-5 shadow-card hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <div className="flex items-start justify-between mb-3">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[entry.status]}`}>
          {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
        </span>
        <i className={`fas ${ENTRY_TYPE_ICONS[entry.entryType]} text-gray-400 text-lg`} />
      </div>
      <h3 className="font-semibold text-text-primary dark:text-white mb-1 line-clamp-2">{entry.title}</h3>
      {entry.summary && <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{entry.summary}</p>}
      <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 mt-auto pt-3 border-t border-gray-100 dark:border-dark-border">
        <div className="flex items-center gap-3">
          {entry.category && <span><i className="fas fa-folder mr-1" />{entry.category.name}</span>}
          <span><i className="fas fa-eye mr-1" />{entry.viewsCount}</span>
        </div>
        <div className="flex items-center gap-1">
          {entry.status === 'draft' && (
            <button onClick={(e) => { e.stopPropagation(); onPublish(entry.id); }} className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded" title="Publish">
              <i className="fas fa-check-circle" />
            </button>
          )}
          {entry.status === 'published' && (
            <button onClick={(e) => { e.stopPropagation(); onArchive(entry.id); }} className="p-1 text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-bg rounded" title="Archive">
              <i className="fas fa-archive" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function EntryDetail({ entry, onClose, onPublish, onArchive, onDelete }: { entry: KnowledgeEntry; onClose: () => void; onPublish: (id: string) => void; onArchive: (id: string) => void; onDelete: (id: string) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-2xl bg-white dark:bg-dark-surface shadow-xl overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-dark-border p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[entry.status]}`}>
              {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">{ENTRY_TYPE_LABELS[entry.entryType]}</span>
          </div>
          <div className="flex items-center gap-2">
            {entry.status === 'draft' && (
              <button onClick={() => onPublish(entry.id)} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">Publish</button>
            )}
            {entry.status === 'published' && (
              <button onClick={() => onArchive(entry.id)} className="px-3 py-1.5 bg-gray-500 text-white rounded-lg text-sm hover:bg-gray-600">Archive</button>
            )}
            <button onClick={() => onDelete(entry.id)} className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">Delete</button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-bg rounded-lg">
              <i className="fas fa-times text-gray-500" />
            </button>
          </div>
        </div>
        <div className="p-6">
          <h2 className="text-2xl font-bold text-text-primary dark:text-white mb-2">{entry.title}</h2>
          {entry.summary && <p className="text-gray-600 dark:text-gray-300 mb-4">{entry.summary}</p>}
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
            {entry.category && <span><i className="fas fa-folder mr-1" />{entry.category.name}</span>}
            <span><i className="fas fa-eye mr-1" />{entry.viewsCount} views</span>
            <span><i className="fas fa-clock mr-1" />{new Date(entry.updatedAt).toLocaleDateString()}</span>
            <span>v{entry.version}</span>
          </div>
          {entry.tags && entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {entry.tags.map((tag: string) => (
                <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-dark-bg text-gray-600 dark:text-gray-300 rounded text-xs">{tag}</span>
              ))}
            </div>
          )}
          <div className="prose dark:prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-text-primary dark:text-gray-200">{entry.content}</div>
          </div>
          {entry.author && (
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-dark-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-medium">
                  {entry.author.username?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <div className="text-sm font-medium text-text-primary dark:text-white">{entry.author.username}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{entry.author.email}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CreateEntryModal({ categories, onClose, onCreated }: { categories: Category[]; onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [summary, setSummary] = useState('');
  const [entryType, setEntryType] = useState<EntryType>('article');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await knowledgeApi.createEntry({
        title,
        content,
        summary,
        entryType,
        categoryId: categoryId || undefined,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      } as Partial<KnowledgeEntry>);
      onCreated();
      onClose();
    } catch (err) {
      console.error('Failed to create entry:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-dark-surface rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 dark:border-dark-border">
          <h2 className="text-xl font-bold text-text-primary dark:text-white">New Knowledge Entry</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white" placeholder="Enter entry title" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
              <select value={entryType} onChange={(e) => setEntryType(e.target.value as EntryType)} className="w-full px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white">
                {Object.entries(ENTRY_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white">
                <option value="">No Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Summary</label>
            <input type="text" value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white" placeholder="Brief summary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={8} className="w-full px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white font-mono" placeholder="Write your content here (Markdown supported)" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags (comma separated)</label>
            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white" placeholder="tag1, tag2, tag3" />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2.5 border border-gray-300 dark:border-dark-border text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-bg text-sm">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 text-sm font-medium">
              {isSubmitting ? 'Creating...' : 'Create Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EmptyState({ onUpload }: { onUpload: () => void }) {
  return (
    <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border shadow-card">
      <div className="p-12 text-center">
        <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-dark-bg rounded-full flex items-center justify-center mb-4">
          <i className="fas fa-book-open text-2xl text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-text-primary dark:text-white mb-2">No entries found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Create your first knowledge entry or upload documents to get started.</p>
        <button onClick={onUpload} className="px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium text-sm">
          <i className="fas fa-plus mr-2" />Create Entry
        </button>
      </div>
    </div>
  );
}