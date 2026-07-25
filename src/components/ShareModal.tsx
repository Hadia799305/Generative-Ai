import React, { useState } from 'react';
import { X, Share2, Download, Copy, Check, FileText } from 'lucide-react';
import { ChatThread } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  thread: ChatThread;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, thread }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const getFormattedTranscript = (): string => {
    let transcript = `# ${thread.title}\n\n*Exported from NovaMind AI on ${new Date().toLocaleDateString()}*\n\n---\n\n`;
    for (const msg of thread.messages) {
      const sender = msg.role === 'user' ? 'User' : 'NovaMind AI';
      transcript += `### **${sender}** (${new Date(msg.timestamp).toLocaleTimeString()})\n\n${msg.content}\n\n---\n\n`;
    }
    return transcript;
  };

  const handleCopyTranscript = () => {
    navigator.clipboard.writeText(getFormattedTranscript());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (format: 'markdown' | 'json' | 'txt') => {
    let content = '';
    let mimeType = 'text/plain';
    let ext = 'txt';

    if (format === 'markdown') {
      content = getFormattedTranscript();
      mimeType = 'text/markdown';
      ext = 'md';
    } else if (format === 'json') {
      content = JSON.stringify(thread, null, 2);
      mimeType = 'application/json';
      ext = 'json';
    } else {
      content = getFormattedTranscript();
      mimeType = 'text/plain';
      ext = 'txt';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${thread.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_transcript.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 font-bold text-zinc-100">
            <Share2 className="w-5 h-5 text-cyan-400" />
            <span>Share & Export Conversation</span>
          </div>
          <button onClick={onClose} className="p-1.5 text-zinc-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-zinc-300">
          <p>Export the full transcript of <strong>"{thread.title}"</strong> ({thread.messages.length} messages).</p>

          <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800 max-h-40 overflow-y-auto font-mono text-[11px] text-zinc-400 custom-scrollbar">
            {getFormattedTranscript()}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCopyTranscript}
              className="flex-1 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 font-bold flex items-center justify-center gap-2 transition-all"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-cyan-400" />}
              <span>{copied ? 'Copied Transcript' : 'Copy Transcript'}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <div className="font-semibold text-zinc-400 text-[11px] uppercase tracking-wider">Download File Format</div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleDownload('markdown')}
                className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Markdown (.md)</span>
              </button>
              <button
                onClick={() => handleDownload('txt')}
                className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>Plain Text (.txt)</span>
              </button>
              <button
                onClick={() => handleDownload('json')}
                className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>JSON (.json)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
