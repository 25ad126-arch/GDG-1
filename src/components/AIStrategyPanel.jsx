import React from 'react';
import { Sliders, Cpu, ShieldAlert } from 'lucide-react';

const WEIGHT_LABELS = [
  { key: 'budgetCaution', label: 'Budget Caution', color: 'from-purple-500 to-indigo-400' },
  { key: 'hypeDrive', label: 'Hype Drive', color: 'from-cyan-500 to-blue-400' },
  { key: 'teamCare', label: 'Team Care', color: 'from-emerald-500 to-teal-400' },
  { key: 'crisisReadiness', label: 'Crisis Readiness', color: 'from-rose-500 to-amber-400' },
  { key: 'deadlineFocus', label: 'Deadline Focus', color: 'from-indigo-500 to-purple-400' },
];

export default function AIStrategyPanel({ strategyWeights, latestEntry, preset }) {
  const problems = latestEntry?.aiDecision?.problemsDetected || [];

  return (
    <div className="flex flex-col gap-4">
      {/* Adaptive Strategy Weights */}
      <div className="rounded-2xl border border-purple-500/20 bg-slate-900/75 p-4 backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-purple-400" />
            <h2 className="font-display text-sm font-semibold text-white">
              AI Adaptive Strategy Weights
            </h2>
          </div>
          <span className="rounded-md border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[10px] font-medium text-purple-300">
            Self-Tuning
          </span>
        </div>

        <p className="mb-3 text-xs text-slate-400">
          The agent adjusts these internal weights after every turn based on real metric outcomes.
        </p>

        <div className="space-y-3">
          {WEIGHT_LABELS.map((item) => {
            const val = strategyWeights[item.key] ?? 0.5;
            const pct = Math.round(val * 100);
            return (
              <div key={item.key}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="font-mono-num font-semibold text-cyan-300">
                    {pct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Risk Radar & Architecture Note */}
      <div className="rounded-2xl border border-cyan-500/20 bg-slate-900/75 p-4 backdrop-blur-md">
        <div className="mb-2.5 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-cyan-400" />
          <h3 className="font-display text-sm font-semibold text-white">
            Active Risk Radar
          </h3>
        </div>

        {problems.length === 0 ? (
          <p className="text-xs text-emerald-300/90">
            No critical threats detected. AI is optimizing hype and milestone completion.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {problems.map((prob, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2 rounded-lg bg-slate-950/70 px-2.5 py-1.5 text-xs text-amber-200"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{prob}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 border-t border-slate-800 pt-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-300">
            <Cpu className="h-3.5 w-3.5" />
            <span>Modular AI Engine ({preset.name})</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Built-in utility &amp; learning heuristics run locally with zero external API keys.
            Decoupled via <code className="text-cyan-300">decideNextAction()</code> for future LLM drop-in.
          </p>
        </div>
      </div>
    </div>
  );
}
