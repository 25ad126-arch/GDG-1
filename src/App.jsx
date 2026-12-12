import React, { useState, useEffect, useCallback } from 'react';
import HeaderBar from './components/HeaderBar';
import MetricsDashboard from './components/MetricsDashboard';
import SimulationCharts from './components/SimulationCharts';
import CrisisPopup from './components/CrisisPopup';
import AIActivityLog from './components/AIActivityLog';
import AIStrategyPanel from './components/AIStrategyPanel';
import FinalReportModal from './components/FinalReportModal';
import { createInitialState, advanceDay } from './engine/simulation';

export default function App() {
  const [presetId, setPresetId] = useState('standard');
  const [state, setState] = useState(() => createInitialState('standard'));
  const [speedMs, setSpeedMs] = useState(1600);
  const [dismissedCrisisDay, setDismissedCrisisDay] = useState(null);
  const [reportDismissed, setReportDismissed] = useState(false);

  const latestEntry = state.history[state.history.length - 1];
  const isFinished = state.gamePhase === 'won' || state.gamePhase === 'gameover';
  const showReportModal = isFinished && !reportDismissed;

  // Auto-advance simulation loop when running
  useEffect(() => {
    if (state.gamePhase !== 'running') return;

    const timer = setInterval(() => {
      setState((prev) => {
        if (prev.gamePhase !== 'running') return prev;
        return advanceDay(prev);
      });
    }, speedMs);

    return () => clearInterval(timer);
  }, [state.gamePhase, speedMs]);

  const handleStart = useCallback(() => {
    setDismissedCrisisDay(null);
    setReportDismissed(false);
    setState((prev) => ({
      ...advanceDay({ ...prev, gamePhase: 'running' }),
      gamePhase:
        prev.day + 1 >= prev.totalDays ? 'won' : 'running',
    }));
  }, []);

  const handlePause = useCallback(() => {
    setState((prev) =>
      prev.gamePhase === 'running' ? { ...prev, gamePhase: 'paused' } : prev
    );
  }, []);

  const handleResume = useCallback(() => {
    setState((prev) =>
      prev.gamePhase === 'paused' ? { ...prev, gamePhase: 'running' } : prev
    );
  }, []);

  const handleStep = useCallback(() => {
    setDismissedCrisisDay(null);
    setState((prev) => advanceDay(prev));
  }, []);

  const handleRestart = useCallback(() => {
    setReportDismissed(false);
    setDismissedCrisisDay(null);
    setState(createInitialState(presetId));
  }, [presetId]);

  const handleChangePreset = useCallback((newPresetId) => {
    setPresetId(newPresetId);
    setReportDismissed(false);
    setDismissedCrisisDay(null);
    setState(createInitialState(newPresetId));
  }, []);

  const showCrisisBanner =
    latestEntry?.crisis && dismissedCrisisDay !== latestEntry.day;

  return (
    <div className="min-h-screen bg-[#060814] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Subtle ambient background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-purple-600/15 blur-3xl" />
        <div className="absolute top-1/3 right-1/5 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <HeaderBar
        gamePhase={state.gamePhase}
        day={state.day}
        totalDays={state.totalDays}
        speedMs={speedMs}
        presetId={presetId}
        onStart={handleStart}
        onPause={handlePause}
        onResume={handleResume}
        onRestart={handleRestart}
        onStep={handleStep}
        onChangeSpeed={setSpeedMs}
        onChangePreset={handleChangePreset}
      />

      <main className="relative z-10 mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {/* Finished Banner (if user closed modal to inspect charts) */}
        {isFinished && !showReportModal && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/40 bg-indigo-950/60 px-4 py-3 backdrop-blur-md">
            <span className="text-sm font-medium text-cyan-200">
              Simulation ended ({state.status}). Inspecting post-game analytics.
            </span>
            <button
              type="button"
              onClick={() => setReportDismissed(false)}
              className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:brightness-110"
            >
              View Final Report
            </button>
          </div>
        )}

        {/* Crisis Notification Popup */}
        {showCrisisBanner && (
          <CrisisPopup
            crisisEntry={latestEntry}
            onDismiss={() => setDismissedCrisisDay(latestEntry.day)}
          />
        )}

        {/* Top KPI Metrics Dashboard */}
        <MetricsDashboard state={state} latestEntry={latestEntry} />

        {/* Charts Row */}
        <SimulationCharts history={state.history} />

        {/* AI Activity Log + Strategy Learning Panel */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AIActivityLog history={state.history} />
          </div>
          <div>
            <AIStrategyPanel
              strategyWeights={state.strategyWeights}
              latestEntry={latestEntry}
              preset={state.preset}
            />
          </div>
        </div>
      </main>

      {showReportModal && (
        <FinalReportModal
          state={state}
          onRestart={handleRestart}
          onClose={() => setReportDismissed(true)}
        />
      )}
    </div>
  );
}
