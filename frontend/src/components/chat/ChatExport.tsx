import { useState } from 'react';
import { useChatStore } from '../../stores/chatStore';

type ExportFormat = 'json' | 'markdown' | 'text' | 'pdf';

interface ChatExportProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatExport({ isOpen, onClose }: ChatExportProps) {
  const { messages, currentSession } = useChatStore();
  const [format, setFormat] = useState<ExportFormat>('markdown');
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const formatAsJSON = () => {
    const data = {
      session: {
        id: currentSession?.id,
        title: currentSession?.title,
        model: currentSession?.model,
        exportedAt: new Date().toISOString(),
      },
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
        contentType: m.contentType,
      })),
    };
    return JSON.stringify(data, null, 2);
  };

  const formatAsMarkdown = () => {
    const lines = [`# ${currentSession?.title || 'Chat Export'}`, '', `*Model: ${currentSession?.model || 'Unknown'}*`, `*Exported: ${new Date().toLocaleString()}*`, '', '---', ''];
    messages.forEach((m) => {
      const role = m.role === 'user' ? '**You**' : m.role === 'assistant' ? '**AI**' : '**System**';
      const time = new Date(m.timestamp).toLocaleTimeString();
      lines.push(`${role} *(${time})*`, '', m.content, '', '---', '');
    });
    return lines.join('\n');
  };

  const formatAsText = () => {
    const lines = [`Chat: ${currentSession?.title || 'Untitled'}`, `Model: ${currentSession?.model || 'Unknown'}`, `Exported: ${new Date().toLocaleString()}`, '', '='.repeat(60), ''];
    messages.forEach((m) => {
      const role = m.role === 'user' ? 'You' : m.role === 'assistant' ? 'AI' : 'System';
      const time = new Date(m.timestamp).toLocaleTimeString();
      lines.push(`[${time}] ${role}:`, m.content, '', '-'.repeat(40), '');
    });
    return lines.join('\n');
  };

  const formatAsPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const maxWidth = pageWidth - 2 * margin;
    let y = margin;

    const addHeader = () => {
      doc.setFontSize(18);
      doc.setTextColor(139, 92, 246); // primary purple
      doc.text(currentSession?.title || 'Chat Export', margin, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Model: ${currentSession?.model || 'Unknown'} | Exported: ${new Date().toLocaleString()}`, margin, y);
      y += 4;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;
    };

    const checkPage = (needed: number) => {
      if (y + needed > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
    };

    addHeader();

    messages.forEach((m) => {
      const role = m.role === 'user' ? 'You' : m.role === 'assistant' ? 'AI' : 'System';
      const time = new Date(m.timestamp).toLocaleTimeString();
      const roleColor: [number, number, number] = m.role === 'user' ? [139, 92, 246] : m.role === 'assistant' ? [16, 185, 129] : [100, 100, 100];

      checkPage(20);
      doc.setFontSize(11);
      doc.setTextColor(...roleColor);
      doc.text(`${role} (${time})`, margin, y);
      y += 5;

      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      const lines = doc.splitTextToSize(m.content, maxWidth);
      lines.forEach((line: string) => {
        checkPage(6);
        doc.text(line, margin, y);
        y += 5;
      });
      y += 4;
      doc.setDrawColor(230, 230, 230);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;
    });

    // Footer on each page
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`AirGapped — Page ${i} of ${totalPages}`, margin, doc.internal.pageSize.getHeight() - 8);
    }

    doc.save(`${(currentSession?.title || 'chat').replace(/[^a-zA-Z0-9]/g, '_')}_${format}.pdf`);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (format === 'pdf') {
        await formatAsPDF();
      } else {
        const content = format === 'json' ? formatAsJSON() : format === 'markdown' ? formatAsMarkdown() : formatAsText();
        const ext = format === 'json' ? 'json' : format === 'markdown' ? 'md' : 'txt';
        const mimeType = format === 'json' ? 'application/json' : 'text/plain';
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(currentSession?.title || 'chat').replace(/[^a-zA-Z0-9]/g, '_')}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
      }
      onClose();
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const formats: { key: ExportFormat; label: string; icon: string; desc: string }[] = [
    { key: 'pdf', label: 'PDF', icon: 'fa-file-pdf', desc: 'Formatted document' },
    { key: 'markdown', label: 'Markdown', icon: 'fa-file-code', desc: 'With headers and formatting' },
    { key: 'json', label: 'JSON', icon: 'fa-file-code', desc: 'Structured data' },
    { key: 'text', label: 'Plain Text', icon: 'fa-file-alt', desc: 'Simple text format' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-dark-border">
          <h2 className="text-lg font-semibold text-text-primary dark:text-white">Export Chat</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <i className="fas fa-times" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Export {messages.length} message{messages.length !== 1 ? 's' : ''} from "{currentSession?.title || 'Untitled'}"
          </p>

          <div className="grid grid-cols-2 gap-3">
            {formats.map((f) => (
              <button
                key={f.key}
                onClick={() => setFormat(f.key)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  format === f.key
                    ? 'border-primary bg-primary/5 dark:bg-primary/10 ring-2 ring-primary/20'
                    : 'border-gray-200 dark:border-dark-border hover:border-gray-300 dark:hover:border-dark-border'
                }`}
              >
                <div className="flex items-center gap-2">
                  <i className={`fas ${f.icon} ${format === f.key ? 'text-primary' : 'text-gray-400'}`} />
                  <span className={`font-medium text-sm ${format === f.key ? 'text-primary' : 'text-text-primary dark:text-white'}`}>
                    {f.label}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{f.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-dark-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-elevated rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting || messages.length === 0}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isExporting ? <><i className="fas fa-spinner fa-spin" /> Exporting...</> : <><i className="fas fa-download" /> Export</>}
          </button>
        </div>
      </div>
    </div>
  );
}