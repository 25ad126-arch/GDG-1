import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Cpu,
  Zap,
  Sparkles,
} from 'lucide-react';
import { SCENARIO_PRESETS } from '../engine/constants';

export default function HeaderBar({
  gamePhase,
  day,
  totalDays,
  speedMs,
  presetId,
  onStart,
  onPause,
  onResume,
  onRestart,
  onStep,
  onChangeSpeed,
  onChangePreset,
}) {
  const isFinished = gamePhase === 'won' || gamePhase === 'gameover';
  const canChangePreset = gamePhase === 'idle';

  return (
    <header className="sticky top-0 z-30 border-b border-indigo-500/20 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 shadow-lg shadow-purple-500/25">
            <Cpu className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                FestPilot <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">AI</span>
              </h1>
              <span className="hidden rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300 sm:inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Autonomous Sim
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Autonomous College Fest Manager • Day {day} of {totalDays}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Scenario Selector */}
          <select
            aria-label="Select Scenario Preset"
            value={presetId}
            disabled={!canChangePreset}
            onChange={(e) => onChangePreset(e.target.value)}
            className="rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 outline-none transition focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {Object.values(SCENARIO_PRESETS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>

          {/* Speed Selector */}
          <div className="flex items-center rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5 text-xs">
            {[
              { label: '1x', ms: 1600 },
              { label: '2x', ms: 900 },
              { label: '4x', ms: 420 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onChangeSpeed(opt.ms)}
                className={`rounded-md px-2.5 py-1.5 font-mono-num font-medium transition ${
                  speedMs === opt.ms
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Primary Play / Pause / Resume */}
          {gamePhase === 'idle' && (
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Game
            </button>
          )}

          {gamePhase === 'running' && (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 transition hover:bg-amber-500/25"
            >
              <Pause className="h-4 w-4 fill-current" />
              Pause
            </button>
          )}

          {gamePhase === 'paused' && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              Resume
            </button>
          )}

          {/* Step 1 Day button (available when paused or idle) */}
          {!isFinished && gamePhase !== 'running' && (
            <button
              type="button"
              onClick={onStep}
              title="Advance 1 Day manually to inspect AI reasoning"
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <StepForward className="h-4 w-4" />
              Step 1 Day
            </button>
          )}

          {/* Restart */}
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>

          {gamePhase === 'running' && (
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 lg:inline-flex">
              <Zap className="h-3 w-3 animate-pulse" />
              AI Active
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
