import { ChatThread, AppSettings, ChatMessage } from '../types';

const THREADS_KEY = 'novamind_chat_threads_v1';
const ACTIVE_THREAD_KEY = 'novamind_active_thread_id';
const SETTINGS_KEY = 'novamind_app_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  voiceEnabled: true,
  autoSpeak: false,
  voiceName: 'Kore',
  speechRate: 1.0,
  speechPitch: 1.0,
  theme: 'dark',
  language: 'English',
  fontSize: 'medium',
  useWebSearchDefault: false,
  thinkingLevel: 'default',
};

export function createNewThread(title?: string, mode: ChatThread['mode'] = 'general'): ChatThread {
  const newId = 'thread_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
  return {
    id: newId,
    title: title || 'New Conversation',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [
      {
        id: 'welcome_' + Date.now(),
        role: 'assistant',
        content: "Hello! I am **NovaMind AI**, your modern intelligent assistant.\n\nHow can I assist you today? You can ask me complex questions, upload documents/images, generate code, solve math problems, or start a voice conversation.",
        timestamp: Date.now(),
        mode: mode,
      }
    ],
    mode: mode,
    isFavorite: false,
    language: 'English',
    useWebSearch: false,
  };
}

export function loadThreads(): ChatThread[] {
  try {
    const raw = localStorage.getItem(THREADS_KEY);
    if (!raw) {
      const initial = [createNewThread('Welcome to NovaMind')];
      saveThreads(initial);
      return initial;
    }
    const parsed: ChatThread[] = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [createNewThread('Welcome to NovaMind')];
  } catch (err) {
    console.error('Failed to load threads from storage:', err);
    return [createNewThread('Welcome to NovaMind')];
  }
}

export function saveThreads(threads: ChatThread[]): void {
  try {
    localStorage.setItem(THREADS_KEY, JSON.stringify(threads));
  } catch (err) {
    console.error('Failed to save threads to storage:', err);
  }
}

export function loadActiveThreadId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_THREAD_KEY);
  } catch {
    return null;
  }
}

export function saveActiveThreadId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_THREAD_KEY, id);
  } catch (err) {
    console.error('Failed to save active thread ID:', err);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}
