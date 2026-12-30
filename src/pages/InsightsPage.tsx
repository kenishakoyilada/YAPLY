import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  MessageSquare,
  Mic,
  Type,
  Clock,
  AlertCircle,
  Star,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api';
import { LANGUAGES, getLanguage } from '../lib/constants';
import type { InsightsData } from '../types';

const CHART_COLORS = ['#A855F7', '#22D3EE', '#7C3AED', '#38BDF8', '#C084FC', '#14B8A6', '#F472B6'];

export const InsightsPage: React.FC = () => {
  const [data, setData] = useState<InsightsData | null>(null);
  const [days, setDays] = useState('all');
  const [language, setLanguage] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setErrorMsg(null);
    api
      .insights({ days, language })
      .then((res) => setData(res))
      .catch((err) => setErrorMsg(err instanceof Error ? err.message : 'Unable to load insights.'))
      .finally(() => setLoading(false));
  }, [days, language]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">AI Insights Dashboard</h1>
            {data?.hasDemoData && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/30 px-2.5 py-0.5 text-[11px] font-medium text-[#22D3EE]">
                <Sparkles className="h-3 w-3" />
                Includes clearly labeled Demo Data
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-yaply-muted">
            Real-time breakdown of conversations, voice vs. text usage, languages, intents, and response times.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Date range filter"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="rounded-xl bg-[#12121D] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#A855F7] focus:outline-none"
          >
            <option value="all">All Time</option>
            <option value="7">Last 7 Days</option>
            <option value="1">Last 24 Hours</option>
          </select>

          <select
            aria-label="Language filter"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-xl bg-[#12121D] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#A855F7] focus:outline-none"
          >
            <option value="all">All Languages</option>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {loading || !data ? (
        <div className="glass-card rounded-2xl p-12 text-center text-sm text-yaply-muted">
          Loading dashboard metrics…
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Conversations', value: data.totals.totalConversations, icon: MessageSquare, accent: 'text-[#A855F7]' },
              { label: 'Voice Interactions', value: data.totals.voiceInteractions, icon: Mic, accent: 'text-[#22D3EE]' },
              { label: 'Text Interactions', value: data.totals.textInteractions, icon: Type, accent: 'text-purple-300' },
              { label: 'Avg Response', value: `${data.totals.avgResponseTimeMs} ms`, icon: Clock, accent: 'text-sky-300' },
              { label: 'Unresolved', value: data.totals.unresolvedCount, icon: AlertCircle, accent: 'text-amber-300' },
              {
                label: 'User Feedback',
                value: data.totals.ratedCount > 0 ? `${data.totals.avgFeedback} / 5` : '—',
                icon: Star,
                accent: 'text-amber-400',
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className="glass-card rounded-2xl p-4">
                  <div className="flex items-center justify-between text-yaply-muted">
                    <span className="text-[11px] font-medium">{kpi.label}</span>
                    <Icon className={`h-4 w-4 ${kpi.accent}`} />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-white">{kpi.value}</div>
                </div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-3xl p-6">
              <h2 className="font-display text-base font-semibold text-white mb-4">Language Distribution</h2>
              {data.languageDistribution.length === 0 ? (
                <p className="text-sm text-yaply-muted py-12 text-center">No data for current filter.</p>
              ) : (
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.languageDistribution}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={92}
                        paddingAngle={3}
                      >
                        {data.languageDistribution.map((entry, idx) => (
                          <Cell key={entry.code} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#12121D',
                          border: '1px solid rgba(255,255,255,0.12)',
                          borderRadius: '12px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs text-yaply-muted">
                {data.languageDistribution.map((l, idx) => (
                  <span key={l.code} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    {l.name} ({l.count})
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-6">
              <h2 className="font-display text-base font-semibold text-white mb-4">Common User Intents</h2>
              {data.intentDistribution.length === 0 ? (
                <p className="text-sm text-yaply-muted py-12 text-center">No data for current filter.</p>
              ) : (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.intentDistribution} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                      <XAxis dataKey="intent" stroke="#A1A1AA" fontSize={11} tickLine={false} />
                      <YAxis stroke="#A1A1AA" fontSize={11} allowDecimals={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#12121D',
                          border: '1px solid rgba(255,255,255,0.12)',
                          borderRadius: '12px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" fill="#A855F7" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-panel rounded-3xl p-6 overflow-x-auto">
            <h2 className="font-display text-base font-semibold text-white mb-4">Recent Activity</h2>
            <table className="w-full text-left text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-yaply-muted">
                  <th className="pb-3 pr-4">Conversation</th>
                  <th className="pb-3 pr-4">Mode</th>
                  <th className="pb-3 pr-4">Language</th>
                  <th className="pb-3 pr-4">Intent</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {data.recentActivity.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-medium text-white">{item.title}</td>
                    <td className="py-3 pr-4 capitalize text-yaply-muted">{item.mode}</td>
                    <td className="py-3 pr-4 text-yaply-muted">{getLanguage(item.language).name}</td>
                    <td className="py-3 pr-4 capitalize text-zinc-200">{item.intent.replace('_', ' ')}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] ${
                          item.status === 'resolved'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 text-yaply-muted">{item.isDemo ? 'Demo Data' : 'User Session'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
