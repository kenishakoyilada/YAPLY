import React, { useState } from 'react';
import { X, Loader2, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { YaplyLogo } from './YaplyLogo';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, register } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') await login(email, password);
      else await register(name.trim(), email, password);
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            className="glass-panel relative w-full max-w-md rounded-2xl p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-yaply-muted hover:bg-white/10 hover:text-white transition"
              aria-label="Close sign in dialog"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-5">
              <YaplyLogo size={32} />
              <h2 id="auth-modal-title" className="mt-4 font-display text-2xl font-bold text-white">
                {mode === 'signin' ? 'Welcome back' : 'Create your YAPLY account'}
              </h2>
              <p className="mt-1 text-sm text-yaply-muted">
                {mode === 'signin'
                  ? 'Sign in to keep your sessions synced securely.'
                  : 'Get started with voice, chat, and multilingual intelligence.'}
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`rounded-lg py-2 text-sm font-medium transition ${
                  mode === 'signin' ? 'bg-[#A855F7]/25 text-white border border-[#A855F7]/40' : 'text-yaply-muted hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`rounded-lg py-2 text-sm font-medium transition ${
                  mode === 'signup' ? 'bg-[#A855F7]/25 text-white border border-[#A855F7]/40' : 'text-yaply-muted hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-yaply-muted mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl bg-[#0B0B12] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#A855F7] focus:outline-none focus:ring-1 focus:ring-[#A855F7]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-yaply-muted mb-1.5">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-[#0B0B12] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#A855F7] focus:outline-none focus:ring-1 focus:ring-[#A855F7]"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-yaply-muted mb-1.5">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-[#0B0B12] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#A855F7] focus:outline-none focus:ring-1 focus:ring-[#A855F7]"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'signin' ? 'Sign In' : 'Get Started'}
              </button>
            </form>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-yaply-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-[#22D3EE]" />
              Passwords hashed with bcrypt; sessions protected via JWT.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
