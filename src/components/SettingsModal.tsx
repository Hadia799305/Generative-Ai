import React from 'react';
import { 
  X, 
  Volume2, 
  Moon, 
  Sun, 
  Globe, 
  Type, 
  Cpu, 
  Trash2, 
  Check,
  Zap,
  Sliders
} from 'lucide-react';
import { AppSettings, LanguageOption, ChatFontSize } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onClearAllData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onClearAllData,
}) => {
  if (!isOpen) return null;

  const languages: LanguageOption[] = [
    'English',
    'Urdu',
    'Arabic',
    'Hindi',
    'French',
    'Spanish',
    'German',
    'Chinese',
    'Japanese',
    'Turkish',
  ];

  const geminiVoices = [
    { id: 'Kore', name: 'Kore (Warm Natural Female)' },
    { id: 'Puck', name: 'Puck (Upbeat Male)' },
    { id: 'Fenrir', name: 'Fenrir (Deep Expressive Male)' },
    { id: 'Zephyr', name: 'Zephyr (Smooth Balanced Female)' },
    { id: 'Charon', name: 'Charon (Calm Authoritative Male)' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-zinc-100">NovaMind AI Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-xl hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-zinc-200 text-sm">
          {/* Voice Assistant Section */}
          <div className="space-y-3 pb-4 border-b border-zinc-800/80">
            <div className="flex items-center gap-2 font-semibold text-cyan-400">
              <Volume2 className="w-4 h-4" />
              <span>Voice Assistant & Speech</span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div>
                <div className="font-medium">Auto-Speak Responses</div>
                <p className="text-xs text-zinc-400">Automatically read aloud AI replies when generated</p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoSpeak}
                onChange={(e) => onUpdateSettings({ ...settings, autoSpeak: e.target.checked })}
                className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-400">AI Voice Model</label>
              <select
                value={settings.voiceName}
                onChange={(e) => onUpdateSettings({ ...settings, voiceName: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:outline-none focus:border-cyan-500"
              >
                {geminiVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-zinc-400">
                <span>Speech Rate</span>
                <span>{settings.speechRate}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings.speechRate}
                onChange={(e) => onUpdateSettings({ ...settings, speechRate: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          {/* Interface & Theme Section */}
          <div className="space-y-3 pb-4 border-b border-zinc-800/80">
            <div className="flex items-center gap-2 font-semibold text-cyan-400">
              <Moon className="w-4 h-4" />
              <span>Theme & Appearance</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  settings.theme === 'dark'
                    ? 'bg-zinc-800 border-cyan-500 text-white'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Moon className="w-4 h-4 text-cyan-400" />
                <span>Dark Mode</span>
              </button>
              <button
                onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  settings.theme === 'light'
                    ? 'bg-zinc-800 border-cyan-500 text-white'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light Mode</span>
              </button>
            </div>
          </div>

          {/* Language & Font Size */}
          <div className="space-y-3 pb-4 border-b border-zinc-800/80">
            <div className="flex items-center gap-2 font-semibold text-cyan-400">
              <Globe className="w-4 h-4" />
              <span>Language & Typography</span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-400">Primary Language</label>
              <select
                value={settings.language}
                onChange={(e) => onUpdateSettings({ ...settings, language: e.target.value as LanguageOption })}
                className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 focus:outline-none focus:border-cyan-500"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-400">Chat Font Size</label>
              <div className="grid grid-cols-3 gap-2">
                {(['small', 'medium', 'large'] as ChatFontSize[]).map((size) => (
                  <button
                    key={size}
                    onClick={() => onUpdateSettings({ ...settings, fontSize: size })}
                    className={`py-2 text-xs rounded-xl border font-semibold capitalize transition-all ${
                      settings.fontSize === size
                        ? 'bg-zinc-800 border-cyan-500 text-white'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="pt-2">
            <button
              onClick={() => {
                if (confirm('Are you sure you want to clear all stored chat history and reset settings?')) {
                  onClearAllData();
                  onClose();
                }
              }}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Chat History & Reset Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
