import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Mic,
  MessageSquare,
  Languages,
  History,
  BarChart3,
  Settings,
  Info,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  Sparkles,
} from 'lucide-react';
import { YaplyLogo } from './YaplyLogo';
import { AuthModal } from './AuthModal';
import { useApp } from '../context/AppContext';

const APP_LINKS = [
  { to: '/voice', label: 'Voice Studio', icon: Mic },
  { to: '/chat', label: 'AI Chat', icon: MessageSquare },
  { to: '/languages', label: 'Languages', icon: Languages },
  { to: '/history', label: 'History', icon: History },
  { to: '/insights', label: 'Insights', icon: BarChart3 },
  { to: '/about', label: 'About', icon: Info },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { health, user, setAuthModalOpen, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B12] text-white">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Demo mode subtle status banner when no live API key is configured */}
      {health && health.aiMode === 'demo' && (
        <div className="border-b border-white/10 bg-[#12121D]/90 px-4 py-1.5 text-center text-xs text-yaply-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]" aria-hidden="true" />
            <strong className="text-white font-medium">Demo Mode Active</strong> — Running local ContextSense intelligence &amp; browser Web Speech API. Configure a backend AI key in <code className="text-[#22D3EE]">.env</code> for live LLM responses.
          </span>
        </div>
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B12]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded-lg">
            <YaplyLogo size={34} />
          </Link>

          {/* Desktop Navigation */}
          {isLanding ? (
            <nav className="hidden md:flex items-center gap-6 text-sm text-yaply-muted" aria-label="Primary navigation">
              <Link to="/" className="text-white font-medium transition">Home</Link>
              <a href="#features" className="hover:text-white transition">Features</a>
              <a href="#how-it-works" className="hover:text-white transition">How It Works</a>
              <Link to="/about" className="hover:text-white transition">About</Link>
              <Link to="/voice" className="hover:text-white transition">Voice Studio</Link>
              <Link to="/insights" className="hover:text-white transition">Insights</Link>
            </nav>
          ) : (
            <nav className="hidden lg:flex items-center gap-1" aria-label="Workspace navigation">
              {APP_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-[#A855F7]/20 text-white border border-[#A855F7]/35'
                          : 'text-yaply-muted hover:bg-white/5 hover:text-white border border-transparent'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-2.5">
            {health && (
              <span
                className={`hidden xl:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                  health.aiMode === 'live'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {health.aiMode === 'live' ? `Live • ${health.aiProvider}` : 'Demo Mode'}
              </span>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5 text-xs text-white">
                  <UserIcon className="h-3.5 w-3.5 text-[#A855F7]" />
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg p-2 text-yaply-muted hover:bg-white/10 hover:text-white transition"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="btn-secondary py-2 px-4 text-xs sm:text-sm"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/voice')}
              className="btn-primary py-2 px-4 text-xs sm:text-sm"
            >
              Get Started
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-yaply-muted hover:bg-white/10 hover:text-white transition"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#12121D] px-4 py-4 space-y-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-white hover:bg-white/5"
            >
              Home
            </Link>
            {APP_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive ? 'bg-[#A855F7]/20 text-white' : 'text-yaply-muted hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
            <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
              {user ? (
                <div className="flex items-center justify-between px-3 py-2 text-sm text-white">
                  <span>Signed in as {user.name}</span>
                  <button type="button" onClick={logout} className="text-xs text-[#22D3EE]">
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="btn-secondary w-full"
                >
                  Sign In
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/voice');
                }}
                className="btn-primary w-full"
              >
                Start Talking
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0B0B12] py-10 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <YaplyLogo size={32} />
              <p className="mt-3 text-sm text-yaply-muted max-w-sm leading-relaxed">
                Say It. YAPLY Gets It. An intelligent multilingual communication platform blending voice recognition, ContextSense reasoning, and natural AI speech.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Platform</h3>
              <ul className="space-y-2 text-sm text-yaply-muted">
                <li><Link to="/voice" className="hover:text-white transition">AI Voice Studio</Link></li>
                <li><Link to="/chat" className="hover:text-white transition">AI Text Chat</Link></li>
                <li><Link to="/languages" className="hover:text-white transition">Language Studio</Link></li>
                <li><Link to="/insights" className="hover:text-white transition">Insights Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">More</h3>
              <ul className="space-y-2 text-sm text-yaply-muted">
                <li><Link to="/history" className="hover:text-white transition">Conversation History</Link></li>
                <li><Link to="/about" className="hover:text-white transition">About YAPLY</Link></li>
                <li><Link to="/settings" className="hover:text-white transition">Accessibility &amp; Privacy</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-yaply-muted">
            <p>© {new Date().getFullYear()} YAPLY. Built for inclusive, multilingual AI communication.</p>
            <p>Voice recordings are not stored without explicit user consent.</p>
          </div>
        </div>
      </footer>

      <AuthModal />
    </div>
  );
};
