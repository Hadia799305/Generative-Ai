export type AIMode = 'general' | 'coding' | 'math_study' | 'doc_analyzer' | 'essay_writer';

export type LanguageOption = 
  | 'English'
  | 'Urdu'
  | 'Arabic'
  | 'Hindi'
  | 'French'
  | 'Spanish'
  | 'German'
  | 'Chinese'
  | 'Japanese'
  | 'Turkish';

export type ChatFontSize = 'small' | 'medium' | 'large';

export interface Attachment {
  id: string;
  name: string;
  type: string; // 'image' | 'pdf' | 'docx' | 'txt' | 'csv' | 'xlsx' | 'pptx' | 'other'
  size: number;
  mimeType: string;
  dataUrl?: string; // base64
  extractedText?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  attachments?: Attachment[];
  groundingSources?: GroundingSource[];
  mode?: AIMode;
  isStreaming?: boolean;
  error?: string;
  reaction?: 'like' | 'dislike' | null;
}

export interface ChatThread {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  mode: AIMode;
  isFavorite?: boolean;
  language?: LanguageOption;
  useWebSearch?: boolean;
}

export interface AppSettings {
  voiceEnabled: boolean;
  autoSpeak: boolean;
  voiceName: string; // 'Kore' | 'Puck' | 'Fenrir' | 'Zephyr' | 'Charon' or Browser voice
  speechRate: number; // 0.5 to 2.0
  speechPitch: number; // 0.5 to 1.5
  theme: 'dark' | 'light' | 'system';
  language: LanguageOption;
  fontSize: ChatFontSize;
  useWebSearchDefault: boolean;
  thinkingLevel: 'default' | 'low' | 'high';
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizData {
  title: string;
  summary: string;
  questions: QuizQuestion[];
  flashcards: Flashcard[];
}
