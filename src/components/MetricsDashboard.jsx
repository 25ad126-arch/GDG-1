import React from 'react';
import {
  Calendar,
  Wallet,
  Flame,
  BatteryCharging,
  ClipboardCheck,
  Activity,
} from 'lucide-react';
import { clamp, formatCurrency, FESTIVAL_STATUS } from '../engine/constants';

function DeltaBadge({ value, suffix = '', isCurrency = false }) {
  if (value === 0 || value === undefined || value === null) {
    return <span className="text-xs text-slate-500">No change</span>;
  }
  const positive = value > 0;
  const formatted = isCurrency
    ? `${positive ? '+' : ''}${formatCurrency(value)}`
    : `${positive ? '+' : ''}${value}${suffix}`;

  return (
    <span
      className={`font-mono-num text-xs font-medium ${
        positive ? 'text-emerald-400' : 'text-rose-400'
      }`}
    >
      {formatted} today
    </span>
  );
}

export default function MetricsDashboard({ state, latestEntry }) {
  const dayPct = clamp((state.day / state.totalDays) * 100, 0, 100);
  const budgetPct = clamp(
    (state.budget / state.preset.maxBudgetReference) * 100,
    0,
    100
  );
  const deadlinesTotal = state.preset.initialDeadlines;
  const completedDeadlines = Math.max(0, deadlinesTotal - state.remainingDeadlines);
  const deadlinePct = clamp((completedDeadlines / deadlinesTotal) * 100, 0, 100);

  const isLowBudget = state.budget < 5000;
  const isLowEnergy = state.teamEnergy <= 28;

  const statusColor =
    state.status === FESTIVAL_STATUS.BANKRUPT ||
    state.status === FESTIVAL_STATUS.BURNOUT
      ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
      : state.status === FESTIVAL_STATUS.CRISIS
      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
      : state.status === FESTIVAL_STATUS.COMPLETED ||
        state.status === FESTIVAL_STATUS.SHOWTIME
      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
      : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300';

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {/* 1. Current Day */}
      <div className="group rounded-2xl border border-indigo-500/20 bg-slate-900/75 p-4 backdrop-blur-md transition hover:border-indigo-400/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Current Day
          </span>
          <Calendar className="h-4 w-4 text-indigo-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono-num text-2xl font-bold text-white">
            Day {state.day}
          </span>
          <span className="font-mono-num text-xs text-slate-400">
            / {state.totalDays}
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
            style={{ width: `${dayPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">
          {state.totalDays - state.day} days until fest finale
        </p>
      </div>

      {/* 2. Available Budget */}
      <div
        className={`rounded-2xl border p-4 backdrop-blur-md transition ${
          isLowBudget
            ? 'border-rose-500/50 bg-rose-950/25'
            : 'border-purple-500/20 bg-slate-900/75 hover:border-purple-400/40'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Available Budget
          </span>
          <Wallet
            className={`h-4 w-4 ${isLowBudget ? 'text-rose-400' : 'text-purple-400'}`}
          />
        </div>
        <div className="mt-2 font-mono-num text-2xl font-bold text-white">
          {formatCurrency(state.budget)}
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isLowBudget
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-purple-500 to-indigo-400'
            }`}
            style={{ width: `${budgetPct}%` }}
          />
        </div>
        <div className="mt-2">
          <DeltaBadge value={latestEntry?.budgetDelta} isCurrency />
        </div>
      </div>

      {/* 3. Crowd Hype */}
      <div className="rounded-2xl border border-cyan-500/20 bg-slate-900/75 p-4 backdrop-blur-md transition hover:border-cyan-400/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Crowd Hype
          </span>
          <Flame className="h-4 w-4 text-cyan-400" />
        </div>
        <div className="mt-2 font-mono-num text-2xl font-bold text-white">
          {state.crowdHype}%
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-300 transition-all duration-500"
            style={{ width: `${state.crowdHype}%` }}
          />
        </div>
        <div className="mt-2">
          <DeltaBadge value={latestEntry?.hypeDelta} suffix="%" />
        </div>
      </div>

      {/* 4. Team Energy */}
      <div
        className={`rounded-2xl border p-4 backdrop-blur-md transition ${
          isLowEnergy
            ? 'border-rose-500/50 bg-rose-950/25 animate-pulse'
            : 'border-emerald-500/20 bg-slate-900/75 hover:border-emerald-400/40'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Team Energy
          </span>
          <BatteryCharging
            className={`h-4 w-4 ${
              isLowEnergy ? 'text-rose-400' : 'text-emerald-400'
            }`}
          />
        </div>
        <div className="mt-2 font-mono-num text-2xl font-bold text-white">
          {state.teamEnergy}%
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isLowEnergy
                ? 'bg-rose-500'
                : state.teamEnergy < 50
                ? 'bg-amber-400'
                : 'bg-gradient-to-r from-emerald-500 to-cyan-400'
            }`}
            style={{ width: `${state.teamEnergy}%` }}
          />
        </div>
        <div className="mt-2">
          <DeltaBadge value={latestEntry?.energyDelta} suffix="%" />
        </div>
      </div>

      {/* 5. Remaining Deadlines */}
      <div className="rounded-2xl border border-blue-500/20 bg-slate-900/75 p-4 backdrop-blur-md transition hover:border-blue-400/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Deadlines Left
          </span>
          <ClipboardCheck className="h-4 w-4 text-blue-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono-num text-2xl font-bold text-white">
            {state.remainingDeadlines}
          </span>
          <span className="text-xs text-slate-400">tasks</span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
            style={{ width: `${deadlinePct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">
          {completedDeadlines} / {deadlinesTotal} milestones cleared
        </p>
      </div>

      {/* 6. Festival Status */}
      <div className="rounded-2xl border border-indigo-500/20 bg-slate-900/75 p-4 backdrop-blur-md transition hover:border-indigo-400/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Festival Status
          </span>
          <Activity className="h-4 w-4 text-purple-400" />
        </div>
        <div className="mt-3">
          <span
            className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${statusColor}`}
          >
            {state.status}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <span>Crises Handled</span>
          <span className="font-mono-num font-semibold text-cyan-300">
            {state.crisesHandled} / {state.totalCrisesFaced}
          </span>
        </div>
        <p className="mt-1 truncate text-[11px] text-slate-500">
          {state.preset.name}
        </p>
      </div>
    </section>
  );
}
