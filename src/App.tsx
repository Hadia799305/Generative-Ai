import React, { useState, useEffect, useRef } from 'react';
import { 
  loadThreads, 
  saveThreads, 
  loadActiveThreadId, 
  saveActiveThreadId, 
  loadSettings, 
  saveSettings, 
  createNewThread 
} from './lib/storage';
import { 
  ChatThread, 
  ChatMessage as ChatMessageType, 
  AppSettings, 
  AIMode, 
  Attachment 
} from './types';
import { VoicePlayer } from './lib/speech';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { SettingsModal } from './components/SettingsModal';
import { EducationalStudioModal } from './components/EducationalStudioModal';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { ShareModal } from './components/ShareModal';
import { Sparkles, ArrowDown } from 'lucide-react';

export default function App() {
  // Application State
  const [threads, setThreads] = useState<ChatThread[]>(() => loadThreads());
  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    const savedId = loadActiveThreadId();
    const existing = loadThreads();
    if (savedId && existing.some((t) => t.id === savedId)) return savedId;
    return existing[0]?.id || createNewThread().id;
  });
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  // UI Drawer / Modal States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isEducationOpen, setIsEducationOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Streaming & Voice Controls
  const [isGenerating, setIsGenerating] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSpeakingPaused, setIsSpeakingPaused] = useState(false);

  const voicePlayerRef = useRef<VoicePlayer>(new VoicePlayer());
  const abortControllerRef = useRef<AbortController | null>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);

  // Sync threads & settings to localStorage
  useEffect(() => {
    saveThreads(threads);
  }, [threads]);

  useEffect(() => {
    saveActiveThreadId(activeThreadId);
  }, [activeThreadId]);

  useEffect(() => {
    saveSettings(settings);
    // Apply theme class
    if (settings.theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [settings]);

  // Current Active Thread
  const currentThread = threads.find((t) => t.id === activeThreadId) || threads[0] || createNewThread();

  // Scroll to bottom on new message or stream chunk
  const scrollToBottom = (smooth = true) => {
    if (chatScrollContainerRef.current) {
      chatScrollContainerRef.current.scrollTo({
        top: chatScrollContainerRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  };

  useEffect(() => {
    scrollToBottom(false);
  }, [activeThreadId]);

  // Monitor scroll position for "Scroll to bottom" button
  const handleScroll = () => {
    if (chatScrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatScrollContainerRef.current;
      const isOffset = scrollHeight - scrollTop - clientHeight > 150;
      setShowScrollBottom(isOffset);
    }
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleNewChat();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [threads]);

  // Handle Thread Navigation
  const handleSelectThread = (id: string) => {
    setActiveThreadId(id);
  };

  const handleNewChat = () => {
    const newThread = createNewThread('New Conversation', currentThread.mode);
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  };

  const handleDeleteThread = (id: string) => {
    setThreads((prev) => {
      const filtered = prev.filter((t) => t.id !== id);
      if (filtered.length === 0) {
        const fresh = createNewThread();
        setActiveThreadId(fresh.id);
        return [fresh];
      }
      if (activeThreadId === id) {
        setActiveThreadId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleRenameThread = (id: string, newTitle: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: newTitle, updatedAt: Date.now() } : t))
    );
  };

  const handleToggleFavorite = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t))
    );
  };

  const handleClearCurrentThread = () => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            messages: [
              {
                id: 'welcome_' + Date.now(),
                role: 'assistant',
                content: "Chat history cleared. How else can I assist you?",
                timestamp: Date.now(),
                mode: t.mode,
              }
            ],
            updatedAt: Date.now(),
          };
        }
        return t;
      })
    );
  };

  const handleUpdateThreadMode = (mode: AIMode) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === activeThreadId ? { ...t, mode, updatedAt: Date.now() } : t))
    );
  };

  const handleToggleWebSearch = () => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThreadId ? { ...t, useWebSearch: !t.useWebSearch, updatedAt: Date.now() } : t
      )
    );
  };

  // -----------------------------------------------------------------
  // MAIN MESSAGE SEND & STREAMING ENGINE
  // -----------------------------------------------------------------
  const handleSendMessage = async (text: string, attachments: Attachment[] = []) => {
    if ((!text.trim() && attachments.length === 0) || isGenerating) return;

    const userMessageId = 'msg_user_' + Date.now();
    const assistantMessageId = 'msg_assistant_' + Date.now();

    const newUserMessage: ChatMessageType = {
      id: userMessageId,
      role: 'user',
      content: text,
      timestamp: Date.now(),
      attachments,
    };

    const newAssistantMessage: ChatMessageType = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      mode: currentThread.mode,
      isStreaming: true,
    };

    // Append user & assistant placeholder to active thread state
    const updatedMessages = [...currentThread.messages, newUserMessage, newAssistantMessage];

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          // If title is default "New Conversation", auto-generate title from prompt
          let newTitle = t.title;
          if (t.title === 'New Conversation' || t.title === 'Welcome to NovaMind') {
            newTitle = text.length > 30 ? text.slice(0, 30) + '...' : text || 'File Query';
          }
          return {
            ...t,
            title: newTitle,
            messages: updatedMessages,
            updatedAt: Date.now(),
          };
        }
        return t;
      })
    );

    setIsGenerating(true);
    scrollToBottom();

    // Prepare stream request payload
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.slice(0, -1), // previous history including new user message
          mode: currentThread.mode,
          language: settings.language,
          useWebSearch: currentThread.useWebSearch,
          thinkingLevel: settings.thinkingLevel,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error('Server returned error: ' + response.statusText);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';
      let groundingSources: any[] = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunkStr = decoder.decode(value, { stream: true });
        const lines = chunkStr.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') break;

            try {
              const data = JSON.parse(dataStr);
              if (data.text) {
                accumulatedText += data.text;
              }
              if (data.groundingSources) {
                groundingSources = data.groundingSources;
              }
              if (data.error) {
                accumulatedText += `\n\n*(Error: ${data.error})*`;
              }

              // Update assistant message live
              setThreads((prev) =>
                prev.map((t) => {
                  if (t.id === activeThreadId) {
                    return {
                      ...t,
                      messages: t.messages.map((m) =>
                        m.id === assistantMessageId
                          ? {
                              ...m,
                              content: accumulatedText,
                              groundingSources: groundingSources.length > 0 ? groundingSources : m.groundingSources,
                              isStreaming: true,
                            }
                          : m
                      ),
                    };
                  }
                  return t;
                })
              );

              scrollToBottom(false);
            } catch {
              // chunk parse fallback
            }
          }
        }
      }

      // Mark streaming complete
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id === activeThreadId) {
            return {
              ...t,
              messages: t.messages.map((m) =>
                m.id === assistantMessageId ? { ...m, isStreaming: false } : m
              ),
              updatedAt: Date.now(),
            };
          }
          return t;
        })
      );

      // Speak response if autoSpeak is enabled or voice modal is open
      if ((settings.autoSpeak || isVoiceModalOpen) && accumulatedText) {
        handleSpeakMessage(accumulatedText, assistantMessageId);
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Streaming failure:', err);
        setThreads((prev) =>
          prev.map((t) => {
            if (t.id === activeThreadId) {
              return {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === assistantMessageId
                    ? {
                        ...m,
                        content: m.content || 'An error occurred while connecting to NovaMind AI. Please try again.',
                        isStreaming: false,
                        error: err.message,
                      }
                    : m
                ),
              };
            }
            return t;
          })
        );
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);

    // Mark active streaming message as stopped
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            messages: t.messages.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
          };
        }
        return t;
      })
    );
  };

  // Message Actions
  const handleRegenerate = () => {
    if (isGenerating || currentThread.messages.length < 2) return;

    // Remove last assistant message and resend last user message
    const lastUserMsg = [...currentThread.messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id === activeThreadId) {
            return {
              ...t,
              messages: t.messages.filter((m) => m.id !== currentThread.messages[currentThread.messages.length - 1].id),
            };
          }
          return t;
        })
      );
      handleSendMessage(lastUserMsg.content, lastUserMsg.attachments);
    }
  };

  const handleEditUserMessage = (id: string, newContent: string) => {
    const msgIndex = currentThread.messages.findIndex((m) => m.id === id);
    if (msgIndex === -1) return;

    // Truncate messages after this message and send edit
    const updated = currentThread.messages.slice(0, msgIndex);
    setThreads((prev) =>
      prev.map((t) => (t.id === activeThreadId ? { ...t, messages: updated } : t))
    );

    handleSendMessage(newContent);
  };

  const handleDeleteMessage = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            messages: t.messages.filter((m) => m.id !== id),
            updatedAt: Date.now(),
          };
        }
        return t;
      })
    );
  };

  const handleReaction = (id: string, reaction: 'like' | 'dislike') => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            messages: t.messages.map((m) =>
              m.id === id ? { ...m, reaction: m.reaction === reaction ? null : reaction } : m
            ),
          };
        }
        return t;
      })
    );
  };

  // Voice Speech Player Actions
  const handleSpeakMessage = (text: string, msgId?: string) => {
    if (msgId) setSpeakingMessageId(msgId);
    setIsSpeakingPaused(false);

    voicePlayerRef.current.speakText(
      text,
      settings.voiceName,
      settings.speechRate,
      settings.speechPitch,
      () => {
        setSpeakingMessageId(null);
        setIsSpeakingPaused(false);
      },
      (err) => {
        console.warn('Speech playback error:', err);
        setSpeakingMessageId(null);
      }
    );
  };

  const handleStopSpeak = () => {
    voicePlayerRef.current.stop();
    setSpeakingMessageId(null);
    setIsSpeakingPaused(false);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleExplainCode = (code: string) => {
    handleSendMessage(`Explain this code snippet in detail, highlighting logic, edge cases, and performance:\n\n\`\`\`\n${code}\n\`\`\``);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans antialiased">
      {/* Sidebar Drawer */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThread}
        onNewChat={handleNewChat}
        onDeleteThread={handleDeleteThread}
        onRenameThread={handleRenameThread}
        onToggleFavorite={handleToggleFavorite}
        onOpenKeyboardShortcuts={() => setIsShortcutsOpen(true)}
      />

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative bg-zinc-950">
        {/* Header */}
        <Header
          currentThread={currentThread}
          threads={threads}
          onSelectThread={handleSelectThread}
          onNewChat={handleNewChat}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenVoiceAssistant={() => setIsVoiceModalOpen(true)}
          onOpenEducationStudio={() => setIsEducationOpen(true)}
          onOpenShareModal={() => setIsShareOpen(true)}
          onClearThread={handleClearCurrentThread}
          onUpdateThreadMode={handleUpdateThreadMode}
          onToggleWebSearch={handleToggleWebSearch}
          settings={settings}
        />

        {/* Scrollable Message List */}
        <main
          ref={chatScrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pb-6"
        >
          {currentThread.messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onCopy={handleCopyText}
              onEdit={handleEditUserMessage}
              onDelete={handleDeleteMessage}
              onRegenerate={handleRegenerate}
              onReaction={handleReaction}
              onSpeak={(text) => handleSpeakMessage(text, msg.id)}
              onStopSpeak={handleStopSpeak}
              isSpeakingThisMessage={speakingMessageId === msg.id}
              isSpeakingPaused={isSpeakingPaused}
              onExplainCode={handleExplainCode}
              fontSize={settings.fontSize}
            />
          ))}
        </main>

        {/* Scroll to Bottom Floating Button */}
        {showScrollBottom && (
          <button
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-24 right-6 z-30 p-2.5 rounded-full bg-zinc-800/90 border border-zinc-700 text-cyan-400 hover:text-white shadow-xl hover:scale-110 transition-all"
            title="Scroll to latest messages"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        )}

        {/* Bottom Input Area */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isGenerating={isGenerating}
          onStopGeneration={handleStopGeneration}
          mode={currentThread.mode}
          useWebSearch={currentThread.useWebSearch || false}
          onToggleWebSearch={handleToggleWebSearch}
        />
      </div>

      {/* MODALS */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        onClearAllData={() => {
          localStorage.clear();
          const fresh = [createNewThread()];
          setThreads(fresh);
          setActiveThreadId(fresh[0].id);
        }}
      />

      <EducationalStudioModal
        isOpen={isEducationOpen}
        onClose={() => setIsEducationOpen(false)}
        onSendPromptToChat={(prompt) => handleSendMessage(prompt)}
      />

      <VoiceAssistantModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSendVoiceMessage={(transcript) => handleSendMessage(transcript)}
        isAiSpeaking={speakingMessageId !== null}
        onStopAiSpeaking={handleStopSpeak}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        thread={currentThread}
      />
    </div>
  );
}
