import {
  TOTAL_DAYS,
  SCENARIO_PRESETS,
  FESTIVAL_STATUS,
  clamp,
} from './constants.js';
import { rollDailyCrisis } from './crises.js';
import {
  INITIAL_STRATEGY_WEIGHTS,
  decideNextAction,
  learnFromOutcome,
} from './aiAgent.js';

export function createInitialState(presetId = 'standard') {
  const preset = SCENARIO_PRESETS[presetId] || SCENARIO_PRESETS.standard;

  return {
    preset,
    day: 0,
    totalDays: TOTAL_DAYS,
    budget: preset.initialBudget,
    crowdHype: preset.initialHype,
    teamEnergy: preset.initialEnergy,
    remainingDeadlines: preset.initialDeadlines,
    status: FESTIVAL_STATUS.READY,
    gamePhase: 'idle', // 'idle' | 'running' | 'paused' | 'won' | 'gameover'
    gameOverReason: null, // 'bankruptcy' | 'burnout' | null
    activeCrisis: null,
    latestCrisisEvent: null,
    crisesHandled: 0,
    totalCrisesFaced: 0,
    lastCrisisId: null,
    strategyWeights: { ...INITIAL_STRATEGY_WEIGHTS },
    history: [
      {
        day: 0,
        budget: preset.initialBudget,
        crowdHype: preset.initialHype,
        teamEnergy: preset.initialEnergy,
        remainingDeadlines: preset.initialDeadlines,
        crisis: null,
        aiDecision: null,
        learningNote: 'Initialized autonomous event management weights.',
        budgetDelta: 0,
        hypeDelta: 0,
        energyDelta: 0,
      },
    ],
  };
}

function computeFestivalStatus(day, totalDays, budget, energy, hype, deadlines, activeCrisis) {
  if (budget <= 0) return FESTIVAL_STATUS.BANKRUPT;
  if (energy <= 0) return FESTIVAL_STATUS.BURNOUT;
  if (day >= totalDays) return FESTIVAL_STATUS.COMPLETED;
  if (activeCrisis) return FESTIVAL_STATUS.CRISIS;
  if (day >= 12 && deadlines <= 2 && hype >= 70) return FESTIVAL_STATUS.SHOWTIME;
  if (day >= 11) return FESTIVAL_STATUS.CRUNCH;
  if (hype >= 60) return FESTIVAL_STATUS.MOMENTUM;
  return FESTIVAL_STATUS.PLANNING;
}

export function calculatePerformanceReport(state) {
  const budgetScore = clamp((state.budget / state.preset.initialBudget) * 30, 0, 35);
  const hypeScore = state.crowdHype * 0.35;
  const energyScore = state.teamEnergy * 0.2;
  const crisisBonus = state.crisesHandled * 3.5;
  const deadlinePenalty = state.remainingDeadlines * 4;

  const rawScore = Math.round(
    clamp(budgetScore + hypeScore + energyScore + crisisBonus - deadlinePenalty, 0, 100)
  );

  let grade = 'C';
  if (rawScore >= 88) grade = 'S';
  else if (rawScore >= 76) grade = 'A';
  else if (rawScore >= 62) grade = 'B';

  return {
    finalScore: rawScore,
    grade,
    finalBudget: Math.round(state.budget),
    finalHype: Math.round(state.crowdHype),
    finalEnergy: Math.round(state.teamEnergy),
    remainingDeadlines: state.remainingDeadlines,
    crisesHandled: state.crisesHandled,
    totalCrisesFaced: state.totalCrisesFaced,
    decisionsCount: state.history.filter((h) => h.day > 0).length,
    isVictory: state.gamePhase === 'won',
    gameOverReason: state.gameOverReason,
  };
}

/**
 * Advances the simulation by 1 day (1 turn).
 * 1. Rolls & applies random crisis (if any)
 * 2. Invokes Autonomous AI Agent to observe, analyze, and select action
 * 3. Executes AI action + natural daily progression (ticket sales, baseline fatigue)
 * 4. Updates AI strategy weights via learning loop
 * 5. Checks Game Over or Victory conditions
 */
export function advanceDay(prevState) {
  if (prevState.gamePhase === 'won' || prevState.gamePhase === 'gameover') {
    return prevState;
  }

  const nextDay = prevState.day + 1;
  let budget = prevState.budget;
  let crowdHype = prevState.crowdHype;
  let teamEnergy = prevState.teamEnergy;
  let remainingDeadlines = prevState.remainingDeadlines;

  // 1. Roll random crisis
  const crisis = rollDailyCrisis(nextDay, prevState, prevState.lastCrisisId);
  let totalCrisesFaced = prevState.totalCrisesFaced;
  let lastCrisisId = prevState.lastCrisisId;

  if (crisis) {
    totalCrisesFaced += 1;
    lastCrisisId = crisis.id;
    budget += crisis.effects.budget;
    crowdHype = clamp(crowdHype + crisis.effects.hype, 0, 100);
    teamEnergy = clamp(teamEnergy + crisis.effects.energy, 0, 100);
    remainingDeadlines = Math.max(0, remainingDeadlines + crisis.effects.deadlines);
  }

  // Check if crisis itself pushed metrics to immediate collapse?
  // Even under crisis, AI gets its emergency response turn unless already <= 0?
  // Wait: let's let AI respond on the same day unless budget/energy is catastrophically <= -3000,
  // OR apply AI response and then check Game Over! That feels much fairer & shows AI crisis-solving.
  const preDecisionState = {
    ...prevState,
    day: nextDay,
    budget,
    crowdHype,
    teamEnergy,
    remainingDeadlines,
    activeCrisis: crisis,
  };

  // 2. Autonomous AI Agent observes, analyzes, and decides
  const aiDecision = decideNextAction(
    preDecisionState,
    prevState.history,
    prevState.strategyWeights
  );

  // 3. Execute AI decision effects
  const actionFx = aiDecision.action.effects;
  budget += actionFx.budget;
  crowdHype = clamp(crowdHype + actionFx.hype, 0, 100);
  teamEnergy = clamp(teamEnergy + actionFx.energy, 0, 100);
  remainingDeadlines = Math.max(0, remainingDeadlines + actionFx.deadlines);

  // Natural daily organic ticket revenue (scales with hype) & baseline ops fatigue
  const organicTicketRevenue = Math.round(crowdHype * 22);
  const dailyOpsBurn = -450;
  budget += organicTicketRevenue + dailyOpsBurn;

  // Natural slight daily deadline progress if team energy > 30
  if (teamEnergy > 30 && remainingDeadlines > 0 && actionFx.deadlines === 0) {
    remainingDeadlines = Math.max(0, remainingDeadlines - 1);
  }

  // Baseline daily energy drift (-2) unless team just rested
  if (actionFx.energy <= 0) {
    teamEnergy = clamp(teamEnergy - 2, 0, 100);
  }

  // Did AI resolve/handle the crisis?
  let crisesHandled = prevState.crisesHandled;
  let crisisHandledDelta = 0;
  if (crisis) {
    // Crisis counts as handled if AI survived the day and responded
    crisesHandled += 1;
    crisisHandledDelta = 1;
  }

  // 4. AI learns from outcome
  const { updatedWeights, learningNote } = learnFromOutcome(
    preDecisionState,
    {
      budget,
      crowdHype,
      teamEnergy,
      remainingDeadlines,
      day: nextDay,
      crisisHandledDelta,
    },
    aiDecision,
    prevState.strategyWeights
  );

  // 5. Check Game Over or Victory conditions
  let gamePhase = prevState.gamePhase === 'idle' ? 'paused' : prevState.gamePhase;
  let gameOverReason = null;

  if (budget <= 0) {
    budget = 0;
    gamePhase = 'gameover';
    gameOverReason = 'bankruptcy';
  } else if (teamEnergy <= 0) {
    teamEnergy = 0;
    gamePhase = 'gameover';
    gameOverReason = 'burnout';
  } else if (nextDay >= prevState.totalDays) {
    gamePhase = 'won';
  }

  const status = computeFestivalStatus(
    nextDay,
    prevState.totalDays,
    budget,
    teamEnergy,
    crowdHype,
    remainingDeadlines,
    crisis
  );

  const historyEntry = {
    day: nextDay,
    budget: Math.round(budget),
    crowdHype: Math.round(crowdHype),
    teamEnergy: Math.round(teamEnergy),
    remainingDeadlines,
    organicTicketRevenue,
    crisis,
    aiDecision,
    learningNote,
    budgetDelta: Math.round(budget - prevState.budget),
    hypeDelta: Math.round(crowdHype - prevState.crowdHype),
    energyDelta: Math.round(teamEnergy - prevState.teamEnergy),
  };

  return {
    ...prevState,
    day: nextDay,
    budget: Math.round(budget),
    crowdHype: Math.round(crowdHype),
    teamEnergy: Math.round(teamEnergy),
    remainingDeadlines,
    status,
    gamePhase,
    gameOverReason,
    activeCrisis: crisis,
    latestCrisisEvent: crisis ? { ...crisis, day: nextDay } : prevState.latestCrisisEvent,
    crisesHandled,
    totalCrisesFaced,
    lastCrisisId,
    strategyWeights: updatedWeights,
    history: [...prevState.history, historyEntry],
  };
}
