import React from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { formatCurrency } from '../engine/constants';

export default function CrisisPopup({ crisisEntry, onDismiss }) {
  if (!crisisEntry || !crisisEntry.crisis) return null;

  const { crisis, aiDecision, day } = crisisEntry;
  const fx = crisis.effects;

  const severityStyles =
    crisis.severity === 'critical'
      ? 'border-rose-500/60 bg-gradient-to-r from-rose-950/90 via-slate-900/95 to-slate-900/95 shadow-rose-500/20'
      : crisis.severity === 'high'
      ? 'border-amber-500/60 bg-gradient-to-r from-amber-950/80 via-slate-900/95 to-slate-900/95 shadow-amber-500/20'
      : 'border-cyan-500/50 bg-gradient-to-r from-indigo-950/85 via-slate-900/95 to-slate-900/95 shadow-cyan-500/15';

  return (
    <div
      role="alert"
      className={`relative overflow-hidden rounded-2xl border p-4 shadow-xl backdrop-blur-xl transition-all ${severityStyles}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-rose-500/20 px-2 py-0.5 font-mono-num text-[11px] font-semibold uppercase text-rose-300">
                Day {day} Crisis
              </span>
              <span className="text-xs font-medium text-slate-400">
                {crisis.category} • {crisis.severity.toUpperCase()}
              </span>
            </div>
            <h3 className="mt-1 font-display text-base font-bold text-white">
              {crisis.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-300">{crisis.description}</p>

            {/* Raw Crisis Impact */}
            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-mono-num">
              {fx.budget !== 0 && (
                <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-rose-300">
                  Budget {formatCurrency(fx.budget)}
                </span>
              )}
              {fx.hype !== 0 && (
                <span
                  className={`rounded-md bg-slate-800/90 px-2 py-0.5 ${
                    fx.hype > 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  Hype {fx.hype > 0 ? '+' : ''}
                  {fx.hype}%
                </span>
              )}
              {fx.energy !== 0 && (
                <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-rose-300">
                  Energy {fx.energy}%
                </span>
              )}
              {fx.deadlines !== 0 && (
                <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-amber-300">
                  +{fx.deadlines} Deadline{fx.deadlines > 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* AI Countermeasure */}
        <div className="flex items-start gap-2 sm:max-w-sm">
          {aiDecision && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>AI Countermeasure Executed</span>
              </div>
              <p className="mt-1 font-medium text-white">{aiDecision.action.name}</p>
            </div>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss crisis alert"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
