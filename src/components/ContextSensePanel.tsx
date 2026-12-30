import React from 'react';
import { Brain, AlertCircle, CheckCircle2, Globe2, Tag } from 'lucide-react';
import type { ContextSenseState } from '../types';
import { getLanguage } from '../lib/constants';

interface ContextSensePanelProps {
  context: ContextSenseState | null;
  responseTimeMs?: number | null;
  className?: string;
}

export const ContextSensePanel: React.FC<ContextSensePanelProps> = ({
  context,
  responseTimeMs,
  className = '',
}) => {
  const entities = context?.entities ? Object.entries(context.entities) : [];
  const unresolved = context?.unresolved || [];

  return (
    <div className={`glass-card rounded-2xl p-4 sm:p-5 ${className}`}>
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#A855F7]/20 text-[#A855F7]">
            <Brain className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-sm font-semibold text-white">ContextSense Engine</h3>
            <p className="text-[11px] text-yaply-muted">Structured session memory</p>
          </div>
        </div>
        {typeof responseTimeMs === 'number' && responseTimeMs > 0 && (
          <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] text-[#22D3EE]">
            {responseTimeMs} ms
          </span>
        )}
      </div>

      {!context ? (
        <p className="text-xs text-yaply-muted leading-relaxed">
          Start speaking or typing to inspect live intent detection, tracked details, and unresolved questions.
        </p>
      ) : (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#0B0B12]/80 border border-white/10 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-yaply-muted">Intent</div>
              <div className="mt-1 font-medium text-white capitalize">
                {context.intent.replace('_', ' ')}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B0B12]/80 border border-white/10 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-yaply-muted">Topic</div>
              <div className="mt-1 font-medium text-white truncate" title={context.topic}>
                {context.topic}
              </div>
            </div>
          </div>

          {context.languageHistory && context.languageHistory.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Globe2 className="h-3.5 w-3.5 text-[#22D3EE] shrink-0" />
              <span className="text-yaply-muted">Languages:</span>
              {context.languageHistory.map((code) => {
                const lang = getLanguage(code);
                return (
                  <span
                    key={code}
                    className="rounded-md bg-[#22D3EE]/10 border border-[#22D3EE]/25 px-2 py-0.5 text-[11px] text-[#22D3EE]"
                  >
                    {lang.name}
                  </span>
                );
              })}
            </div>
          )}

          <div>
            <div className="flex items-center gap-1.5 text-yaply-muted mb-1.5">
              <Tag className="h-3.5 w-3.5 text-[#A855F7]" />
              <span>Tracked Details</span>
            </div>
            {entities.length === 0 ? (
              <p className="text-[11px] text-zinc-500">No specific entities captured yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {entities.map(([k, v]) => (
                  <span
                    key={k}
                    className="rounded-lg bg-[#A855F7]/15 border border-[#A855F7]/30 px-2 py-1 text-[11px] text-purple-100"
                  >
                    <span className="text-purple-300 capitalize">{k}:</span> {v}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-white/10">
            {unresolved.length > 0 ? (
              <div className="flex items-start gap-2 text-amber-300">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <div>
                  <span className="font-medium">Needs clarification:</span>{' '}
                  <span className="text-amber-200/90">{unresolved.join(', ')}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>No unresolved follow-up details.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
