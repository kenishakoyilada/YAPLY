import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Square,
  Volume2,
  VolumeX,
  RotateCcw,
  Send,
  AlertCircle,
  Loader2,
  MessageSquare,
  Sparkles,
  Play,
  Trash2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Waveform, type WaveState } from '../components/Waveform';
import { ContextSensePanel } from '../components/ContextSensePanel';
import { useApp } from '../context/AppContext';
import { DEMO_SCENARIOS, LANGUAGES, getLanguage } from '../lib/constants';
import { api } from '../lib/api';
import {
  getSpeechRecognitionCtor,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
  hasVoiceForLanguage,
  type SpeechRecognitionLike,
} from '../lib/speech';
import type { ChatMessage, ContextSenseState, LanguageCode } from '../types';

export const VoiceStudioPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    health,
    activeConversationId,
    setActiveConversationId,
    pendingLanguage,
    setPendingLanguage,
  } = useApp();

  const [language, setLanguage] = useState<LanguageCode>(
    pendingLanguage || settings.preferredLanguage
  );
  const [phase, setPhase] = useState<WaveState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [contextState, setContextState] = useState<ContextSenseState | null>(null);
  const [responseTimeMs, setResponseTimeMs] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [recordingConsentNotice, setRecordingConsentNotice] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const conversationIdRef = useRef<string | null>(activeConversationId);
  const finalBufferRef = useRef('');

  const sttSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    if (pendingLanguage) {
      setLanguage(pendingLanguage);
      setPendingLanguage(null);
    }
  }, [pendingLanguage, setPendingLanguage]);

  // Load existing conversation if opened from History
  useEffect(() => {
    if (!activeConversationId) return;
    conversationIdRef.current = activeConversationId;
    api
      .conversation(activeConversationId)
      .then((res) => {
        setMessages(res.conversation.messages);
        setContextState(res.conversation.contextState);
        setLanguage((res.conversation.language as LanguageCode) || settings.preferredLanguage);
      })
      .catch(() => {
        // Ignore if deleted
      });
  }, [activeConversationId, settings.preferredLanguage]);

  // Clean up mic & speech synthesis on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');

  const sendUtterance = async (textToSend: string, mode: 'voice' | 'text' = 'voice') => {
    const clean = textToSend.trim();
    if (!clean) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setPhase('processing');

    try {
      const res = await api.chat({
        conversationId: conversationIdRef.current,
        message: clean,
        language,
        mode,
        simpleMode: settings.simpleLanguage,
        autoDetect: settings.autoDetectLanguage,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        contextState,
      });

      conversationIdRef.current = res.conversationId;
      setActiveConversationId(res.conversationId);
      setMessages(res.conversation.messages);
      setContextState(res.contextSense);
      setResponseTimeMs(res.responseTimeMs);
      setTranscript('');
      setInterimTranscript('');

      if (res.contextSense.effectiveLanguage && res.contextSense.effectiveLanguage !== language) {
        setLanguage(res.contextSense.effectiveLanguage as LanguageCode);
      }
      if (res.warning) {
        setInfoMsg(res.warning);
      }

      const replyText = res.assistantMessage.text;
      const replyLang = res.assistantMessage.language || language;

      if (!muted && settings.autoSpeakReplies && ttsSupported) {
        if (!hasVoiceForLanguage(replyLang)) {
          setInfoMsg(
            `No native ${getLanguage(replyLang).name} TTS voice installed in this browser; playing best available voice fallback.`
          );
        }
        speakText(replyText, replyLang, {
          onStart: () => setPhase('speaking'),
          onEnd: () => setPhase('idle'),
          onError: (msg) => {
            setInfoMsg(msg);
            setPhase('idle');
          },
        });
      } else {
        setPhase('idle');
      }
    } catch (err) {
      setPhase('idle');
      setErrorMsg(
        err instanceof Error
          ? `${err.message}. Check that the YAPLY backend server is running.`
          : 'Failed to reach YAPLY server.'
      );
    }
  };

  const stopListening = (submitAfter = true) => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    const pendingText = (finalBufferRef.current || transcript || interimTranscript).trim();
    finalBufferRef.current = '';
    if (submitAfter && pendingText) {
      void sendUtterance(pendingText, 'voice');
    } else if (phase === 'listening') {
      setPhase('idle');
    }
  };

  const startListening = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    stopSpeaking();

    if (!sttSupported) {
      setErrorMsg(
        'Your browser does not support Web Speech recognition. Please use the text input below or try Chrome/Edge.'
      );
      return;
    }

    // Explicitly request microphone permission first for clear error states
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
      setRecordingConsentNotice(true);
    } catch {
      setErrorMsg(
        'Microphone permission was denied or no microphone was found. You can still type your message below.'
      );
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    finalBufferRef.current = '';
    setTranscript('');
    setInterimTranscript('');

    const recognition = new Ctor();
    recognition.lang = getLanguage(language).bcp47;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const piece = result[0]?.transcript || '';
        if (result.isFinal) finalChunk += piece;
        else interimChunk += piece;
      }
      if (finalChunk) {
        finalBufferRef.current = `${finalBufferRef.current} ${finalChunk}`.trim();
        setTranscript(finalBufferRef.current);
      }
      setInterimTranscript(interimChunk);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setErrorMsg('Microphone permission denied. Please allow access in your browser settings.');
      } else if (event.error === 'no-speech') {
        setInfoMsg('No speech was detected. Tap the microphone and try again.');
      } else if (event.error !== 'aborted') {
        setErrorMsg(`Speech recognition error: ${event.error}`);
      }
      setPhase('idle');
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      const captured = finalBufferRef.current.trim();
      finalBufferRef.current = '';
      if (captured) {
        void sendUtterance(captured, 'voice');
      } else {
        setPhase((prev) => (prev === 'listening' ? 'idle' : prev));
      }
    };

    recognitionRef.current = recognition;
    setPhase('listening');
    try {
      recognition.start();
    } catch {
      setErrorMsg('Could not start speech recognition. Please try again.');
      setPhase('idle');
    }
  };

  const handleMicToggle = () => {
    if (phase === 'listening') {
      stopListening(true);
    } else if (phase === 'speaking') {
      stopSpeaking();
      setPhase('idle');
    } else {
      void startListening();
    }
  };

  const handleReplay = () => {
    if (!lastAssistantMsg) return;
    if (!ttsSupported) {
      setErrorMsg('Speech synthesis is unavailable in this browser.');
      return;
    }
    speakText(lastAssistantMsg.text, lastAssistantMsg.language || language, {
      onStart: () => setPhase('speaking'),
      onEnd: () => setPhase('idle'),
      onError: (m) => setInfoMsg(m),
    });
  };

  const handleNewSession = () => {
    stopSpeaking();
    stopListening(false);
    conversationIdRef.current = null;
    setActiveConversationId(null);
    setMessages([]);
    setContextState(null);
    setTranscript('');
    setInterimTranscript('');
    setResponseTimeMs(null);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleRunScenario = async (scenarioId: string) => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    handleNewSession();
    setLanguage(scenario.language);
    setInfoMsg(`Running Demo Scenario: ${scenario.title}`);

    // Run turns sequentially so ContextSense builds genuine multi-turn state
    let runningConvId: string | null = null;
    let runningContext: ContextSenseState | null = null;
    let runningMessages: ChatMessage[] = [];

    for (const turn of scenario.turns) {
      setPhase('processing');
      try {
        const res = await api.chat({
          conversationId: runningConvId,
          message: turn,
          language: scenario.language,
          mode: 'voice',
          simpleMode: settings.simpleLanguage,
          autoDetect: true,
          history: runningMessages.map((m) => ({ role: m.role, text: m.text })),
          contextState: runningContext,
        });
        runningConvId = res.conversationId;
        runningContext = res.contextSense;
        runningMessages = res.conversation.messages;
        conversationIdRef.current = res.conversationId;
        setActiveConversationId(res.conversationId);
        setMessages(runningMessages);
        setContextState(runningContext);
        setResponseTimeMs(res.responseTimeMs);
        setLanguage((res.contextSense.effectiveLanguage as LanguageCode) || scenario.language);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Scenario failed.');
        break;
      }
    }
    setPhase('idle');
  };

  const statusMeta = {
    idle: { label: 'Ready to listen', color: 'text-yaply-muted', dot: 'bg-zinc-400' },
    listening: { label: 'Listening… Speak naturally', color: 'text-[#22D3EE]', dot: 'bg-[#22D3EE] animate-pulse' },
    processing: { label: 'Processing with ContextSense…', color: 'text-purple-300', dot: 'bg-[#A855F7] animate-ping' },
    speaking: { label: 'Speaking AI response…', color: 'text-emerald-300', dot: 'bg-emerald-400 animate-pulse' },
  }[phase];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            AI Voice Studio
            <span className="rounded-full bg-[#A855F7]/20 border border-[#A855F7]/35 px-2.5 py-0.5 text-xs font-medium text-purple-200">
              {health?.aiMode === 'live' ? `Live AI` : 'Demo Mode'}
            </span>
          </h1>
          <p className="mt-1 text-sm text-yaply-muted">
            Tap the microphone to speak, switch languages mid-conversation, or type below as a fallback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="voice-lang" className="sr-only">
            Select conversation language
          </label>
          <select
            id="voice-lang"
            value={language}
            onChange={(e) => {
              const next = e.target.value as LanguageCode;
              setLanguage(next);
              updateSettings({ preferredLanguage: next });
            }}
            className="rounded-xl bg-[#12121D] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#A855F7] focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>

          <Link to="/chat" className="btn-secondary py-2 px-3.5 text-xs sm:text-sm">
            <MessageSquare className="h-4 w-4" />
            Switch to Text
          </Link>

          <button
            type="button"
            onClick={handleNewSession}
            className="btn-secondary py-2 px-3.5 text-xs sm:text-sm"
            title="Start fresh conversation"
          >
            <Trash2 className="h-4 w-4" />
            New Session
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Central Voice Console */}
        <div className="lg:col-span-8 space-y-5">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center relative overflow-hidden">
            {/* Status pill */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3.5 py-1.5 text-xs mb-6">
              <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} />
              <span className={statusMeta.color}>{statusMeta.label}</span>
              {recordingConsentNotice && phase === 'listening' && (
                <span className="ml-1 text-rose-300 font-medium">• MIC ACTIVE</span>
              )}
            </div>

            {/* Waveform */}
            <div className="w-full max-w-md mb-6">
              <Waveform state={phase} bars={32} height={82} />
            </div>

            {/* Central Microphone Button */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={handleMicToggle}
              disabled={phase === 'processing'}
              aria-label={phase === 'listening' ? 'Stop listening and send' : 'Start voice input'}
              className={`relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#22D3EE] ${
                phase === 'listening'
                  ? 'bg-gradient-to-br from-[#22D3EE] to-[#7C3AED] shadow-glow-cyan'
                  : phase === 'speaking'
                    ? 'bg-gradient-to-br from-emerald-500 to-[#7C3AED] shadow-glow'
                    : 'bg-gradient-to-br from-[#A855F7] to-[#7C3AED] shadow-glow hover:brightness-110'
              }`}
            >
              {phase === 'processing' ? (
                <Loader2 className="h-10 w-10 text-white animate-spin" />
              ) : phase === 'listening' ? (
                <Square className="h-8 w-8 text-white fill-white" />
              ) : phase === 'speaking' ? (
                <Volume2 className="h-10 w-10 text-white" />
              ) : (
                <Mic className="h-10 w-10 text-white" />
              )}
            </motion.button>

            <p className="mt-4 text-xs text-yaply-muted">
              {phase === 'listening'
                ? 'Tap to stop & send'
                : phase === 'speaking'
                  ? 'Tap to interrupt playback'
                  : 'Tap microphone to start talking (audio is never stored)'}
            </p>

            {/* Controls bar */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => (phase === 'listening' ? stopListening(false) : void startListening())}
                className="btn-secondary py-2 px-3.5 text-xs"
              >
                {phase === 'listening' ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {phase === 'listening' ? 'Cancel Mic' : 'Start Mic'}
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setPhase((prev) => (prev === 'speaking' ? 'idle' : prev));
                }}
                disabled={phase !== 'speaking'}
                className="btn-secondary py-2 px-3.5 text-xs disabled:opacity-40"
              >
                <Square className="h-3.5 w-3.5" />
                Stop Audio
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  if (next) stopSpeaking();
                }}
                className="btn-secondary py-2 px-3.5 text-xs"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-300" /> : <Volume2 className="h-3.5 w-3.5 text-[#22D3EE]" />}
                {muted ? 'Muted' : 'Audio On'}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                disabled={!lastAssistantMsg}
                className="btn-secondary py-2 px-3.5 text-xs disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Last
              </button>
            </div>

            {/* Live Transcription / Captions */}
            {settings.captionsEnabled && (transcript || interimTranscript) && (
              <div className="mt-6 w-full rounded-2xl bg-[#0B0B12]/90 border border-[#22D3EE]/30 p-4 text-left">
                <div className="text-[11px] uppercase tracking-wider text-[#22D3EE] mb-1">
                  Live Transcription
                </div>
                <p className="text-sm sm:text-base text-white">
                  {transcript} <span className="text-yaply-muted italic">{interimTranscript}</span>
                </p>
              </div>
            )}

            {/* Capability / Error messages */}
            {!sttSupported && (
              <div className="mt-4 w-full rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex items-center gap-2 text-left">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Browser Speech Recognition is unavailable here. Use the text fallback below or open in Chrome/Edge.
              </div>
            )}
            {errorMsg && (
              <div className="mt-4 w-full rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200 flex items-center gap-2 text-left">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="mt-4 w-full rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-4 py-2.5 text-xs text-[#bae6fd] flex items-center gap-2 text-left">
                <Sparkles className="h-4 w-4 shrink-0" />
                {infoMsg}
              </div>
            )}

            {/* Text Fallback Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!textInput.trim()) return;
                const val = textInput;
                setTextInput('');
                void sendUtterance(val, 'text');
              }}
              className="mt-6 w-full flex items-center gap-2"
            >
              <label htmlFor="voice-fallback-input" className="sr-only">
                Type a message instead of speaking
              </label>
              <input
                id="voice-fallback-input"
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={`Type in ${getLanguage(language).name} or any language (fallback input)…`}
                className="flex-1 rounded-xl bg-[#0B0B12] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#A855F7] focus:outline-none focus:ring-1 focus:ring-[#A855F7]"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || phase === 'processing'}
                className="btn-primary py-3 px-4"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Conversation Transcript Feed */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-white">AI Response &amp; Transcript</h2>
              <span className="text-xs text-yaply-muted">{messages.length} message(s)</span>
            </div>

            {messages.length === 0 ? (
              <p className="text-sm text-yaply-muted py-6 text-center">
                No conversation yet. Speak with the mic, type below, or launch a Demo Scenario on the right.
              </p>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl p-3.5 text-sm ${
                      msg.role === 'user'
                        ? 'ml-auto max-w-[85%] bg-white/[0.06] border border-white/10'
                        : 'mr-auto max-w-[90%] bg-[#A855F7]/15 border border-[#A855F7]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[11px] mb-1">
                      <span className={msg.role === 'user' ? 'text-[#22D3EE]' : 'text-purple-200'}>
                        {msg.role === 'user' ? 'You' : 'YAPLY'} • {getLanguage(msg.language).name}
                        {msg.source === 'demo' ? ' • Demo' : ''}
                      </span>
                      {msg.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() =>
                            speakText(msg.text, msg.language, {
                              onStart: () => setPhase('speaking'),
                              onEnd: () => setPhase('idle'),
                            })
                          }
                          className="text-yaply-muted hover:text-white transition"
                          aria-label="Play AI response"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-white leading-relaxed">{msg.text}</p>
                    {settings.captionsEnabled && msg.translation && (
                      <p className="mt-1.5 text-xs text-yaply-muted border-t border-white/10 pt-1.5">
                        Meaning: {msg.translation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: ContextSense + Demo Scenarios */}
        <div className="lg:col-span-4 space-y-5">
          <ContextSensePanel context={contextState} responseTimeMs={responseTimeMs} />

          <div className="glass-card rounded-2xl p-5">
            <h3 className="font-display text-sm font-semibold text-white mb-1">Interactive Demo Scenarios</h3>
            <p className="text-xs text-yaply-muted mb-4">
              Run guided multi-turn demonstrations powered by ContextSense.
            </p>
            <div className="space-y-2.5">
              {DEMO_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => void handleRunScenario(sc.id)}
                  disabled={phase === 'processing'}
                  className="w-full text-left rounded-xl bg-[#0B0B12]/80 border border-white/10 p-3 hover:border-[#A855F7]/45 hover:bg-[#A855F7]/10 transition group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#22D3EE]">{sc.badge}</span>
                    <Play className="h-3.5 w-3.5 text-yaply-muted group-hover:text-white transition" />
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">{sc.title}</div>
                  <div className="mt-0.5 text-xs text-yaply-muted leading-snug">{sc.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
