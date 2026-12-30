import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mic,
  Languages,
  Brain,
  MessageSquare,
  Volume2,
  BarChart3,
  ArrowRight,
  Globe2,
  Clock,
  RefreshCw,
  AlertTriangle,
  Accessibility,
  Headphones,
  GraduationCap,
  Building2,
  HeartPulse,
  Users,
  Sparkles,
} from 'lucide-react';
import { Waveform, type WaveState } from '../components/Waveform';
import { LANGUAGES } from '../lib/constants';

const PROBLEMS = [
  { icon: Globe2, title: 'Language Barriers', desc: 'Regional speakers often struggle with English-only digital systems.' },
  { icon: RefreshCw, title: 'Repetitive Conversations', desc: 'Users repeat details like dates, departments, or order IDs every turn.' },
  { icon: Clock, title: 'Slow Support', desc: 'Rigid forms and long queues delay urgent everyday questions.' },
  { icon: AlertTriangle, title: 'Misunderstood Requests', desc: 'Keyword bots miss natural phrasing, context, and intent.' },
  { icon: Accessibility, title: 'Accessibility Limits', desc: 'Text-only or audio-only apps exclude diverse communication needs.' },
];

const FEATURES = [
  { icon: Mic, title: 'Voice Intelligence', desc: 'Real-time speech recognition with live transcripts and natural voice controls.' },
  { icon: Languages, title: 'Multilingual Conversations', desc: 'Speak and switch effortlessly across English, Telugu, Hindi, Tamil, Kannada, Malayalam, and Bengali.' },
  { icon: Brain, title: 'Context Awareness', desc: 'ContextSense tracks intent, entities, and unresolved details across turns.' },
  { icon: MessageSquare, title: 'Smart Text Chat', desc: 'Seamless messaging with suggested prompts, timestamps, and instant mode switching.' },
  { icon: Volume2, title: 'Natural AI Speech', desc: 'Clear text-to-speech playback with replay, mute, and instant interruption.' },
  { icon: BarChart3, title: 'Conversation Insights', desc: 'Monitor language distribution, top intents, response times, and unresolved topics.' },
];

const STEPS = [
  { num: '01', title: 'Speak or Type', desc: 'Choose voice or text in the language you feel most comfortable using.' },
  { num: '02', title: 'AI Understands', desc: 'ContextSense detects language, intent, and key details without guessing.' },
  { num: '03', title: 'AI Responds', desc: 'Get an accurate, meaning-preserving reply in text and natural speech.' },
  { num: '04', title: 'Continue Naturally', desc: 'Switch languages or follow up anytime — YAPLY remembers the session.' },
];

const USE_CASES = [
  { icon: Headphones, title: 'Customer Support', desc: 'Handle complaints, order tracking, and rapid escalations with empathy.' },
  { icon: GraduationCap, title: 'Educational Assistance', desc: 'Explain complex concepts simply in the student’s native language.' },
  { icon: Building2, title: 'Public Services', desc: 'Make civic timings, guidance, and forms accessible to everyone.' },
  { icon: HeartPulse, title: 'Healthcare Information', desc: 'Streamline department selection and appointment scheduling requests.' },
  { icon: Users, title: 'Everyday Communication', desc: 'Bridge voice, text, and languages in one clean workspace.' },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [heroWaveState, setHeroWaveState] = useState<WaveState>('speaking');

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A855F7]/30 bg-[#A855F7]/10 px-3.5 py-1 text-xs font-medium text-purple-200">
              <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>Say It. YAPLY Gets It.</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              <span className="gradient-text">Your Voice.</span>
              <br />
              <span className="text-white">Understood.</span>
            </h1>

            <p className="text-base sm:text-lg text-yaply-muted max-w-xl leading-relaxed">
              Meet a smarter way to communicate. Speak naturally, switch languages effortlessly, and experience conversations powered by intelligent AI.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/voice')}
                className="btn-primary px-6 py-3 text-sm sm:text-base"
              >
                <Mic className="h-4 w-4" />
                Start Talking
              </button>
              <a
                href="#features"
                className="btn-secondary px-6 py-3 text-sm sm:text-base"
              >
                Explore YAPLY
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3">
              {LANGUAGES.map((l) => (
                <span
                  key={l.code}
                  className="rounded-full bg-white/[0.04] border border-white/10 px-2.5 py-1 text-xs text-yaply-muted"
                >
                  {l.nativeName}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Interactive Hero Waveform Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="relative glass-panel rounded-3xl p-6 sm:p-8 shadow-glow">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22D3EE] animate-pulse" />
                  <span className="text-xs font-medium text-white uppercase tracking-wider">
                    Live Preview • {heroWaveState}
                  </span>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#0B0B12] p-1 border border-white/10">
                  {(['listening', 'processing', 'speaking'] as WaveState[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setHeroWaveState(st)}
                      className={`rounded-md px-2 py-1 text-[11px] capitalize transition ${
                        heroWaveState === st
                          ? 'bg-[#A855F7]/30 text-white'
                          : 'text-yaply-muted hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#0B0B12]/90 border border-white/10 px-4 py-8 mb-5 flex flex-col items-center justify-center">
                <Waveform state={heroWaveState} bars={30} height={88} />
                <p className="mt-4 text-xs text-yaply-muted">
                  Click any state above to preview YAPLY’s voice engine
                </p>
              </div>

              {/* Subtle AI conversation preview */}
              <div className="space-y-3">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-[11px] text-[#22D3EE] mb-1">
                    <span>Detected: Telugu (తెలుగు)</span>
                    <span>Intent: Booking</span>
                  </div>
                  <p className="text-sm text-white">“నాకు ఒక అపాయింట్మెంట్ బుక్ చేయాలి.”</p>
                  <p className="mt-1 text-xs text-yaply-muted">Meaning: “I need to book an appointment.”</p>
                </div>
                <div className="rounded-xl bg-[#A855F7]/15 border border-[#A855F7]/30 p-3.5">
                  <div className="text-[11px] text-purple-200 mb-1">YAPLY Response • ContextSense</div>
                  <p className="text-sm text-white">
                    “ఖచ్చితంగా! ఏ డిపార్ట్‌మెంట్‌కు అపాయింట్మెంట్ కావాలి?”
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">The Challenge</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
            Why digital communication breaks down
          </h2>
          <p className="mt-3 text-sm sm:text-base text-yaply-muted">
            People speak naturally across languages and contexts — most software forces them into rigid forms instead.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PROBLEMS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="glass-card rounded-2xl p-5">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-[#A855F7] mb-3">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="font-display text-sm font-semibold text-white">{p.title}</h3>
                <p className="mt-1.5 text-xs text-yaply-muted leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Solution Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 lg:p-12 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A855F7]">The YAPLY Solution</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Voice, language, and context working as one intelligence layer.
              </h2>
              <p className="text-sm sm:text-base text-yaply-muted leading-relaxed max-w-2xl">
                YAPLY pairs browser-native speech recognition and synthesis with <strong className="text-white">ContextSense</strong> — an intelligence engine that tracks intent, remembers details across messages, and bridges regional languages without word-for-word translation errors.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button type="button" onClick={() => navigate('/languages')} className="btn-secondary">
                  Try Language Studio
                </button>
                <button type="button" onClick={() => navigate('/chat')} className="btn-secondary">
                  Open Smart Chat
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { label: 'Priority Languages', value: '7+', sub: 'EN • TE • HI • TA • KN • ML • BN' },
                { label: 'Intelligence Layer', value: 'ContextSense', sub: 'Tracks intent & details' },
                { label: 'Interaction Modes', value: 'Voice + Text', sub: 'Switch mid-session' },
                { label: 'Accessibility', value: 'Built-In', sub: 'Captions, scale, contrast' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-[#0B0B12]/80 border border-white/10 p-4">
                  <div className="text-lg font-display font-bold text-white">{stat.value}</div>
                  <div className="text-xs font-medium text-[#22D3EE] mt-0.5">{stat.label}</div>
                  <div className="text-[11px] text-yaply-muted mt-1">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">Capabilities</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
            Everything required for natural AI communication
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-card rounded-2xl p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#A855F7]/25 to-[#22D3EE]/15 border border-[#A855F7]/30 text-white mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-yaply-muted leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A855F7]">How It Works</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
            From spoken thought to clear action
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s) => (
            <div key={s.num} className="glass-card rounded-2xl p-6 relative">
              <span className="font-display text-2xl font-extrabold text-[#22D3EE]/80">{s.num}</span>
              <h3 className="mt-3 font-display text-base font-semibold text-white">{s.title}</h3>
              <p className="mt-1.5 text-sm text-yaply-muted leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use Cases */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">Use Cases</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
            Designed for real-world communication
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {USE_CASES.map((u) => {
            const Icon = u.icon;
            return (
              <div key={u.title} className="glass-card rounded-2xl p-5">
                <Icon className="h-5 w-5 text-[#22D3EE] mb-3" />
                <h3 className="font-display text-sm font-semibold text-white">{u.title}</h3>
                <p className="mt-1.5 text-xs text-yaply-muted leading-relaxed">{u.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 sm:p-14 text-center shadow-glow relative overflow-hidden">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Ready to be understood?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-yaply-muted max-w-xl mx-auto">
            Launch YAPLY Voice Studio to speak naturally, test multilingual switching, or explore guided Demo Mode scenarios right away.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/voice')}
              className="btn-primary px-7 py-3.5 text-base"
            >
              <Mic className="h-4 w-4" />
              Start Your Conversation
            </button>
            <button
              type="button"
              onClick={() => navigate('/insights')}
              className="btn-secondary px-7 py-3.5 text-base"
            >
              View Insights Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
