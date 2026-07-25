import React, { useRef, useState, useEffect } from 'react';
import { 
  Send, 
  Square, 
  Paperclip, 
  Mic, 
  MicOff, 
  Globe, 
  X, 
  Sparkles, 
  Code, 
  GraduationCap, 
  FileText,
  HelpCircle,
  Zap
} from 'lucide-react';
import { Attachment, AIMode } from '../types';
import { processUploadedFile, formatFileSize } from '../lib/fileParser';
import { VoiceRecognizer, isSpeechRecognitionSupported } from '../lib/speech';

interface ChatInputProps {
  onSendMessage: (text: string, attachments: Attachment[]) => void;
  isGenerating: boolean;
  onStopGeneration: () => void;
  mode: AIMode;
  useWebSearch: boolean;
  onToggleWebSearch: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isGenerating,
  onStopGeneration,
  mode,
  useWebSearch,
  onToggleWebSearch,
}) => {
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const voiceRecognizerRef = useRef<VoiceRecognizer | null>(null);

  // Initialize Speech Recognizer
  useEffect(() => {
    if (isSpeechRecognitionSupported()) {
      voiceRecognizerRef.current = new VoiceRecognizer();
    }
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputText]);

  const handleSend = () => {
    if ((!inputText.trim() && attachments.length === 0) || isGenerating) return;

    onSendMessage(inputText.trim(), attachments);
    setInputText('');
    setAttachments([]);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const att = await processUploadedFile(files[i]);
        newAttachments.push(att);
      } catch (err) {
        console.error('File read error:', err);
      }
    }

    setAttachments((prev) => [...prev, ...newAttachments]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleVoiceRecording = () => {
    if (!voiceRecognizerRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      voiceRecognizerRef.current.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      voiceRecognizerRef.current.start({
        onResult: (transcript, isFinal) => {
          setInputText((prev) => {
            const space = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
            return prev + space + transcript;
          });
        },
        onError: (err) => {
          console.warn('Voice error:', err);
          setIsListening(false);
        },
        onEnd: () => {
          setIsListening(false);
        },
      });
    }
  };

  // Quick prompt suggestions based on active mode
  const modeSuggestions: Record<AIMode, string[]> = {
    general: [
      'Explain Quantum Computing step-by-step',
      'What are the 5 major tech trends for 2026?',
      'Draft a polite email asking for project updates',
    ],
    coding: [
      'Write a Python script to scrape a website using BeautifulSoup',
      'Debug React state updates causing infinite re-renders',
      'Optimize a SQL query with 1 million records',
    ],
    math_study: [
      'Solve the integral ∫ x * sin(x) dx with detailed work',
      'Explain Photosynthesis for an 8th grade science test',
      'Create 5 practice questions on Quadratic Equations',
    ],
    doc_analyzer: [
      'Summarize key takeaways from the attached file',
      'Extract all financial metrics and statistics',
      'Compare main arguments across these documents',
    ],
    essay_writer: [
      'Write a persuasive 5-paragraph essay on AI ethics',
      'Draft a detailed project proposal executive summary',
      'Improve the tone and flow of my draft text',
    ],
  };

  const currentSuggestions = modeSuggestions[mode] || modeSuggestions.general;

  return (
    <div className="sticky bottom-0 z-20 w-full px-3 md:px-6 pb-4 pt-2 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent">
      <div className="max-w-4xl mx-auto space-y-2">
        {/* Quick Suggestion Chips */}
        {inputText.length === 0 && attachments.length === 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {currentSuggestions.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => setInputText(sug)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 hover:border-cyan-500/40 text-xs text-zinc-300 hover:text-cyan-300 transition-all shadow-xs flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span>{sug}</span>
              </button>
            ))}
          </div>
        )}

        {/* File Attachment Chips */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 p-2 rounded-2xl bg-zinc-900/90 border border-zinc-800">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-800 text-xs text-zinc-200 border border-zinc-700/60"
              >
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                <span className="max-w-[140px] truncate font-medium">{att.name}</span>
                <span className="text-[10px] text-zinc-400">({formatFileSize(att.size)})</span>
                <button
                  onClick={() => removeAttachment(att.id)}
                  className="p-0.5 text-zinc-400 hover:text-rose-400 transition-colors ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Box Bar */}
        <div 
          className={`relative flex flex-col rounded-2xl bg-zinc-900 border transition-all ${
            dragActive 
              ? 'border-cyan-400 bg-zinc-800/80 shadow-lg shadow-cyan-950/50' 
              : 'border-zinc-800 focus-within:border-cyan-500/60 shadow-xl'
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={async (e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files) {
              const droppedAttachments: Attachment[] = [];
              for (let i = 0; i < e.dataTransfer.files.length; i++) {
                const att = await processUploadedFile(e.dataTransfer.files[i]);
                droppedAttachments.push(att);
              }
              setAttachments((prev) => [...prev, ...droppedAttachments]);
            }
          }}
        >
          {/* Main Textarea */}
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? 'Listening... Speak now...'
                : 'Ask NovaMind AI anything, paste code, or upload documents/images... (Shift+Enter for newline)'
            }
            rows={1}
            className="w-full px-4 pt-3.5 pb-2 text-sm sm:text-base bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none max-h-48 custom-scrollbar"
          />

          {/* Action Bar Inside Bottom of Input */}
          <div className="flex items-center justify-between px-3 pb-2.5 pt-1">
            <div className="flex items-center gap-1">
              {/* File Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.docx,.doc,.txt,.csv,.xlsx,.xls,.pptx,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-zinc-400 hover:text-cyan-400 hover:bg-zinc-800 rounded-xl transition-colors"
                title="Attach Images, PDF, DOCX, CSV, TXT"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* Web Search Grounding Toggle */}
              <button
                onClick={onToggleWebSearch}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border transition-all ${
                  useWebSearch
                    ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                    : 'border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
                title="Search Web for current live information"
              >
                <Globe className={`w-3.5 h-3.5 ${useWebSearch ? 'text-cyan-400' : ''}`} />
                <span className="hidden sm:inline">Search Web</span>
              </button>

              {/* Microphone Button */}
              <button
                onClick={toggleVoiceRecording}
                className={`p-2 rounded-xl transition-all relative ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-950'
                    : 'text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800'
                }`}
                title={isListening ? 'Stop recording' : 'Voice input (Speech-to-Text)'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            {/* Send or Stop Generation */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-500 hidden sm:inline">
                {inputText.length > 0 ? `${inputText.length} chars` : 'Enter to send'}
              </span>

              {isGenerating ? (
                <button
                  onClick={onStopGeneration}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md"
                  title="Stop generating response"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!inputText.trim() && attachments.length === 0}
                  className={`p-2 sm:px-3.5 sm:py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md ${
                    inputText.trim() || attachments.length > 0
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-zinc-950 cursor-pointer shadow-cyan-950/50'
                      : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                  }`}
                  title="Send Message"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
