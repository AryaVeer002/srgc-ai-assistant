import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../data/campusKnowledge';

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

const FEMALE_VOICE_HINTS = [
  'swara',
  'neerja',
  'heera',
  'veena',
  'lekha',
  'aditi',
  'kavya',
  'raveena',
  'priya',
  'kalpana',
  'google हिन्दी',
  'google hindi',
  'google uk english female',
  'female',
  'woman',
  'zira',
  'samantha',
  'karen',
  'moira',
  'tessa',
];

function pickBestVoice(voices: SpeechSynthesisVoice[], language: Language): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;
  const preferredLang = language === 'hi' ? 'hi-in' : 'en-in';

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    let score = 0;

    if (lang === preferredLang) score += 50;
    else if (language === 'hi' && lang.startsWith('hi')) score += 40;
    else if (language === 'en' && lang.startsWith('en-in')) score += 40;
    else if (language === 'en' && lang.startsWith('en')) score += 20;

    if (FEMALE_VOICE_HINTS.some((hint) => name.includes(hint))) {
      score += 35;
    }

    if (name.includes('natural') || name.includes('neural') || name.includes('google')) {
      score += 10;
    }

    return score;
  };

  return [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
}

interface UseSpeechOptions {
  language: Language;
  isMuted: boolean;
  onFinalTranscript: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
  onError?: (code: 'not-supported' | 'not-allowed' | 'no-speech' | 'generic') => void;
}

export function useSpeech({
  language,
  isMuted,
  onFinalTranscript,
  onInterimTranscript,
  onError,
}: UseSpeechOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechBeat, setSpeechBeat] = useState(0);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalCallbackRef = useRef(onFinalTranscript);
  const interimCallbackRef = useRef(onInterimTranscript);
  const errorCallbackRef = useRef(onError);
  const accumulatedRef = useRef('');
  const beatTimerRef = useRef<number | null>(null);

  useEffect(() => {
    finalCallbackRef.current = onFinalTranscript;
    interimCallbackRef.current = onInterimTranscript;
    errorCallbackRef.current = onError;
  }, [onFinalTranscript, onInterimTranscript, onError]);

  // Preload browser speech voices cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.getVoices();
    const handleVoicesChanged = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoicesChanged);
    };
  }, []);

  const clearBeatTimer = useCallback(() => {
    if (beatTimerRef.current !== null) {
      window.clearInterval(beatTimerRef.current);
      beatTimerRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    clearBeatTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeechBeat(0);
  }, [clearBeatTimer]);

  const speak = useCallback(
    (text: string, options?: { force?: boolean }) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      if (isMuted && !options?.force) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      clearBeatTimer();
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const preferredLang = language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.lang = preferredLang;
      utterance.rate = language === 'hi' ? 0.98 : 1.0;
      utterance.pitch = 1.04;

      const voices = window.speechSynthesis.getVoices();
      const chosen = pickBestVoice(voices, language);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeechBeat((prev) => prev + 1);
        // Gentle fallback cadence pulse for browsers that don't fire onboundary
        beatTimerRef.current = window.setInterval(() => {
          setSpeechBeat((prev) => prev + 1);
        }, 280);
      };

      utterance.onboundary = () => {
        setSpeechBeat((prev) => prev + 1);
      };

      utterance.onend = () => {
        clearBeatTimer();
        setIsSpeaking(false);
        setSpeechBeat(0);
      };

      utterance.onerror = () => {
        clearBeatTimer();
        setIsSpeaking(false);
        setSpeechBeat(0);
      };

      window.speechSynthesis.speak(utterance);
    },
    [isMuted, language, clearBeatTimer]
  );

  const stopListening = useCallback(() => {
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.stop();
      } catch {
        // Ignore stop calls when already stopped
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      errorCallbackRef.current?.('not-supported');
      return;
    }

    stopSpeaking();
    accumulatedRef.current = '';

    try {
      const recognition = new Ctor();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const chunk = result[0]?.transcript || '';
          if (result.isFinal) {
            finalText += chunk;
          } else {
            interim += chunk;
          }
        }
        const combined = (finalText || interim).trim();
        if (combined) {
          accumulatedRef.current = combined;
          interimCallbackRef.current?.(combined);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          errorCallbackRef.current?.('not-allowed');
        } else if (event.error === 'no-speech') {
          errorCallbackRef.current?.('no-speech');
        } else if (event.error !== 'aborted') {
          errorCallbackRef.current?.('generic');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
        const transcript = accumulatedRef.current.trim();
        accumulatedRef.current = '';
        if (transcript) {
          finalCallbackRef.current(transcript);
        }
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      errorCallbackRef.current?.('generic');
    }
  }, [language, stopSpeaking]);

  useEffect(() => {
    if (isMuted) {
      stopSpeaking();
    }
  }, [isMuted, stopSpeaking]);

  useEffect(() => {
    return () => {
      clearBeatTimer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore teardown abort error
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearBeatTimer]);

  const hasRecognitionSupport = getSpeechRecognitionCtor() !== null;

  return {
    isListening,
    isSpeaking,
    speechBeat,
    hasRecognitionSupport,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
