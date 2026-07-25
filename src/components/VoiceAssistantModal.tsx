import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, X, Sparkles, Radio, Square } from 'lucide-react';
import { VoiceRecognizer, isSpeechRecognitionSupported } from '../lib/speech';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendVoiceMessage: (text: string) => void;
  isAiSpeaking: boolean;
  onStopAiSpeaking: () => void;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  onSendVoiceMessage,
  isAiSpeaking,
  onStopAiSpeaking,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const voiceRecognizerRef = useRef<VoiceRecognizer | null>(null);

  useEffect(() => {
    if (isSpeechRecognitionSupported()) {
      voiceRecognizerRef.current = new VoiceRecognizer();
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      startListening();
    } else {
      stopListening();
    }
  }, [isOpen]);

  const startListening = () => {
    if (!voiceRecognizerRef.current) return;
    setIsListening(true);
    setLiveTranscript('');

    voiceRecognizerRef.current.start({
      onResult: (transcript, isFinal) => {
        setLiveTranscript(transcript);
        if (isFinal && transcript.trim().length > 0) {
          onSendVoiceMessage(transcript.trim());
          setLiveTranscript('');
        }
      },
      onError: (err) => {
        console.warn('Voice error:', err);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  };

  const stopListening = () => {
    if (voiceRecognizerRef.current) {
      voiceRecognizerRef.current.stop();
    }
    setIsListening(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-between p-6 sm:p-10 animate-in fade-in select-none">
      {/* Top Header */}
      <div className="w-full max-w-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Radio className="w-5 h-5 text-indigo-400 animate-pulse" />
          <span className="font-bold text-sm text-zinc-200">NovaMind Voice Assistant</span>
        </div>
        <button
          onClick={() => {
            stopListening();
            onStopAiSpeaking();
            onClose();
          }}
          className="p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900 border border-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Soundwave Visualizer */}
      <div className="flex flex-col items-center justify-center space-y-8 my-auto">
        <div className="relative flex items-center justify-center">
          {/* Animated Glow Rings */}
          <div
            className={`absolute w-44 h-44 rounded-full transition-all duration-500 ${
              isAiSpeaking
                ? 'bg-cyan-500/30 animate-ping'
                : isListening
                ? 'bg-indigo-500/30 animate-pulse'
                : 'bg-zinc-800/40'
            }`}
          />
          <div
            className={`absolute w-36 h-36 rounded-full transition-all duration-300 ${
              isAiSpeaking
                ? 'bg-cyan-500/40'
                : isListening
                ? 'bg-indigo-500/40 scale-110'
                : 'bg-zinc-800/60'
            }`}
          />

          {/* Core Orb Button */}
          <button
            onClick={() => {
              if (isListening) stopListening();
              else startListening();
            }}
            className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center shadow-2xl transition-all ${
              isAiSpeaking
                ? 'bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-cyan-500/50'
                : isListening
                ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-indigo-500/50 scale-105'
                : 'bg-zinc-900 border-2 border-zinc-700 hover:border-zinc-500'
            }`}
          >
            {isAiSpeaking ? (
              <Volume2 className="w-10 h-10 text-white animate-bounce" />
            ) : isListening ? (
              <Mic className="w-10 h-10 text-white animate-pulse" />
            ) : (
              <MicOff className="w-10 h-10 text-zinc-400" />
            )}
          </button>
        </div>

        {/* Status Text */}
        <div className="text-center space-y-2 max-w-md">
          <div className="text-base font-bold text-zinc-100 tracking-wide">
            {isAiSpeaking
              ? 'NovaMind is speaking...'
              : isListening
              ? 'Listening... Speak naturally'
              : 'Microphone paused. Tap orb to start'}
          </div>

          {liveTranscript && (
            <p className="text-sm font-medium text-indigo-300 italic bg-zinc-900/80 px-4 py-2 rounded-2xl border border-zinc-800">
              "{liveTranscript}"
            </p>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center gap-4">
        {isAiSpeaking && (
          <button
            onClick={onStopAiSpeaking}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all shadow-lg"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>Stop Speaking</span>
          </button>
        )}

        <button
          onClick={() => {
            stopListening();
            onStopAiSpeaking();
            onClose();
          }}
          className="px-6 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-bold text-xs transition-all"
        >
          Exit Voice Mode
        </button>
      </div>
    </div>
  );
};
