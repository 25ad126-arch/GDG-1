import { clamp } from './constants.js';

/**
 * Autonomous AI Decision-Making Module (LLM-Adapter Ready)
 *
 * Kept strictly decoupled from UI and simulation state mutation so an external
 * LLM endpoint (e.g., Gemini / FastAPI) can replace `evaluateWithHeuristics`
 * without changing the simulation loop.
 */

export const INITIAL_STRATEGY_WEIGHTS = {
  budgetCaution: 0.5,
  hypeDrive: 0.55,
  teamCare: 0.55,
  crisisReadiness: 0.6,
  deadlineFocus: 0.55,
};

export const ACTION_CATALOG = [
  {
    id: 'pitch_replacement_sponsors',
    tag: 'sponsor_search',
    name: 'Pitch Replacement Sponsors & Alumni Fund',
    category: 'Finance',
    effects: { budget: 5200, hype: 3, energy: -7, deadlines: -1 },
    summary: 'Mobilizes alumni network and local startups for rapid co-title sponsorship.',
  },
  {
    id: 'cut_non_essential_costs',
    tag: 'cost_cut',
    name: 'Reduce Unnecessary Expenses & Reallocate',
    category: 'Finance',
    effects: { budget: 3100, hype: -2, energy: -3, deadlines: 0 },
    summary: 'Trims decorative overhead and renegotiates vendor retainers to protect runway.',
  },
  {
    id: 'secure_indoor_venue',
    tag: 'indoor_venue',
    name: 'Arrange Indoor Auditorium & Protect Gear',
    category: 'Operations',
    effects: { budget: -1400, hype: 8, energy: -6, deadlines: -1 },
    summary: 'Shifts main stage to the covered Convocation Hall and tarps outdoor rigs.',
  },
  {
    id: 'emergency_tech_repair',
    tag: 'equipment_repair',
    name: 'Deploy Backup Audio Rig & Tech Repair',
    category: 'Operations',
    effects: { budget: -1900, hype: 7, energy: -5, deadlines: -1 },
    summary: 'Brings in certified AV technicians and backup line-array speakers.',
  },
  {
    id: 'promo_and_ticket_offers',
    tag: 'promo_blitz',
    name: 'Launch Flash Ticket Offers & Influencer Blitz',
    category: 'Marketing',
    effects: { budget: 2400, hype: 14, energy: -6, deadlines: -1 },
    summary: 'Rolls out 24-hour group bundles and campus creator reels to spike ticket velocity.',
  },
  {
    id: 'redistribute_and_rest',
    tag: 'redistribute_work',
    name: 'Redistribute Workload & Schedule Team Breaks',
    category: 'People',
    effects: { budget: -500, hype: 1, energy: 20, deadlines: 0 },
    summary: 'Rotates shifts, brings in junior volunteers, and mandates a recovery block.',
  },
  {
    id: 'onboard_backup_vendors',
    tag: 'backup_vendors',
    name: 'Onboard Local Food Trucks & Pop-Up Stalls',
    category: 'Logistics',
    effects: { budget: 1400, hype: 7, energy: -4, deadlines: -1 },
    summary: 'Contracts three local street-food collectives with revenue-share terms.',
  },
  {
    id: 'crowd_control_surge',
    tag: 'crowd_control',
    name: 'Deploy Crowd Control & Express Check-In Lanes',
    category: 'Safety & Ops',
    effects: { budget: -1100, hype: 5, energy: 6, deadlines: -2 },
    summary: 'Adds QR fast-track gates and campus marshals to safely absorb crowd surge.',
  },
  {
    id: 'sprint_core_deadlines',
    tag: 'deadline_sprint',
    name: 'Focused Milestone Sprint',
    category: 'Execution',
    effects: { budget: -700, hype: 4, energy: -8, deadlines: -3 },
    summary: 'Clears critical-path permits, artist riders, and stage schedules efficiently.',
  },
  {
    id: 'vip_merch_push',
    tag: 'revenue_hype',
    name: 'VIP Pass Upgrade & Merch Pre-Order Drop',
    category: 'Marketing',
    effects: { budget: 3000, hype: 9, energy: -5, deadlines: -1 },
    summary: 'Monetizes existing hype with backstage pass tiers and limited-edition hoodies.',
  },
];

/**
 * Step 1 & 2: Observe current state & identify active problems.
 */
function analyzeSituation(state) {
  const problems = [];
  const daysLeft = state.totalDays - state.day + 1;

  if (state.activeCrisis) {
    problems.push({
      code: 'ACTIVE_CRISIS',
      severity: state.activeCrisis.severity === 'critical' ? 3 : 2,
      label: `Active Crisis: ${state.activeCrisis.title}`,
    });
  }
  if (state.budget < 5000) {
    problems.push({
      code: 'CRITICAL_BUDGET',
      severity: 3,
      label: `Critical Budget Runway ($${Math.round(state.budget).toLocaleString()})`,
    });
  } else if (state.budget < 10000) {
    problems.push({
      code: 'LOW_BUDGET',
      severity: 2,
      label: 'Tightening Budget Reserves',
    });
  }
  if (state.teamEnergy <= 28) {
    problems.push({
      code: 'CRITICAL_ENERGY',
      severity: 3,
      label: `Severe Burnout Risk (${Math.round(state.teamEnergy)}% energy)`,
    });
  } else if (state.teamEnergy <= 48) {
    problems.push({
      code: 'LOW_ENERGY',
      severity: 2,
      label: `Declining Team Stamina (${Math.round(state.teamEnergy)}%)`,
    });
  }
  if (state.remainingDeadlines > daysLeft * 1.1 && state.remainingDeadlines > 0) {
    problems.push({
      code: 'DEADLINE_CRUNCH',
      severity: 2,
      label: `${state.remainingDeadlines} deadlines vs ${daysLeft} days left`,
    });
  }
  if (state.crowdHype < 45) {
    problems.push({
      code: 'LOW_HYPE',
      severity: 1.5,
      label: `Below-target Crowd Hype (${Math.round(state.crowdHype)}%)`,
    });
  }

  return problems;
}

/**
 * Step 3 & 4: Score candidate actions using multi-objective utility + learned weights.
 */
function scoreAction(action, state, problems, weights, recentActions) {
  let score = 10;
  const e = action.effects;

  // Prevent bankruptcy from spending actions when cash is critically low
  if (state.budget + e.budget <= 800 && e.budget < 0) {
    return -999;
  }
  // Prevent burnout from high-strain actions when energy is critically low
  if (state.teamEnergy + e.energy <= 10 && e.energy < 0) {
    return -500;
  }

  // Crisis matching bonus
  if (state.activeCrisis && state.activeCrisis.recommendedTags.includes(action.tag)) {
    score += 42 * (0.7 + weights.crisisReadiness);
  }

  // Budget urgency
  const budgetUrgency =
    state.budget < 5000 ? 2.8 : state.budget < 10000 ? 1.6 : 0.7;
  score += (e.budget / 1000) * 4.2 * budgetUrgency * (0.6 + weights.budgetCaution);

  // Energy urgency
  const energyUrgency =
    state.teamEnergy <= 28 ? 3.2 : state.teamEnergy <= 48 ? 1.8 : 0.6;
  score += e.energy * 1.15 * energyUrgency * (0.6 + weights.teamCare);

  // Hype drive
  const hypeUrgency =
    state.crowdHype < 40 ? 1.9 : state.crowdHype < 70 ? 1.2 : 0.7;
  score += e.hype * 1.4 * hypeUrgency * (0.6 + weights.hypeDrive);

  // Deadline progress
  const daysLeft = Math.max(1, state.totalDays - state.day + 1);
  const deadlineUrgency =
    state.remainingDeadlines > 0
      ? clamp(state.remainingDeadlines / daysLeft, 0.5, 2.5)
      : 0;
  score += -e.deadlines * 7.5 * deadlineUrgency * (0.6 + weights.deadlineFocus);

  // Slight diversity penalty if the exact same action was used yesterday
  if (recentActions.length > 0 && recentActions[recentActions.length - 1] === action.id) {
    score -= 12;
  }

  return Math.round(score * 10) / 10;
}

/**
 * Main Autonomous Decision Entry Point.
 * Returns structured observation, reasoning, alternatives, and chosen action.
 */
export function decideNextAction(state, history = [], strategyWeights = INITIAL_STRATEGY_WEIGHTS) {
  const problems = analyzeSituation(state);
  const recentActions = history.slice(-2).map((h) => h.aiDecision?.actionId);

  const evaluated = ACTION_CATALOG.map((action) => ({
    action,
    score: scoreAction(action, state, problems, strategyWeights, recentActions),
  })).sort((a, b) => b.score - a.score);

  const chosen = evaluated[0].action;
  const topAlternatives = evaluated.slice(0, 3).map((item) => ({
    id: item.action.id,
    name: item.action.name,
    score: item.score,
  }));

  const primaryProblem =
    problems.length > 0
      ? problems.sort((a, b) => b.severity - a.severity)[0].label
      : 'Nominal operations — optimizing hype & milestone completion';

  const observation = `Day ${state.day}/${state.totalDays}: Budget $${Math.round(
    state.budget
  ).toLocaleString()}, Hype ${Math.round(state.crowdHype)}%, Energy ${Math.round(
    state.teamEnergy
  )}%, Deadlines ${state.remainingDeadlines}.`;

  const reasoningSummary = state.activeCrisis
    ? `Detected "${state.activeCrisis.title}". Prioritized "${chosen.name}" (utility ${evaluated[0].score}) to neutralize crisis fallout while safeguarding ${
        state.budget < 7000 ? 'budget runway' : state.teamEnergy < 40 ? 'team stamina' : 'festival momentum'
      }.`
    : `${primaryProblem}. Selected "${chosen.name}" (utility ${evaluated[0].score}) based on current resource trajectory and learned strategy weights.`;

  return {
    actionId: chosen.id,
    action: chosen,
    observation,
    problemsDetected: problems.map((p) => p.label),
    alternativesConsidered: topAlternatives,
    reasoningSummary,
    strategySnapshot: { ...strategyWeights },
  };
}

/**
 * Step 5: Learn from previous day's outcome and adjust strategy weights.
 */
export function learnFromOutcome(prevState, nextState, decision, currentWeights) {
  const next = { ...currentWeights };
  const notes = [];

  if (nextState.budget < prevState.budget && nextState.budget < 8000) {
    next.budgetCaution = clamp(next.budgetCaution + 0.08, 0.2, 1.0);
    notes.push('Raised Budget Caution (+0.08) due to shrinking cash reserve');
  } else if (nextState.budget > prevState.budget + 1500) {
    next.budgetCaution = clamp(next.budgetCaution - 0.02, 0.2, 1.0);
  }

  if (nextState.teamEnergy < 35) {
    next.teamCare = clamp(next.teamCare + 0.09, 0.2, 1.0);
    notes.push('Boosted Team Care (+0.09) to prevent burnout spiral');
  } else if (nextState.teamEnergy > 75 && decision.action.effects.energy > 0) {
    next.teamCare = clamp(next.teamCare - 0.03, 0.2, 1.0);
  }

  if (nextState.crowdHype - prevState.crowdHype >= 8) {
    next.hypeDrive = clamp(next.hypeDrive + 0.05, 0.2, 1.0);
    notes.push('Reinforced Hype Drive (+0.05) after strong audience response');
  }

  if (prevState.activeCrisis && nextState.crisisHandledDelta > 0) {
    next.crisisReadiness = clamp(next.crisisReadiness + 0.04, 0.2, 1.0);
    notes.push('Updated Crisis Readiness (+0.04) from successful mitigation');
  }

  if (nextState.remainingDeadlines > 4 && nextState.day >= 10) {
    next.deadlineFocus = clamp(next.deadlineFocus + 0.07, 0.2, 1.0);
    notes.push('Increased Deadline Focus (+0.07) entering final stretch');
  }

  if (notes.length === 0) {
    notes.push('Strategy weights validated — steady-state reinforcement');
  }

  return {
    updatedWeights: next,
    learningNote: notes.join('; '),
  };
}
