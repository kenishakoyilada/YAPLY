import React, { useState } from 'react';
import {
  Accessibility,
  Languages,
  ShieldCheck,
  RotateCcw,
  Trash2,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../lib/constants';
import { api } from '../lib/api';
import type { LanguageCode, TextScale } from '../types';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetSettings, user, setAuthModalOpen, logout, setActiveConversationId } = useApp();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleClearData = async () => {
    try {
      await api.clearConversations();
      setActiveConversationId(null);
      setStatusMsg('All stored conversation history has been deleted.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to clear history.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Settings</h1>
          <p className="mt-1 text-sm text-yaply-muted">
            Personalize accessibility, language defaults, voice playback, and privacy controls.
          </p>
        </div>
        <button type="button" onClick={resetSettings} className="btn-secondary py-2 px-3.5 text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
          <Check className="h-4 w-4" />
          {statusMsg}
        </div>
      )}

      {/* Accessibility */}
      <section className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Accessibility className="h-5 w-5 text-[#22D3EE]" />
          <h2 className="font-display text-lg font-semibold text-white">Accessibility</h2>
        </div>

        <div>
          <div className="text-sm font-medium text-white mb-2">Text Size</div>
          <div className="grid grid-cols-4 gap-2">
            {([
              { id: 'sm', label: 'Small' },
              { id: 'md', label: 'Default' },
              { id: 'lg', label: 'Large' },
              { id: 'xl', label: 'XL' },
            ] as Array<{ id: TextScale; label: string }>).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateSettings({ textScale: opt.id })}
                className={`rounded-xl py-2.5 text-xs font-medium border transition ${
                  settings.textScale === opt.id
                    ? 'bg-[#A855F7]/25 border-[#A855F7]/50 text-white'
                    : 'bg-[#0B0B12] border-white/10 text-yaply-muted hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {[
          {
            key: 'highContrast' as const,
            title: 'High Contrast Mode',
            desc: 'Increases border visibility and text contrast for easier reading.',
          },
          {
            key: 'captionsEnabled' as const,
            title: 'Live Captions & Translations',
            desc: 'Display live transcripts and English meaning notes beneath replies.',
          },
          {
            key: 'simpleLanguage' as const,
            title: 'Simple-Language Response Mode',
            desc: 'Instructs YAPLY to use shorter, clearer sentences.',
          },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 pt-3 border-t border-white/10">
            <div>
              <div className="text-sm font-medium text-white">{item.title}</div>
              <p className="text-xs text-yaply-muted">{item.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings[item.key]}
              onClick={() => updateSettings({ [item.key]: !settings[item.key] })}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                settings[item.key] ? 'bg-[#A855F7]' : 'bg-white/15'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  settings[item.key] ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        ))}
      </section>

      {/* Language & Voice */}
      <section className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Languages className="h-5 w-5 text-[#A855F7]" />
          <h2 className="font-display text-lg font-semibold text-white">Language &amp; Voice</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-white">Preferred Language</div>
            <p className="text-xs text-yaply-muted">Default language for Voice Studio and AI Text Chat.</p>
          </div>
          <select
            aria-label="Preferred language"
            value={settings.preferredLanguage}
            onChange={(e) => updateSettings({ preferredLanguage: e.target.value as LanguageCode })}
            className="rounded-xl bg-[#0B0B12] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#A855F7] focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>

        {[
          {
            key: 'autoDetectLanguage' as const,
            title: 'Automatic Language Detection',
            desc: 'Automatically identify script and language changes during a conversation.',
          },
          {
            key: 'autoSpeakReplies' as const,
            title: 'Auto-Play Voice Responses',
            desc: 'Automatically read AI replies aloud in Voice Studio using browser TTS.',
          },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 pt-3 border-t border-white/10">
            <div>
              <div className="text-sm font-medium text-white">{item.title}</div>
              <p className="text-xs text-yaply-muted">{item.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings[item.key]}
              onClick={() => updateSettings({ [item.key]: !settings[item.key] })}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                settings[item.key] ? 'bg-[#A855F7]' : 'bg-white/15'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  settings[item.key] ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        ))}
      </section>

      {/* Privacy & Account */}
      <section className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#22D3EE]" />
          <h2 className="font-display text-lg font-semibold text-white">Privacy &amp; Account</h2>
        </div>

        <p className="text-xs text-yaply-muted leading-relaxed">
          YAPLY processes speech via your browser&apos;s Speech API and never records or stores raw audio files. Only text transcripts and ContextSense metadata are saved so you can continue conversations.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div>
            <div className="text-sm font-medium text-white">
              {user ? `Signed in as ${user.name} (${user.email})` : 'Not signed in'}
            </div>
            <p className="text-xs text-yaply-muted">
              {user ? 'Your session is protected with a signed JWT.' : 'Sign in to associate sessions with your account.'}
            </p>
          </div>
          {user ? (
            <button type="button" onClick={logout} className="btn-secondary py-2 px-4 text-xs">
              Sign Out
            </button>
          ) : (
            <button type="button" onClick={() => setAuthModalOpen(true)} className="btn-primary py-2 px-4 text-xs">
              Sign In
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div>
            <div className="text-sm font-medium text-rose-200">Delete All Conversations</div>
            <p className="text-xs text-yaply-muted">Permanently removes saved conversation history from the database.</p>
          </div>
          <button
            type="button"
            onClick={() => void handleClearData()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete All Data
          </button>
        </div>
      </section>
    </div>
  );
};
