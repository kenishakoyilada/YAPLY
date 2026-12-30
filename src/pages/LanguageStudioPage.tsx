import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Languages,
  Volume2,
  Mic,
  Loader2,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import { LANGUAGES, getLanguage } from '../lib/constants';
import { api } from '../lib/api';
import { speakText } from '../lib/speech';
import { useApp } from '../context/AppContext';
import type { LanguageCode } from '../types';

const EXAMPLES = [
  {
    label: 'Telugu Appointment',
    text: 'నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.',
    target: 'en' as LanguageCode,
  },
  {
    label: 'Hindi Password Help',
    text: 'मुझे अपने खाते का पासवर्ड रीसेट करने में मदद चाहिए।',
    target: 'en' as LanguageCode,
  },
  {
    label: 'Tamil Biology Question',
    text: 'ஒளிச்சேர்க்கை என்றால் என்ன? எளிமையாக சொல்லுங்கள்.',
    target: 'en' as LanguageCode,
  },
  {
    label: 'English → Telugu',
    text: 'I need to book an appointment.',
    target: 'te' as LanguageCode,
  },
];

export const LanguageStudioPage: React.FC = () => {
  const navigate = useNavigate();
  const { setPendingLanguage, updateSettings } = useApp();

  const [sourceText, setSourceText] = useState('నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.');
  const [targetLang, setTargetLang] = useState<LanguageCode>('en');
  const [detectedLang, setDetectedLang] = useState('te');
  const [translatedText, setTranslatedText] = useState('I need to book an appointment.');
  const [note, setNote] = useState<string | null>(
    'Meaning-preserving example. Click Translate to run through the YAPLY backend.'
  );
  const [mode, setMode] = useState<'live' | 'demo'>('demo');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setLoading(true);
    try {
      const res = await api.translate({ text: sourceText, targetLanguage: targetLang });
      setDetectedLang(res.sourceLanguage);
      setTranslatedText(res.translatedText);
      setNote(res.note || null);
      setMode(res.mode);
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueInVoice = () => {
    setPendingLanguage(targetLang);
    updateSettings({ preferredLanguage: targetLang });
    navigate('/voice');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <Languages className="h-7 w-7 text-[#22D3EE]" />
            Multilingual Language Studio
          </h1>
          <p className="mt-1 text-sm text-yaply-muted">
            Automatic language detection, meaning-preserving translation, and instant voice playback across 7 priority languages.
          </p>
        </div>

        <button type="button" onClick={handleContinueInVoice} className="btn-primary py-2.5 px-4 text-sm">
          <Mic className="h-4 w-4" />
          Continue in {getLanguage(targetLang).name}
        </button>
      </div>

      {/* Priority Language Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => setTargetLang(l.code)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium transition border ${
              targetLang === l.code
                ? 'bg-[#A855F7]/25 border-[#A855F7]/50 text-white'
                : 'bg-[#12121D] border-white/10 text-yaply-muted hover:text-white hover:border-white/25'
            }`}
          >
            {l.name} • <span className="opacity-90">{l.nativeName}</span>
          </button>
        ))}
      </div>

      {/* Comparison Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#22D3EE] font-medium">
                Source Input (Auto-Detect)
              </span>
              <div className="text-sm font-semibold text-white mt-0.5">
                Detected: {getLanguage(detectedLang).name} ({getLanguage(detectedLang).nativeName})
              </div>
            </div>
            <button
              type="button"
              onClick={() => speakText(sourceText, detectedLang)}
              className="btn-secondary py-1.5 px-3 text-xs"
              aria-label="Speak source text"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Speak
            </button>
          </div>

          <textarea
            rows={5}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste or type text in Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, or English…"
            className="w-full flex-1 rounded-2xl bg-[#0B0B12] border border-white/15 p-4 text-base text-white placeholder:text-zinc-500 focus:border-[#A855F7] focus:outline-none focus:ring-1 focus:ring-[#A855F7] resize-none"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setSourceText(ex.text);
                  setTargetLang(ex.target);
                }}
                className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5 text-[11px] text-yaply-muted hover:text-white hover:border-[#22D3EE]/40 transition"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <label htmlFor="target-lang-select" className="text-[11px] uppercase tracking-wider text-purple-300 font-medium">
                Target
              </label>
              <select
                id="target-lang-select"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value as LanguageCode)}
                className="rounded-lg bg-[#0B0B12] border border-white/15 px-2.5 py-1 text-xs text-white focus:border-[#A855F7] focus:outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(translatedText);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => speakText(translatedText, targetLang)}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Speak
              </button>
            </div>
          </div>

          <div className="flex-1 rounded-2xl bg-[#0B0B12] border border-[#A855F7]/25 p-4 text-base text-white min-h-[148px] flex flex-col justify-between">
            <p className="leading-relaxed">{translatedText}</p>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-yaply-muted">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
                {mode === 'live' ? 'Live Neural Translation' : 'Demo Mode Translation'}
              </span>
              <span>Meaning preserved</span>
            </div>
          </div>

          {note && <p className="mt-3 text-xs text-yaply-muted">{note}</p>}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => void handleTranslate()}
          disabled={loading || !sourceText.trim()}
          className="btn-primary px-8 py-3 text-sm"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowLeftRight className="h-4 w-4" />}
          Detect &amp; Translate Meaning
        </button>
      </div>
    </div>
  );
};
