import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, ShieldCheck, Languages, Mic, Layers, ArrowRight } from 'lucide-react';
import { YaplyLogo } from '../components/YaplyLogo';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="glass-panel rounded-3xl p-8 sm:p-10">
        <YaplyLogo size={40} />
        <h1 className="mt-5 font-display text-3xl sm:text-4xl font-bold text-white">
          About YAPLY
        </h1>
        <p className="mt-3 text-base text-yaply-muted leading-relaxed max-w-3xl">
          <strong className="text-white">Say It. YAPLY Gets It.</strong> YAPLY is an intelligent multilingual communication ecosystem designed so anyone can speak or type naturally in their preferred language without facing rigid forms, repetitive questions, or language barriers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-6">
          <Brain className="h-6 w-6 text-[#A855F7] mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">ContextSense Intelligence Engine</h2>
          <p className="mt-2 text-sm text-yaply-muted leading-relaxed">
            Instead of replying only to the latest sentence, ContextSense maintains structured session state: intent classification, topic tracking, extracted entities (like department, date, time, and order ID), language history, and unresolved questions.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <Languages className="h-6 w-6 text-[#22D3EE] mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">Inclusive Multilingual Design</h2>
          <p className="mt-2 text-sm text-yaply-muted leading-relaxed">
            Prioritizes English, Telugu, Hindi, Tamil, Kannada, Malayalam, and Bengali with automatic script detection, mid-conversation language switching, and meaning-preserving responses.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <Mic className="h-6 w-6 text-[#A855F7] mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">Voice-First, Accessible Everywhere</h2>
          <p className="mt-2 text-sm text-yaply-muted leading-relaxed">
            Uses browser-native Web Speech recognition and synthesis with captions, adjustable text sizing, high contrast, simple-language mode, and a complete text fallback whenever microphone access is unavailable.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <ShieldCheck className="h-6 w-6 text-[#22D3EE] mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">Security &amp; Privacy by Default</h2>
          <p className="mt-2 text-sm text-yaply-muted leading-relaxed">
            External LLM API keys remain strictly on the backend server via environment variables. Passwords use bcrypt hashing, sessions use JWTs, inputs are validated with Zod, and raw voice recordings are never stored without consent.
          </p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="h-5 w-5 text-[#22D3EE]" />
          <h2 className="font-display text-lg font-semibold text-white">Technical Architecture</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl bg-[#0B0B12] border border-white/10 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#A855F7]">Frontend</div>
            <p className="mt-1.5 text-yaply-muted text-xs leading-relaxed">
              React 18, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion, Recharts, Lucide Icons, Web Speech API.
            </p>
          </div>
          <div className="rounded-xl bg-[#0B0B12] border border-white/10 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">Backend</div>
            <p className="mt-1.5 text-yaply-muted text-xs leading-relaxed">
              Node.js, Express.js, JWT auth, bcryptjs, Zod validation, persistent JSON store (ready to swap for PostgreSQL/Supabase).
            </p>
          </div>
          <div className="rounded-xl bg-[#0B0B12] border border-white/10 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-purple-300">AI Providers</div>
            <p className="mt-1.5 text-yaply-muted text-xs leading-relaxed">
              Server-side adapters for Google Gemini, OpenAI, and Anthropic Claude, plus clearly labeled local Demo Mode.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/voice" className="btn-primary">
          Launch AI Voice Studio
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to="/settings" className="btn-secondary">
          Configure Accessibility &amp; Privacy
        </Link>
      </div>
    </div>
  );
};
