import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  MessageSquare, 
  Star, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Code, 
  GraduationCap, 
  FileText, 
  PenTool, 
  Sparkles,
  Zap,
  HelpCircle,
  Keyboard
} from 'lucide-react';
import { ChatThread, AIMode } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  onDeleteThread: (id: string) => void;
  onRenameThread: (id: string, newTitle: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenKeyboardShortcuts: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  onDeleteThread,
  onRenameThread,
  onToggleFavorite,
  onOpenKeyboardShortcuts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleStartRename = (thread: ChatThread, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(thread.id);
    setEditingTitle(thread.title);
  };

  const handleSaveRename = (id: string) => {
    if (editingTitle.trim()) {
      onRenameThread(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  const modeIcons: Record<AIMode, any> = {
    general: Sparkles,
    coding: Code,
    math_study: GraduationCap,
    doc_analyzer: FileText,
    essay_writer: PenTool,
  };

  const filteredThreads = threads.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteThreads = filteredThreads.filter((t) => t.isFavorite);
  const regularThreads = filteredThreads.filter((t) => !t.isFavorite);

  // Group threads by recency
  const now = Date.now();
  const ONE_DAY = 24 * 60 * 60 * 1000;

  const todayThreads = regularThreads.filter((t) => now - t.updatedAt < ONE_DAY);
  const yesterdayThreads = regularThreads.filter(
    (t) => now - t.updatedAt >= ONE_DAY && now - t.updatedAt < 2 * ONE_DAY
  );
  const olderThreads = regularThreads.filter((t) => now - t.updatedAt >= 2 * ONE_DAY);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-zinc-950 border-r border-zinc-800/80 flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl shadow-cyan-950/50' : '-translate-x-full'
        }`}
      >
        {/* Top Header */}
        <div className="p-3 border-b border-zinc-800/60 flex items-center justify-between">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onClose();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-zinc-950 font-bold text-sm shadow-md transition-all group"
          >
            <Plus className="w-4 h-4 group-hover:scale-125 transition-transform stroke-[2.5]" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500/50 transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-zinc-500 hover:text-zinc-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Thread List Scrollable */}
        <div className="flex-1 overflow-y-auto px-2 space-y-4 custom-scrollbar">
          {/* Favorites */}
          {favoriteThreads.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>Favorites</span>
              </div>
              <div className="space-y-1 mt-1">
                {favoriteThreads.map((t) => renderThreadItem(t))}
              </div>
            </div>
          )}

          {/* Today */}
          {todayThreads.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Today
              </div>
              <div className="space-y-1 mt-1">
                {todayThreads.map((t) => renderThreadItem(t))}
              </div>
            </div>
          )}

          {/* Yesterday */}
          {yesterdayThreads.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Yesterday
              </div>
              <div className="space-y-1 mt-1">
                {yesterdayThreads.map((t) => renderThreadItem(t))}
              </div>
            </div>
          )}

          {/* Older */}
          {olderThreads.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Previous Conversations
              </div>
              <div className="space-y-1 mt-1">
                {olderThreads.map((t) => renderThreadItem(t))}
              </div>
            </div>
          )}

          {filteredThreads.length === 0 && (
            <div className="p-6 text-center text-xs text-zinc-400">
              No conversations found.
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-zinc-800/80 bg-zinc-900/50 flex items-center justify-between text-xs text-zinc-400">
          <button
            onClick={onOpenKeyboardShortcuts}
            className="flex items-center gap-1.5 hover:text-zinc-200 transition-colors"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Shortcuts</span>
          </button>
          <span className="text-[10px] font-mono text-zinc-400">NovaMind v3.6</span>
        </div>
      </aside>
    </>
  );

  function renderThreadItem(thread: ChatThread) {
    const isSelected = thread.id === activeThreadId;
    const ModeIcon = modeIcons[thread.mode] || Sparkles;

    return (
      <div
        key={thread.id}
        onClick={() => {
          onSelectThread(thread.id);
          if (window.innerWidth < 768) onClose();
        }}
        className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
          isSelected
            ? 'bg-zinc-800/90 border border-zinc-700/80 text-zinc-100 shadow-sm'
            : 'hover:bg-zinc-900/80 text-zinc-400 hover:text-zinc-200'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <ModeIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-zinc-400'}`} />

          {editingId === thread.id ? (
            <input
              type="text"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveRename(thread.id);
                if (e.key === 'Escape') setEditingId(null);
              }}
              onClick={(e) => e.stopPropagation()}
              autoFocus
              className="w-full px-2 py-0.5 text-xs bg-zinc-950 border border-cyan-500 text-white rounded focus:outline-none"
            />
          ) : (
            <span className="text-xs truncate font-medium">{thread.title}</span>
          )}
        </div>

        {/* Hover Controls */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {editingId === thread.id ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSaveRename(thread.id);
              }}
              className="p-1 text-emerald-400 hover:text-emerald-300"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          ) : (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(thread.id);
                }}
                className={`p-1 hover:text-amber-400 ${thread.isFavorite ? 'text-amber-400 opacity-100' : 'text-zinc-500'}`}
                title={thread.isFavorite ? 'Unstar' : 'Favorite'}
              >
                <Star className={`w-3.5 h-3.5 ${thread.isFavorite ? 'fill-amber-400' : ''}`} />
              </button>
              <button
                onClick={(e) => handleStartRename(thread, e)}
                className="p-1 text-zinc-400 hover:text-zinc-100"
                title="Rename"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              {threads.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteThread(thread.id);
                  }}
                  className="p-1 text-zinc-400 hover:text-rose-400"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  }
};
