import React from 'react';
import { Trophy, Skull, RotateCcw, Award, ShieldCheck, Wallet, Flame, BatteryCharging } from 'lucide-react';
import { formatCurrency } from '../engine/constants';
import { calculatePerformanceReport } from '../engine/simulation';

export default function FinalReportModal({ state, onRestart, onClose }) {
  if (state.gamePhase !== 'won' && state.gamePhase !== 'gameover') {
    return null;
  }

  const report = calculatePerformanceReport(state);
  const isWin = report.isVictory;
  const keyDecisions = state.history
    .filter((h) => h.day > 0 && h.aiDecision)
    .slice(-5)
    .reverse();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-indigo-500/35 bg-slate-900 shadow-2xl shadow-purple-500/20">
        {/* Top Banner */}
        <div
          className={`px-6 py-5 ${
            isWin
              ? 'bg-gradient-to-r from-purple-700/40 via-indigo-700/40 to-cyan-700/40'
              : 'bg-gradient-to-r from-rose-900/60 via-slate-900 to-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                  isWin ? 'bg-cyan-500/20 text-cyan-300' : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {isWin ? <Trophy className="h-6 w-6" /> : <Skull className="h-6 w-6" />}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {isWin
                    ? 'Festival Complete! All 15 Days Survived'
                    : report.gameOverReason === 'bankruptcy'
                    ? 'Game Over: Bankruptcy'
                    : 'Game Over: Team Burnout'}
                </h2>
                <p className="text-xs text-slate-300">
                  {isWin
                    ? 'FestPilot AI successfully navigated crises, resources, and deadlines.'
                    : report.gameOverReason === 'bankruptcy'
                    ? `Budget hit $0 on Day ${state.day}. Simulation halted immediately.`
                    : `Team Energy hit 0% on Day ${state.day}. Simulation halted immediately.`}
                </p>
              </div>
            </div>

            {isWin && (
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-wider text-cyan-300">
                  Final Grade
                </div>
                <div className="font-display text-3xl font-extrabold text-white">
                  {report.grade}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {/* Summary Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Award className="h-3.5 w-3.5 text-purple-400" />
                Final Score
              </div>
              <div className="mt-1 font-mono-num text-xl font-bold text-white">
                {report.finalScore} / 100
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Wallet className="h-3.5 w-3.5 text-indigo-400" />
                Final Budget
              </div>
              <div className="mt-1 font-mono-num text-xl font-bold text-white">
                {formatCurrency(report.finalBudget)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Flame className="h-3.5 w-3.5 text-cyan-400" />
                Crowd Hype
              </div>
              <div className="mt-1 font-mono-num text-xl font-bold text-white">
                {report.finalHype}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />
                Team Energy
              </div>
              <div className="mt-1 font-mono-num text-xl font-bold text-white">
                {report.finalEnergy}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                Crises Handled
              </div>
              <div className="mt-1 font-mono-num text-xl font-bold text-white">
                {report.crisesHandled} / {report.totalCrisesFaced}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-xs text-slate-400">AI Decisions</div>
              <div className="mt-1 font-mono-num text-xl font-bold text-white">
                {report.decisionsCount} turns
              </div>
            </div>
          </div>

          {/* Recent AI Decisions Recap */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent Autonomous Decisions
            </h3>
            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
              {keyDecisions.map((item) => (
                <div
                  key={item.day}
                  className="flex items-center justify-between rounded-lg bg-slate-950/70 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-mono-num font-bold text-indigo-400">
                      Day {item.day}:
                    </span>{' '}
                    <span className="text-slate-200">{item.aiDecision.action.name}</span>
                  </div>
                  {item.crisis && (
                    <span className="rounded bg-rose-500/15 px-2 py-0.5 text-[10px] text-rose-300">
                      {item.crisis.title}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Inspect Dashboard
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition hover:brightness-110"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
