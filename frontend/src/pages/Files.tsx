import { useState, useEffect, useCallback } from 'react';
import { knowledgeApi } from '../api/knowledge';
import type { Document as DocType, Category, DocFormat, DocStatus } from '../types/knowledge';

const FORMAT_ICONS: Record<DocFormat, string> = {
  pdf: 'fa-file-pdf text-red-500',
  docx: 'fa-file-word text-blue-500',
  pptx: 'fa-file-powerpoint text-orange-500',
  txt: 'fa-file-alt text-gray-500',
  md: 'fa-file-code text-green-500',
  html: 'fa-file-code text-purple-500',
  csv: 'fa-file-csv text-green-600',
  json: 'fa-file-code text-yellow-500',
};

const STATUS_BADGES: Record<DocStatus, { label: string; classes: string }> = {
  pending: { label: 'Pending', classes: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
  processing: { label: 'Processing', classes: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  completed: { label: 'Completed', classes: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  failed: { label: 'Failed', classes: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

export default function Files() {
  const [documents, setDocuments] = useState<DocType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<DocStatus | ''>('');
  const [filterFormat, setFilterFormat] = useState<DocFormat | ''>('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ filename: string; progress: number } | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<DocType | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [docsData, catsData] = await Promise.all([
        knowledgeApi.getDocuments({
          status: filterStatus || undefined,
        } as Record<string, string>),
        knowledgeApi.getCategories(),
      ]);
      setDocuments(Array.isArray(docsData) ? docsData : (docsData as { results?: DocType[] }).results || []);
      setCategories(Array.isArray(catsData) ? catsData : (catsData as { results?: Category[] }).results || []);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    for (const file of files) {
      await uploadFile(file);
    }
  }, []);

  const handleFileInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      await uploadFile(file);
    }
    e.target.value = '';
  }, []);

  const uploadFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const formatMap: Record<string, DocFormat> = {
      pdf: 'pdf', docx: 'docx', doc: 'docx', pptx: 'pptx', ppt: 'pptx',
      txt: 'txt', md: 'md', html: 'html', csv: 'csv', json: 'json',
    };
    const format = formatMap[ext] || 'txt';
    setUploadProgress({ filename: file.name, progress: 0 });

    try {
      // Simulate progress
      setUploadProgress({ filename: file.name, progress: 30 });
      await knowledgeApi.uploadDocument(file, {
        title: file.name.replace(/\.[^.]+$/, ''),
        format,
      });
      setUploadProgress({ filename: file.name, progress: 100 });
      setTimeout(() => setUploadProgress(null), 1500);
      loadData();
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadProgress(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    for (const unit of units) {
      if (size < 1024) return `${size.toFixed(1)} ${unit}`;
      size /= 1024;
    }
    return `${size.toFixed(1)} TB`;
  };

  const filteredDocs = documents.filter((doc) => {
    if (filterFormat && doc.format !== filterFormat) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-6 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary dark:text-white">Files & Documents</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Upload and manage documents for your knowledge base.</p>
          </div>
          <button onClick={() => setShowUploadModal(true)} className="px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium text-sm">
            <i className="fas fa-upload mr-2" />Upload Files
          </button>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        className={`border-2 border-dashed rounded-xl transition-colors ${
          isDragging ? 'border-primary bg-primary/5' : 'border-gray-300 dark:border-dark-border bg-gray-50 dark:bg-dark-bg'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div className="p-8 text-center">
          <i className={`fas fa-cloud-upload-alt text-4xl ${isDragging ? 'text-primary' : 'text-gray-400'} mb-3`} />
          <h3 className="text-lg font-medium text-text-primary dark:text-white">
            {isDragging ? 'Drop files here' : 'Drag & drop files here'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Supports PDF, DOCX, PPTX, TXT, Markdown, HTML, CSV, JSON
          </p>
          <label className="inline-block mt-3 cursor-pointer">
            <span className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark text-sm font-medium">
              Browse Files
            </span>
            <input type="file" multiple className="hidden" onChange={handleFileInput} accept=".pdf,.docx,.doc,.pptx,.ppt,.txt,.md,.html,.csv,.json" />
          </label>
        </div>
      </div>

      {/* Upload Progress */}
      {uploadProgress && (
        <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-4 shadow-card">
          <div className="flex items-center gap-3">
            <i className="fas fa-spinner fa-spin text-primary" />
            <div className="flex-1">
              <div className="text-sm font-medium text-text-primary dark:text-white">{uploadProgress.filename}</div>
              <div className="mt-1 h-2 bg-gray-200 dark:bg-dark-bg rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${uploadProgress.progress}%` }} />
              </div>
            </div>
            <span className="text-sm text-gray-500">{uploadProgress.progress}%</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as DocStatus | '')} className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white">
            <option value="">All Statuses</option>
            {Object.entries(STATUS_BADGES).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select value={filterFormat} onChange={(e) => setFilterFormat(e.target.value as DocFormat | '')} className="px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-white">
            <option value="">All Formats</option>
            <option value="pdf">PDF</option>
            <option value="docx">Word</option>
            <option value="pptx">PowerPoint</option>
            <option value="txt">Text</option>
            <option value="md">Markdown</option>
            <option value="html">HTML</option>
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {filteredDocs.length} document{filteredDocs.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Documents List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : filteredDocs.length === 0 ? (
        <EmptyFilesState onUpload={() => setShowUploadModal(true)} />
      ) : (
        <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-bg">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">File</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Size</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Uploaded</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-dark-bg/50 cursor-pointer transition-colors" onClick={() => setSelectedDoc(doc)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <i className={`fas ${FORMAT_ICONS[doc.format] || 'fa-file text-gray-400'} text-lg`} />
                      <div>
                        <div className="font-medium text-text-primary dark:text-white text-sm">{doc.title}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{doc.originalFilename}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{doc.category?.name || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{doc.fileSizeDisplay || formatFileSize(doc.fileSize)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGES[doc.status].classes}`}>
                      {STATUS_BADGES[doc.status].label}
                    </span>
                    {doc.status === 'failed' && doc.errorMessage && (
                      <div className="text-xs text-red-500 mt-0.5" title={doc.errorMessage}>{doc.errorMessage.slice(0, 50)}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      {doc.status === 'failed' && (
                        <button onClick={() => knowledgeApi.retryDocument(doc.id).then(loadData)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded" title="Retry">
                          <i className="fas fa-redo text-sm" />
                        </button>
                      )}
                      <button onClick={() => { if (confirm('Delete this document?')) knowledgeApi.deleteDocument(doc.id).then(loadData); }} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded" title="Delete">
                        <i className="fas fa-trash text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <UploadModal categories={categories} onClose={() => setShowUploadModal(false)} onUploaded={loadData} />
      )}

      {/* Document Detail Drawer */}
      {selectedDoc && (
        <DocumentDetail doc={selectedDoc} onClose={() => setSelectedDoc(null)} onRetry={() => knowledgeApi.retryDocument(selectedDoc.id).then(loadData)} />
      )}
    </div>
  );
}

function UploadModal({ categories, onClose, onUploaded }: { categories: Category[]; onClose: () => void; onUploaded: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async () => {
    if (files.length === 0) return;
    setIsUploading(true);
    try {
      for (const file of files) {
        const ext = file.name.split('.').pop()?.toLowerCase() || '';
        const formatMap: Record<string, string> = {
          pdf: 'pdf', docx: 'docx', doc: 'docx', pptx: 'pptx', ppt: 'pptx',
          txt: 'txt', md: 'md', html: 'html', csv: 'csv', json: 'json',
        };
        await knowledgeApi.uploadDocument(file, {
          title: file.name.replace(/\.[^.]+$/, ''),
          categoryId: categoryId || undefined,
          format: formatMap[ext] || 'txt',
        });
      }
      onUploaded();
      onClose();
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-dark-surface rounded-xl shadow-xl w-full max-w-lg p-6">
        <h2 className="text-xl font-bold text-text-primary dark:text-white mb-4">Upload Documents</h2>
        <div className="space-y-4">
          <div
            className="border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg p-8 text-center"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); setFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)]); }}
          >
            <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">Drag files here or click to browse</p>
            <label className="inline-block mt-2 cursor-pointer">
              <span className="px-3 py-1.5 bg-primary text-white rounded text-sm">Choose Files</span>
              <input type="file" multiple className="hidden" onChange={(e) => { setFiles((prev) => [...prev, ...Array.from(e.target.files || [])]); e.target.value = ''; }} />
            </label>
          </div>
          {files.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {files.map((f, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 dark:bg-dark-bg rounded-lg px-3 py-2">
                  <span className="text-sm text-text-primary dark:text-white truncate">{f.name}</span>
                  <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 ml-2">
                    <i className="fas fa-times" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category (optional)</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white">
              <option value="">No Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-bg">Cancel</button>
            <button onClick={handleUpload} disabled={files.length === 0 || isUploading} className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-dark disabled:opacity-50">
              {isUploading ? 'Uploading...' : `Upload ${files.length} File${files.length !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocumentDetail({ doc, onClose, onRetry }: { doc: DocType; onClose: () => void; onRetry: () => void }) {
  const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    for (const unit of units) {
      if (size < 1024) return `${size.toFixed(1)} ${unit}`;
      size /= 1024;
    }
    return `${size.toFixed(1)} TB`;
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-md bg-white dark:bg-dark-surface shadow-xl overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-text-primary dark:text-white">Document Details</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-bg rounded-lg">
              <i className="fas fa-times text-gray-500" />
            </button>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <i className={`fas ${FORMAT_ICONS[doc.format] || 'fa-file'} text-3xl`} />
              <div>
                <div className="font-semibold text-text-primary dark:text-white">{doc.title}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{doc.originalFilename}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500 dark:text-gray-400">Format:</span> <span className="text-text-primary dark:text-white">{doc.format.toUpperCase()}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">Size:</span> <span className="text-text-primary dark:text-white">{doc.fileSizeDisplay || formatFileSize(doc.fileSize)}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">Status:</span> <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGES[doc.status].classes}`}>{STATUS_BADGES[doc.status].label}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">Category:</span> <span className="text-text-primary dark:text-white">{doc.category?.name || 'None'}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">Uploaded:</span> <span className="text-text-primary dark:text-white">{new Date(doc.createdAt).toLocaleDateString()}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">MIME:</span> <span className="text-text-primary dark:text-white text-xs">{doc.mimeType}</span></div>
            </div>
            {doc.errorMessage && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <div className="text-sm font-medium text-red-700 dark:text-red-400">Error</div>
                <div className="text-sm text-red-600 dark:text-red-300 mt-1">{doc.errorMessage}</div>
              </div>
            )}
            {doc.status === 'failed' && (
              <button onClick={onRetry} className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                <i className="fas fa-redo mr-2" />Retry Processing
              </button>
            )}
            {doc.extractedText && (
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Extracted Text</div>
                <div className="bg-gray-50 dark:bg-dark-bg rounded-lg p-3 max-h-64 overflow-y-auto text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{doc.extractedText.slice(0, 2000)}{doc.extractedText.length > 2000 ? '...' : ''}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyFilesState({ onUpload }: { onUpload: () => void }) {
  return (
    <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border shadow-card">
      <div className="p-12 text-center">
        <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-dark-bg rounded-full flex items-center justify-center mb-4">
          <i className="fas fa-folder-open text-2xl text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-text-primary dark:text-white mb-2">No documents uploaded yet</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Upload documents to build your knowledge base. Supported formats: PDF, DOCX, PPTX, TXT, Markdown, HTML, CSV, JSON.</p>
        <button onClick={onUpload} className="px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium text-sm">
          <i className="fas fa-cloud-upload-alt mr-2" />Upload Your First File
        </button>
      </div>
    </div>
  );
}
