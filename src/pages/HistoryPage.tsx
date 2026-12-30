import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Mic,
  MessageSquare,
  Trash2,
  ArrowUpRight,
  Clock,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../lib/api';
import { LANGUAGES, getLanguage } from '../lib/constants';
import { useApp } from '../context/AppContext';
import type { Conversation } from '../types';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveConversationId } = useApp();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [query, setQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const fetchList = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.conversations({
        q: query,
        language: languageFilter,
        mode: modeFilter,
      });
      setConversations(res.conversations);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchList();
  }, [languageFilter, modeFilter]);

  const handleOpen = (convo: Conversation, target: 'voice' | 'chat') => {
    setActiveConversationId(convo.id);
    navigate(target === 'voice' ? '/voice' : '/chat');
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete conversation.');
    }
  };

  const handleClearAll = async () => {
    try {
      await api.clearConversations();
      setConversations([]);
      setActiveConversationId(null);
      setConfirmClear(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to clear history.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Conversation History</h1>
          <p className="mt-1 text-sm text-yaply-muted">
            Search, filter, reopen, or delete previous voice and text sessions.
          </p>
        </div>
        {conversations.length > 0 && (
          <div>
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleClearAll()}
                  className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn-secondary py-2 px-3.5 text-xs text-rose-300 border-rose-500/30 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchList();
          }}
          className="relative flex-1"
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-yaply-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, summaries, or messages…"
            className="w-full rounded-xl bg-[#0B0B12] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#A855F7] focus:outline-none"
          />
        </form>

        <select
          aria-label="Filter by language"
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="rounded-xl bg-[#0B0B12] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
        >
          <option value="all">All Languages</option>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by mode"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="rounded-xl bg-[#0B0B12] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
        >
          <option value="all">Voice &amp; Text</option>
          <option value="voice">Voice Only</option>
          <option value="text">Text Only</option>
        </select>

        <button type="button" onClick={() => void fetchList()} className="btn-primary py-2.5 px-5 text-sm">
          Apply
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-yaply-muted">
          Loading conversation history…
        </div>
      ) : conversations.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-white">No conversations found</p>
          <p className="mt-1 text-sm text-yaply-muted">
            Start a new conversation in Voice Studio or AI Text Chat, or adjust your filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveConversationId(null);
              navigate('/voice');
            }}
            className="btn-primary mt-5"
          >
            Start Talking
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {conversations.map((c) => (
            <div key={c.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-base font-semibold text-white line-clamp-1">
                    {c.title}
                  </h2>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[11px] text-[#22D3EE]">
                    {c.mode === 'voice' ? <Mic className="h-3 w-3" /> : <MessageSquare className="h-3 w-3" />}
                    {c.mode}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-yaply-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(c.updatedAt).toLocaleString()}
                  </span>
                  <span>• {getLanguage(c.language).name}</span>
                  <span>• {c.messages.length} msgs</span>
                  {c.isDemo && (
                    <span className="rounded-md bg-[#22D3EE]/10 border border-[#22D3EE]/25 px-1.5 py-0.5 text-[#22D3EE]">
                      Demo
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 ${
                      c.status === 'resolved' ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {c.status === 'resolved' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertCircle className="h-3 w-3" />
                    )}
                    {c.status}
                  </span>
                </div>

                <p className="mt-3 text-xs text-yaply-muted leading-relaxed line-clamp-2">
                  {c.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpen(c, 'voice')}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    Open in Voice
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpen(c, 'chat')}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    Chat
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(c.id)}
                  className="rounded-lg p-1.5 text-yaply-muted hover:bg-rose-500/15 hover:text-rose-300 transition"
                  aria-label={`Delete conversation ${c.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
