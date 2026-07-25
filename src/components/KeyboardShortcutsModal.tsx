import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Enter', action: 'Send message' },
    { key: 'Shift + Enter', action: 'Add new line' },
    { key: 'Ctrl + Shift + O', action: 'Start New Chat' },
    { key: 'Escape', action: 'Close modals / cancel editing' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 font-bold text-zinc-100">
            <Keyboard className="w-5 h-5 text-cyan-400" />
            <span>Keyboard Shortcuts</span>
          </div>
          <button onClick={onClose} className="p-1.5 text-zinc-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          {shortcuts.map((sc, idx) => (
            <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/80 text-xs">
              <span className="text-zinc-300 font-medium">{sc.action}</span>
              <kbd className="px-2 py-1 rounded-md bg-zinc-800 border border-zinc-700 text-cyan-300 font-mono text-[11px]">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
