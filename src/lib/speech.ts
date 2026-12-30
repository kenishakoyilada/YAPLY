import { getLanguage } from './constants';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return Boolean(getSpeechRecognitionCtor());
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  langCode: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: (msg: string) => void }
): boolean {
  if (!isSpeechSynthesisSupported()) {
    callbacks?.onError?.('Speech synthesis is not supported in this browser.');
    return false;
  }

  stopSpeaking();
  const lang = getLanguage(langCode);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang.bcp47;
  utterance.rate = 0.98;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((v) => v.lang.toLowerCase() === lang.bcp47.toLowerCase());
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(langCode.toLowerCase()));
  if (exact) utterance.voice = exact;
  else if (prefix) utterance.voice = prefix;

  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = (ev) => {
    if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
      callbacks?.onError?.(`Voice playback warning: ${ev.error}`);
    }
    callbacks?.onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

export function hasVoiceForLanguage(langCode: string): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return true; // Voices load asynchronously in some browsers
  return voices.some((v) => v.lang.toLowerCase().startsWith(langCode.toLowerCase()));
}
