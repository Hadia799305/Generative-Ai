import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Copy, 
  Check, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  ThumbsUp, 
  ThumbsDown, 
  Edit3, 
  Trash2, 
  Cpu, 
  User, 
  Globe, 
  ExternalLink, 
  Code, 
  FileText, 
  Image as ImageIcon,
  Sparkles,
  Zap,
  Play,
  Pause,
  HelpCircle
} from 'lucide-react';
import { ChatMessage as ChatMessageType, AppSettings } from '../types';
import { formatFileSize } from '../lib/fileParser';

interface ChatMessageProps {
  message: ChatMessageType;
  onCopy: (text: string) => void;
  onEdit: (id: string, newContent: string) => void;
  onDelete: (id: string) => void;
  onRegenerate?: () => void;
  onReaction?: (id: string, reaction: 'like' | 'dislike') => void;
  onSpeak: (text: string) => void;
  onStopSpeak: () => void;
  isSpeakingThisMessage: boolean;
  isSpeakingPaused: boolean;
  onExplainCode?: (code: string) => void;
  fontSize: AppSettings['fontSize'];
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onCopy,
  onEdit,
  onDelete,
  onRegenerate,
  onReaction,
  onSpeak,
  onStopSpeak,
  isSpeakingThisMessage,
  isSpeakingPaused,
  onExplainCode,
  fontSize,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [activeImageZoom, setActiveImageZoom] = useState<string | null>(null);

  const isAssistant = message.role === 'assistant';

  const handleCopyText = () => {
    onCopy(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveEdit = () => {
    if (editContent.trim()) {
      onEdit(message.id, editContent.trim());
      setIsEditing(false);
    }
  };

  // Font size classes
  const fontClasses = {
    small: 'text-xs sm:text-sm leading-relaxed',
    medium: 'text-sm sm:text-base leading-relaxed',
    large: 'text-base sm:text-lg leading-relaxed',
  }[fontSize || 'medium'];

  return (
    <div
      className={`group relative py-5 px-4 sm:px-6 transition-colors ${
        isAssistant ? 'bg-zinc-900/40 border-y border-zinc-800/40' : 'bg-transparent'
      }`}
    >
      <div className="max-w-4xl mx-auto flex gap-3 sm:gap-4 items-start">
        {/* Avatar */}
        <div className="shrink-0 mt-0.5">
          {isAssistant ? (
            <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 shadow-md shadow-cyan-950/40 text-white">
              <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          ) : (
            <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-300">
              <User className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          )}
        </div>

        {/* Content Box */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Header Name & Timestamp */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs sm:text-sm text-zinc-200">
                {isAssistant ? 'NovaMind AI' : 'You'}
              </span>
              {message.mode && isAssistant && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-zinc-800 border border-zinc-700/80 text-cyan-400 capitalize">
                  {message.mode.replace('_', ' ')}
                </span>
              )}
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {/* Attachments Preview (if user uploaded images or files) */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1 pb-2">
              {message.attachments.map((att) => (
                <div key={att.id}>
                  {att.type === 'image' && att.dataUrl ? (
                    <div 
                      onClick={() => setActiveImageZoom(att.dataUrl!)}
                      className="relative group/img cursor-pointer overflow-hidden rounded-xl border border-zinc-700/80 max-w-[200px] max-h-[160px] bg-zinc-950"
                    >
                      <img src={att.dataUrl} alt={att.name} className="w-full h-full object-cover group-hover/img:scale-105 transition-transform" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center text-white text-xs font-semibold transition-opacity">
                        View Image
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-800/80 border border-zinc-700/80 text-xs text-zinc-200">
                      <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium truncate max-w-[160px]">{att.name}</span>
                        <span className="text-[10px] text-zinc-400">{formatFileSize(att.size)}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Message Text / Edit Field */}
          {isEditing ? (
            <div className="space-y-2 pt-1">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-3 text-sm bg-zinc-950 border border-cyan-500/80 rounded-xl text-zinc-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 min-h-[100px]"
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950"
                >
                  Save & Resend
                </button>
              </div>
            </div>
          ) : (
            <div className={`prose prose-invert max-w-none ${fontClasses} text-zinc-100`}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const language = match ? match[1] : '';
                    const codeString = String(children).replace(/\n$/, '');

                    if (!inline) {
                      return (
                        <div className="my-3 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-lg">
                          <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800 text-xs text-zinc-400 font-mono">
                            <span className="uppercase font-semibold text-cyan-400">{language || 'Code'}</span>
                            <div className="flex items-center gap-2">
                              {onExplainCode && (
                                <button
                                  onClick={() => onExplainCode(codeString)}
                                  className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-cyan-300 transition-colors"
                                  title="Explain or Debug Code"
                                >
                                  <Sparkles className="w-3 h-3 text-cyan-400" />
                                  <span>Explain</span>
                                </button>
                              )}
                              <button
                                onClick={() => onCopy(codeString)}
                                className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
                                title="Copy code snippet"
                              >
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </button>
                            </div>
                          </div>
                          <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-emerald-300 leading-relaxed bg-zinc-950">
                            <code>{codeString}</code>
                          </pre>
                        </div>
                      );
                    }
                    return (
                      <code className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700/60 text-cyan-300 text-[0.9em] font-mono">
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>

              {/* Streaming Cursor Animation */}
              {message.isStreaming && (
                <span className="inline-block w-2 h-4 ml-1 bg-cyan-400 animate-pulse align-middle" />
              )}
            </div>
          )}

          {/* Grounding Web Sources (if web search was used) */}
          {message.groundingSources && message.groundingSources.length > 0 && (
            <div className="mt-3 pt-2 border-t border-zinc-800/60">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 mb-2">
                <Globe className="w-3.5 h-3.5" />
                <span>Web Sources & Grounding Citations</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {message.groundingSources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-cyan-500/40 text-xs text-zinc-300 hover:text-cyan-300 transition-all group"
                  >
                    <span className="truncate pr-2 font-medium">{source.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-cyan-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex items-center justify-between pt-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1 text-zinc-400">
              {/* Copy */}
              <button
                onClick={handleCopyText}
                className="p-1.5 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
                title="Copy response"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {/* Speak / Stop Speak */}
              <button
                onClick={() => {
                  if (isSpeakingThisMessage) {
                    onStopSpeak();
                  } else {
                    onSpeak(message.content);
                  }
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  isSpeakingThisMessage ? 'text-cyan-400 bg-cyan-500/20' : 'hover:text-zinc-100 hover:bg-zinc-800'
                }`}
                title={isSpeakingThisMessage ? 'Stop voice playback' : 'Read aloud with AI voice'}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>

              {/* User Edit */}
              {!isAssistant && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
                  title="Edit prompt"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Regenerate (for assistant) */}
              {isAssistant && onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="p-1.5 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
                  title="Regenerate answer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Reaction Buttons (for assistant) */}
              {isAssistant && onReaction && (
                <>
                  <button
                    onClick={() => onReaction(message.id, 'like')}
                    className={`p-1.5 rounded-lg hover:bg-zinc-800 transition-colors ${
                      message.reaction === 'like' ? 'text-emerald-400' : 'hover:text-zinc-100'
                    }`}
                    title="Good response"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onReaction(message.id, 'dislike')}
                    className={`p-1.5 rounded-lg hover:bg-zinc-800 transition-colors ${
                      message.reaction === 'dislike' ? 'text-rose-400' : 'hover:text-zinc-100'
                    }`}
                    title="Poor response"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </>
              )}

              {/* Delete Message */}
              <button
                onClick={() => onDelete(message.id)}
                className="p-1.5 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                title="Delete message"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {activeImageZoom && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setActiveImageZoom(null)}
        >
          <img src={activeImageZoom} alt="Zoomed" className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain" />
        </div>
      )}
    </div>
  );
};
