import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  Copy,
  Check,
  Volume2,
  Mic,
  Plus,
  Trash2,
  Star,
  AlertCircle,
} from 'lucide-react';
import { ContextSensePanel } from '../components/ContextSensePanel';
import { useApp } from '../context/AppContext';
import { LANGUAGES, SUGGESTED_PROMPTS, getLanguage } from '../lib/constants';
import { api } from '../lib/api';
import { speakText, stopSpeaking } from '../lib/speech';
import type { ChatMessage, ContextSenseState, LanguageCode } from '../types';

export const ChatPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    activeConversationId,
    setActiveConversationId,
  } = useApp();

  const [language, setLanguage] = useState<LanguageCode>(settings.preferredLanguage);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [contextState, setContextState] = useState<ContextSenseState | null>(null);
  const [responseTimeMs, setResponseTimeMs] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeConversationId) return;
    api
      .conversation(activeConversationId)
      .then((res) => {
        setMessages(res.conversation.messages);
        setContextState(res.conversation.contextState);
        setLanguage((res.conversation.language as LanguageCode) || settings.preferredLanguage);
        setRating(res.conversation.feedback);
      })
      .catch(() => {
        // Ignore missing
      });
  }, [activeConversationId, settings.preferredLanguage]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;
    setErrorMsg(null);
    setInfoMsg(null);
    if (!rawText) setInput('');
    setLoading(true);

    try {
      const res = await api.chat({
        conversationId: activeConversationId,
        message: text,
        language,
        mode: 'text',
        simpleMode: settings.simpleLanguage,
        autoDetect: settings.autoDetectLanguage,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        contextState,
      });

      setActiveConversationId(res.conversationId);
      setMessages(res.conversation.messages);
      setContextState(res.contextSense);
      setResponseTimeMs(res.responseTimeMs);
      if (res.warning) setInfoMsg(res.warning);

      if (res.contextSense.effectiveLanguage && res.contextSense.effectiveLanguage !== language) {
        setLanguage(res.contextSense.effectiveLanguage as LanguageCode);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleNewChat = () => {
    stopSpeaking();
    setActiveConversationId(null);
    setMessages([]);
    setContextState(null);
    setResponseTimeMs(null);
    setRating(null);
    setErrorMsg(null);
  };

  const handleRate = async (stars: number) => {
    if (!activeConversationId) return;
    setRating(stars);
    try {
      await api.feedback(activeConversationId, stars);
    } catch {
      // Ignore rating error
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">AI Text Chat</h1>
          <p className="mt-1 text-sm text-yaply-muted">
            Smart multi-turn messaging powered by ContextSense memory and instant voice playback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Chat language"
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

          <Link to="/voice" className="btn-secondary py-2 px-3.5 text-xs sm:text-sm">
            <Mic className="h-4 w-4 text-[#22D3EE]" />
            Voice Mode
          </Link>

          <button type="button" onClick={handleNewChat} className="btn-secondary py-2 px-3.5 text-xs sm:text-sm">
            <Plus className="h-4 w-4" />
            New Chat
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chat window */}
        <div className="lg:col-span-8 glass-panel rounded-3xl flex flex-col h-[640px] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="text-xs text-yaply-muted">
              Active language: <span className="text-white font-medium">{getLanguage(language).name}</span>
              {settings.simpleLanguage && (
                <span className="ml-2 rounded-full bg-[#22D3EE]/15 px-2 py-0.5 text-[10px] text-[#22D3EE]">
                  Simple Mode
                </span>
              )}
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex items-center gap-1 text-xs text-yaply-muted hover:text-white transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <h2 className="font-display text-xl font-semibold text-white">
                  Start a context-aware conversation
                </h2>
                <p className="mt-2 text-sm text-yaply-muted max-w-md">
                  Try asking to book an appointment, submit a complaint, or switch languages mid-chat.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-xl">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => void handleSend(p)}
                      className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-zinc-200 hover:border-[#A855F7]/45 hover:bg-[#A855F7]/15 transition"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'bg-[#7C3AED]/30 border border-[#A855F7]/40 text-white'
                        : 'bg-[#161624] border border-white/10 text-zinc-100'
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    {settings.captionsEnabled && msg.translation && (
                      <p className="mt-2 pt-2 border-t border-white/10 text-xs text-yaply-muted">
                        Meaning: {msg.translation}
                      </p>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2.5 px-1 text-[11px] text-zinc-500">
                    <span>
                      {getLanguage(msg.language).name} •{' '}
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {msg.role === 'assistant' && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 hover:text-white transition"
                          aria-label="Copy response"
                        >
                          {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          {copiedId === msg.id ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => speakText(msg.text, msg.language)}
                          className="inline-flex items-center gap-1 hover:text-[#22D3EE] transition"
                          aria-label="Play voice response"
                        >
                          <Volume2 className="h-3 w-3" />
                          Listen
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-yaply-muted">
                <span className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#A855F7] animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-[#A855F7] animate-bounce [animation-delay:0.15s]" />
                  <span className="h-2 w-2 rounded-full bg-[#22D3EE] animate-bounce [animation-delay:0.3s]" />
                </span>
                YAPLY is thinking…
              </div>
            )}
            <div ref={endRef} />
          </div>

          {infoMsg && (
            <div className="mx-5 mb-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {infoMsg}
            </div>
          )}

          {errorMsg && (
            <div className="mx-5 mb-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="border-t border-white/10 p-4 flex items-center gap-2.5 bg-[#0B0B12]/70"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message YAPLY in ${getLanguage(language).name} or any language…`}
              className="flex-1 rounded-xl bg-[#12121D] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#A855F7] focus:outline-none focus:ring-1 focus:ring-[#A855F7]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="btn-primary py-3 px-4"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Right column */}
        <div className="lg:col-span-4 space-y-5">
          <ContextSensePanel context={contextState} responseTimeMs={responseTimeMs} />

          {activeConversationId && (
            <div className="glass-card rounded-2xl p-5">
              <h3 className="font-display text-sm font-semibold text-white">Rate this conversation</h3>
              <p className="text-xs text-yaply-muted mt-1">
                Feedback updates the live Insights Dashboard.
              </p>
              <div className="mt-3 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => void handleRate(star)}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition"
                    aria-label={`Rate ${star} out of 5`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        rating && star <= rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-zinc-600'
                      }`}
                    />
                  </button>
                ))}
                {rating && <span className="ml-2 text-xs text-amber-300">{rating}/5 saved</span>}
              </div>
            </div>
          )}

          <div className="glass-card rounded-2xl p-5">
            <h3 className="font-display text-sm font-semibold text-white mb-2">Try Multi-Turn Memory</h3>
            <p className="text-xs text-yaply-muted leading-relaxed">
              Send these three messages in order and watch ContextSense retain each detail:
            </p>
            <ol className="mt-3 space-y-2 text-xs text-zinc-200 list-decimal list-inside">
              <li>&ldquo;I need help booking an appointment.&rdquo;</li>
              <li>&ldquo;Dental.&rdquo;</li>
              <li>&ldquo;Tomorrow.&rdquo;</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
