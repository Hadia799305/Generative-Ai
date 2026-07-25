import React, { useState } from 'react';
import { 
  Sparkles, 
  Menu, 
  Plus, 
  Globe, 
  Mic, 
  GraduationCap, 
  Settings as SettingsIcon, 
  Trash2, 
  Share2, 
  Code, 
  BookOpen, 
  FileText, 
  PenTool, 
  ChevronDown,
  Cpu,
  Check
} from 'lucide-react';
import { AIMode, AppSettings, ChatThread } from '../types';

interface HeaderProps {
  currentThread: ChatThread;
  threads: ChatThread[];
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  onOpenVoiceAssistant: () => void;
  onOpenEducationStudio: () => void;
  onOpenShareModal: () => void;
  onClearThread: () => void;
  onUpdateThreadMode: (mode: AIMode) => void;
  onToggleWebSearch: () => void;
  settings: AppSettings;
}

export const Header: React.FC<HeaderProps> = ({
  currentThread,
  onNewChat,
  onToggleSidebar,
  onOpenSettings,
  onOpenVoiceAssistant,
  onOpenEducationStudio,
  onOpenShareModal,
  onClearThread,
  onUpdateThreadMode,
  onToggleWebSearch,
}) => {
  const [isModeDropdownOpen, setIsModeDropdownOpen] = useState(false);

  const modeOptions: { id: AIMode; label: string; icon: any; color: string; desc: string }[] = [
    { id: 'general', label: 'NovaMind General AI', icon: Sparkles, color: 'text-cyan-400 bg-cyan-500/10', desc: 'Fast, balanced intelligence for any topic' },
    { id: 'coding', label: 'Coding & Debug Assistant', icon: Code, color: 'text-emerald-400 bg-emerald-500/10', desc: 'Python, JS, React, C++, SQL & stack trace fixes' },
    { id: 'math_study', label: 'Math & STEM Educator', icon: GraduationCap, color: 'text-indigo-400 bg-indigo-500/10', desc: 'Step-by-step math solver & science explanations' },
    { id: 'doc_analyzer', label: 'Document & Research Scientist', icon: FileText, color: 'text-amber-400 bg-amber-500/10', desc: 'PDF, DOCX, CSV synthesis & data extraction' },
    { id: 'essay_writer', label: 'Essay & Creative Editor', icon: PenTool, color: 'text-rose-400 bg-rose-500/10', desc: 'Writing, summaries, and structured compositions' },
  ];

  const currentModeInfo = modeOptions.find((m) => m.id === currentThread.mode) || modeOptions[0];

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-3 md:px-5 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md text-zinc-100 select-none">
      {/* Left: Mobile Sidebar toggle + Brand */}
      <div className="flex items-center gap-2 md:gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-zinc-400 hover:text-zinc-100 rounded-xl hover:bg-zinc-800/80 transition-colors"
          title="Toggle Navigation Drawer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 cursor-pointer" onClick={onNewChat}>
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-indigo-600 to-purple-600 shadow-md shadow-cyan-950/50">
            <Cpu className="w-5 h-5 text-white animate-pulse" />
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-zinc-950" />
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-bold text-base tracking-wide bg-gradient-to-r from-zinc-100 via-cyan-100 to-indigo-200 bg-clip-text text-transparent">
              NovaMind <span className="text-cyan-400 font-extrabold">AI</span>
            </span>
            <span className="text-[10px] text-zinc-400 -mt-1 font-mono tracking-tight">ChatGPT-Engine v3.6</span>
          </div>
        </div>

        {/* Mode Selector Badge Dropdown */}
        <div className="relative ml-1 sm:ml-3">
          <button
            onClick={() => setIsModeDropdownOpen(!isModeDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-800 bg-zinc-900/90 hover:bg-zinc-800/80 text-zinc-200 transition-all shadow-sm"
          >
            <currentModeInfo.icon className={`w-3.5 h-3.5 ${currentModeInfo.color.split(' ')[0]}`} />
            <span className="max-w-[120px] sm:max-w-[180px] truncate">{currentModeInfo.label}</span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 ml-0.5" />
          </button>

          {isModeDropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setIsModeDropdownOpen(false)} 
              />
              <div className="absolute top-full left-0 mt-2 w-72 sm:w-80 p-1.5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase border-b border-zinc-800/60 mb-1">
                  Select AI Capability Mode
                </div>
                {modeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      onUpdateThreadMode(opt.id);
                      setIsModeDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-start gap-3 transition-colors ${
                      currentThread.mode === opt.id 
                        ? 'bg-zinc-800 border border-zinc-700/80 text-white' 
                        : 'hover:bg-zinc-800/50 text-zinc-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${opt.color} mt-0.5 shrink-0`}>
                      <opt.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{opt.label}</span>
                        {currentThread.mode === opt.id && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5 leading-tight">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Web Search Grounding Toggle */}
        <button
          onClick={onToggleWebSearch}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all ${
            currentThread.useWebSearch
              ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 shadow-sm shadow-cyan-950'
              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80'
          }`}
          title="Toggle Google Web Search Grounding for Live Internet Facts"
        >
          <Globe className={`w-3.5 h-3.5 ${currentThread.useWebSearch ? 'animate-spin-slow text-cyan-400' : ''}`} />
          <span className="hidden md:inline">Web Search</span>
          <span className={`w-1.5 h-1.5 rounded-full ${currentThread.useWebSearch ? 'bg-cyan-400 animate-ping' : 'bg-zinc-600'}`} />
        </button>

        {/* Voice Assistant Button */}
        <button
          onClick={onOpenVoiceAssistant}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition-all"
          title="Start Hands-Free Voice Agent"
        >
          <Mic className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden lg:inline">Voice Mode</span>
        </button>

        {/* Education & Tools Hub */}
        <button
          onClick={onOpenEducationStudio}
          className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 rounded-xl transition-colors"
          title="Educational & Study Studio (Quizzes, Flashcards, Math)"
        >
          <GraduationCap className="w-4 h-4 text-purple-400" />
        </button>

        {/* Share Chat */}
        <button
          onClick={onOpenShareModal}
          className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 rounded-xl transition-colors"
          title="Share or Export Chat Transcript"
        >
          <Share2 className="w-4 h-4" />
        </button>

        {/* Clear Chat */}
        <button
          onClick={onClearThread}
          className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
          title="Clear Current Conversation"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 rounded-xl transition-colors"
          title="NovaMind AI Settings"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>

        {/* New Chat Action */}
        <button
          onClick={onNewChat}
          className="hidden sm:flex items-center gap-1.5 ml-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 transition-all shadow-md shadow-cyan-950/40"
          title="Start New Chat (Ctrl+Shift+O)"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Chat</span>
        </button>
      </div>
    </header>
  );
};
