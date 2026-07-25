// Speech Recognition & TTS Utility for NovaMind AI

export interface SpeechRecognitionHandlers {
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

// Check Speech Recognition support
export function isSpeechRecognitionSupported(): boolean {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
}

// Speech Recognition Class
export class VoiceRecognizer {
  private recognition: any = null;
  private isListening: boolean = false;

  constructor() {
    if (isSpeechRecognitionSupported()) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
    }
  }

  public setLanguage(langCode: string) {
    if (this.recognition) {
      this.recognition.lang = langCode;
    }
  }

  public start(handlers: SpeechRecognitionHandlers) {
    if (!this.recognition) {
      handlers.onError('Speech recognition is not supported in this browser.');
      return;
    }

    if (this.isListening) {
      this.stop();
    }

    this.isListening = true;

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      handlers.onResult(finalTranscript || interimTranscript, Boolean(finalTranscript));
    };

    this.recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      if (event.error !== 'no-speech') {
        handlers.onError(event.error);
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      handlers.onEnd();
    };

    try {
      this.recognition.start();
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      this.isListening = false;
      handlers.onError(err.message || 'Speech recognition start error');
    }
  }

  public stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.isListening = false;
    }
  }
}

// Voice Audio Player Manager (Gemini TTS PCM + SpeechSynthesis fallback)
export class VoicePlayer {
  private currentAudioCtx: AudioContext | null = null;
  private currentSourceNode: AudioBufferSourceNode | null = null;
  private synthUtterance: SpeechSynthesisUtterance | null = null;

  public isPlaying: boolean = false;
  public isPaused: boolean = false;
  private lastSpokenText: string = '';
  private lastVoiceName: string = 'Kore';

  public async speakText(
    text: string,
    voiceName: string = 'Kore',
    rate: number = 1.0,
    pitch: number = 1.0,
    onEnd?: () => void,
    onError?: (err: string) => void
  ) {
    this.stop();

    if (!text || text.trim().length === 0) return;

    // Clean markdown formatting for clear speech output
    const cleanText = text
      .replace(/```[\s\S]*?```/g, 'Code block omitted for brevity.')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_#~]/g, '')
      .replace(/\n+/g, ' ')
      .trim();

    this.lastSpokenText = cleanText;
    this.lastVoiceName = voiceName;
    this.isPlaying = true;
    this.isPaused = false;

    try {
      // Try Gemini Server-Side TTS endpoint first
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, voiceName }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.audio) {
          await this.playPcmAudio(data.audio, onEnd);
          return;
        }
      }
    } catch (err) {
      console.warn('Gemini TTS endpoint unavailable, falling back to Web SpeechSynthesis', err);
    }

    // Fallback: Web SpeechSynthesis
    this.speakWithSpeechSynthesis(cleanText, rate, pitch, onEnd, onError);
  }

  private async playPcmAudio(base64Audio: string, onEnd?: () => void) {
    try {
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Convert 16-bit PCM little endian (24000Hz) to AudioBuffer
      const sampleRate = 24000;
      const int16Array = new Int16Array(bytes.buffer);
      const float32Array = new Float32Array(int16Array.length);

      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.currentAudioCtx = new AudioCtx({ sampleRate });

      const audioBuffer = this.currentAudioCtx.createBuffer(1, float32Array.length, sampleRate);
      audioBuffer.getChannelData(0).set(float32Array);

      this.currentSourceNode = this.currentAudioCtx.createBufferSource();
      this.currentSourceNode.buffer = audioBuffer;
      this.currentSourceNode.connect(this.currentAudioCtx.destination);

      this.currentSourceNode.onended = () => {
        this.isPlaying = false;
        this.isPaused = false;
        if (onEnd) onEnd();
      };

      this.currentSourceNode.start(0);
    } catch (err) {
      console.error('PCM playback error:', err);
      this.isPlaying = false;
      if (onEnd) onEnd();
    }
  }

  private speakWithSpeechSynthesis(
    cleanText: string,
    rate: number,
    pitch: number,
    onEnd?: () => void,
    onError?: (err: string) => void
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.isPlaying = false;
      if (onError) onError('Speech synthesis not supported');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = rate || 1.0;
    utterance.pitch = pitch || 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const preferred = voices.find((v) => v.lang.startsWith('en') && v.name.includes('Natural')) || voices[0];
      utterance.voice = preferred;
    }

    utterance.onend = () => {
      this.isPlaying = false;
      this.isPaused = false;
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.error('SpeechSynthesis error:', e);
      this.isPlaying = false;
      this.isPaused = false;
      if (onError) onError('Speech error');
    };

    this.synthUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  public pause() {
    if (this.currentAudioCtx && this.currentAudioCtx.state === 'running') {
      this.currentAudioCtx.suspend();
      this.isPaused = true;
    } else if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.pause();
      this.isPaused = true;
    }
  }

  public resume() {
    if (this.currentAudioCtx && this.currentAudioCtx.state === 'suspended') {
      this.currentAudioCtx.resume();
      this.isPaused = false;
    } else if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.resume();
      this.isPaused = false;
    }
  }

  public stop() {
    if (this.currentSourceNode) {
      try {
        this.currentSourceNode.stop();
      } catch {}
      this.currentSourceNode = null;
    }

    if (this.currentAudioCtx) {
      try {
        this.currentAudioCtx.close();
      } catch {}
      this.currentAudioCtx = null;
    }

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    this.isPlaying = false;
    this.isPaused = false;
  }

  public replay(onEnd?: () => void) {
    if (this.lastSpokenText) {
      this.speakText(this.lastSpokenText, this.lastVoiceName, 1.0, 1.0, onEnd);
    }
  }
}
