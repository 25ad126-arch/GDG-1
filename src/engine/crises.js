/**
 * Random Crisis Generator
 * Defines 8 distinct college festival crisis scenarios with measurable impacts
 * on budget, crowd hype, team energy, and remaining deadlines.
 */

export const CRISIS_CATALOG = [
  {
    id: 'sponsor_withdraws',
    title: 'Main Sponsor Withdraws',
    category: 'Finance',
    severity: 'critical',
    description:
      'TechCorp abruptly pulled their title sponsorship due to quarterly budget cuts, leaving a major funding gap.',
    effects: {
      budget: -6500,
      hype: -8,
      energy: -6,
      deadlines: 1,
    },
    recommendedTags: ['sponsor_search', 'cost_cut'],
  },
  {
    id: 'heavy_rain',
    title: 'Sudden Heavy Rain',
    category: 'Weather',
    severity: 'high',
    description:
      'Unseasonal torrential rain is flooding the main outdoor quad, threatening sound gear and attendance.',
    effects: {
      budget: -1800,
      hype: -11,
      energy: -8,
      deadlines: 1,
    },
    recommendedTags: ['indoor_venue', 'protect_gear'],
  },
  {
    id: 'stage_failure',
    title: 'Stage Equipment Failure',
    category: 'Operations',
    severity: 'high',
    description:
      'The main PA mixer and truss lighting rig shorted out during technical rehearsal.',
    effects: {
      budget: -3200,
      hype: -9,
      energy: -7,
      deadlines: 1,
    },
    recommendedTags: ['equipment_repair', 'cost_cut'],
  },
  {
    id: 'ticket_drop',
    title: 'Ticket Sales Decrease',
    category: 'Marketing',
    severity: 'medium',
    description:
      'Early-bird pass momentum stalled after a competing regional concert announced lower student pricing.',
    effects: {
      budget: -2400,
      hype: -12,
      energy: -3,
      deadlines: 0,
    },
    recommendedTags: ['promo_blitz', 'ticket_offers'],
  },
  {
    id: 'team_burnout',
    title: 'Team Member Burnout',
    category: 'People',
    severity: 'high',
    description:
      'Three core student coordinators hit exhaustion after pulling back-to-back all-nighters.',
    effects: {
      budget: -400,
      hype: -4,
      energy: -18,
      deadlines: 2,
    },
    recommendedTags: ['redistribute_work', 'team_breaks'],
  },
  {
    id: 'vendor_cancel',
    title: 'Food Vendor Cancellation',
    category: 'Logistics',
    severity: 'medium',
    description:
      'The primary food court caterer canceled 72 hours ahead due to a fleet breakdown.',
    effects: {
      budget: -1500,
      hype: -8,
      energy: -5,
      deadlines: 1,
    },
    recommendedTags: ['backup_vendors', 'promo_blitz'],
  },
  {
    id: 'unexpected_expenses',
    title: 'Unexpected Expenses',
    category: 'Finance',
    severity: 'medium',
    description:
      'Campus safety & municipal noise-permit surcharges arrived with immediate payment terms.',
    effects: {
      budget: -4200,
      hype: -2,
      energy: -4,
      deadlines: 1,
    },
    recommendedTags: ['cost_cut', 'sponsor_search'],
  },
  {
    id: 'crowd_surge',
    title: 'Sudden Increase in Crowd',
    category: 'Safety & Ops',
    severity: 'medium',
    description:
      'A viral campus reel caused projected attendance to surge by 40%, straining security and queues.',
    effects: {
      budget: -1600,
      hype: 12, // Hype increases, but energy and deadlines take a hit!
      energy: -12,
      deadlines: 2,
    },
    recommendedTags: ['crowd_control', 'redistribute_work'],
  },
];

/**
 * Rolls a random crisis for the given day, avoiding repeating yesterday's crisis.
 */
export function rollDailyCrisis(day, state, lastCrisisId = null) {
  // Day 1 is setup/kickoff — give a small chance or let crises ramp from Day 2+
  const baseProb = day === 1 ? 0.25 : state.preset.crisisProbability;
  if (Math.random() > baseProb) {
    return null;
  }

  // Filter out immediately preceding crisis and avoid crowd_surge if hype is already tiny
  const candidates = CRISIS_CATALOG.filter((c) => {
    if (c.id === lastCrisisId) return false;
    if (c.id === 'crowd_surge' && state.crowdHype < 30) return false;
    return true;
  });

  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}
