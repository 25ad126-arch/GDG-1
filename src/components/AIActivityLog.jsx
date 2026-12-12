import React from 'react';
import { Bot, BrainCircuit, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { formatCurrency } from '../engine/constants';

export default function AIActivityLog({ history }) {
  // Show newest days first (excluding Day 0 kickoff unless nothing else exists)
  const entries = [...history].filter((h) => h.day > 0).reverse();

  return (
    <div className="flex h-full flex-col rounded-2xl border border-indigo-500/20 bg-slate-900/75 p-4 backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-cyan-400" />
          <div>
            <h2 className="font-display text-sm font-semibold text-white">
              Autonomous AI Activity Log
            </h2>
            <p className="text-[11px] text-slate-400">
              Live observation, utility scoring &amp; strategy learning
            </p>
          </div>
        </div>
        <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 font-mono-num text-[11px] font-medium text-indigo-300">
          {entries.length} {entries.length === 1 ? 'turn' : 'turns'}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <BrainCircuit className="h-10 w-10 text-indigo-400/50" />
          <p className="mt-3 text-sm font-medium text-slate-300">
            AI Event Manager Standing By
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Click <span className="text-cyan-400 font-semibold">Start Game</span> or{' '}
            <span className="text-indigo-300 font-semibold">Step 1 Day</span> to watch
            the AI autonomously manage all 15 days.
          </p>
        </div>
      ) : (
        <div className="max-h-[470px] space-y-3 overflow-y-auto pr-1">
          {entries.map((entry) => {
            const { aiDecision, crisis, learningNote, day } = entry;
            const action = aiDecision?.action;

            return (
              <div
                key={day}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-indigo-500/35"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-indigo-600/25 px-2 py-0.5 font-mono-num text-xs font-bold text-indigo-300">
                      DAY {day}
                    </span>
                    {crisis ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                        <AlertCircle className="h-3 w-3" />
                        {crisis.title}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Nominal Day
                      </span>
                    )}
                  </div>

                  {/* Net Day Deltas */}
                  <div className="flex items-center gap-2 font-mono-num text-[11px]">
                    <span
                      className={
                        entry.budgetDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }
                    >
                      {entry.budgetDelta >= 0 ? '+' : ''}
                      {formatCurrency(entry.budgetDelta)}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span
                      className={
                        entry.hypeDelta >= 0 ? 'text-cyan-400' : 'text-rose-400'
                      }
                    >
                      Hype {entry.hypeDelta >= 0 ? '+' : ''}
                      {entry.hypeDelta}%
                    </span>
                    <span className="text-slate-600">•</span>
                    <span
                      className={
                        entry.energyDelta >= 0 ? 'text-purple-400' : 'text-amber-400'
                      }
                    >
                      Energy {entry.energyDelta >= 0 ? '+' : ''}
                      {entry.energyDelta}%
                    </span>
                  </div>
                </div>

                {/* Selected Action */}
                {action && (
                  <div className="mt-2.5">
                    <div className="text-xs font-semibold text-cyan-300">
                      Action: {action.name}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {aiDecision.reasoningSummary}
                    </p>
                  </div>
                )}

                {/* Alternatives Considered */}
                {aiDecision?.alternativesConsidered?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {aiDecision.alternativesConsidered.map((alt, idx) => (
                      <span
                        key={alt.id}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-mono-num ${
                          idx === 0
                            ? 'border border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
                            : 'bg-slate-900 text-slate-500'
                        }`}
                      >
                        {idx === 0 ? '★ ' : ''}
                        {alt.name.split(' ').slice(0, 3).join(' ')} ({alt.score})
                      </span>
                    ))}
                  </div>
                )}

                {/* Learning Feedback */}
                {learningNote && (
                  <div className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-purple-500/10 px-2.5 py-1.5 text-[11px] text-purple-200">
                    <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-purple-400" />
                    <span>
                      <strong className="font-semibold text-purple-300">Learned:</strong>{' '}
                      {learningNote}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
