export const TOTAL_DAYS = 15;

export const SCENARIO_PRESETS = {
  standard: {
    id: 'standard',
    name: 'Standard College Fest',
    description: 'Balanced budget, moderate initial hype, and 12 core milestones.',
    initialBudget: 25000,
    maxBudgetReference: 35000,
    initialHype: 38,
    initialEnergy: 85,
    initialDeadlines: 12,
    crisisProbability: 0.62,
  },
  mega: {
    id: 'mega',
    name: 'Mega Tech & Music Fest',
    description: 'Larger budget, higher hype potential, but 15 deadlines & frequent crises.',
    initialBudget: 40000,
    maxBudgetReference: 55000,
    initialHype: 50,
    initialEnergy: 80,
    initialDeadlines: 15,
    crisisProbability: 0.72,
  },
  shoestring: {
    id: 'shoestring',
    name: 'Shoestring Indie Fest',
    description: 'Tight $15,000 budget & high pressure — tests AI resourcefulness.',
    initialBudget: 15000,
    maxBudgetReference: 25000,
    initialHype: 30,
    initialEnergy: 75,
    initialDeadlines: 10,
    crisisProbability: 0.65,
  },
};

export const FESTIVAL_STATUS = {
  READY: 'Ready to Launch',
  PLANNING: 'Early Planning',
  MOMENTUM: 'Momentum Building',
  CRISIS: 'Crisis Response',
  CRUNCH: 'Final Crunch',
  SHOWTIME: 'Showtime Ready',
  BANKRUPT: 'Bankrupt',
  BURNOUT: 'Team Burnout',
  COMPLETED: 'Festival Complete',
};

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function formatCurrency(amount) {
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(amount)).toLocaleString('en-US')}`;
}
