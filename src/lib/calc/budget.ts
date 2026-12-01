/**
 * Business budget planner.
 * Each line has an annual budget phased across 12 months (evenly or by a
 * seasonal profile). Year-to-date budget is the phased budget for elapsed months.
 * Full-year forecast defaults to actual-to-date plus the remaining phased budget.
 * Variance sign convention: positive = favourable (more revenue or less cost).
 */

export type Profile = 'even' | 'q4-heavy' | 'summer-peak' | 'front-loaded';

export const PROFILES: Record<Profile, { label: string; weights: number[] }> = {
  even: { label: 'Even', weights: Array(12).fill(1) },
  'q4-heavy': { label: 'Stronger final quarter', weights: [0.8, 0.8, 0.9, 0.9, 0.9, 1, 1, 1, 1.1, 1.2, 1.3, 1.1] },
  'summer-peak': { label: 'Summer peak', weights: [0.7, 0.7, 0.9, 1, 1.2, 1.3, 1.4, 1.3, 1.1, 0.9, 0.8, 0.7] },
  'front-loaded': { label: 'Front-loaded', weights: [1.3, 1.2, 1.2, 1.1, 1, 1, 0.9, 0.9, 0.9, 0.8, 0.8, 0.9] },
};

export interface BudgetLine {
  id: string;
  name: string;
  type: 'revenue' | 'cost';
  annual: number;
  profile: Profile;
  actualYtd: number | null;
  forecastOverride: number | null;
}

export function phase(annual: number, profile: Profile): number[] {
  const w = PROFILES[profile].weights;
  const t = w.reduce((s, x) => s + x, 0);
  return w.map((x) => (annual * x) / t);
}

export function budgetCalc(lines: BudgetLine[], monthsElapsed: number) {
  const rows = lines.map((l) => {
    const monthly = phase(l.annual, l.profile);
    const budgetYtd = monthly.slice(0, monthsElapsed).reduce((s, x) => s + x, 0);
    const actual = l.actualYtd ?? 0;
    const remaining = l.annual - budgetYtd;
    const forecast = l.forecastOverride ?? actual + remaining;
    const sign = l.type === 'revenue' ? 1 : -1;
    return {
      ...l,
      monthly,
      quarterly: [0, 1, 2, 3].map((q) => monthly.slice(q * 3, q * 3 + 3).reduce((s, x) => s + x, 0)),
      budgetYtd,
      ytdVariance: l.actualYtd === null ? null : sign * (actual - budgetYtd),
      forecast,
      fyVariance: sign * (forecast - l.annual),
    };
  });
  const tot = (type: 'revenue' | 'cost', k: 'annual' | 'budgetYtd' | 'forecast') =>
    rows.filter((r) => r.type === type).reduce((s, r) => s + (r[k] as number), 0);
  const actualTot = (type: 'revenue' | 'cost') => rows.filter((r) => r.type === type).reduce((s, r) => s + (r.actualYtd ?? 0), 0);
  const revenue = { annual: tot('revenue', 'annual'), ytd: tot('revenue', 'budgetYtd'), actual: actualTot('revenue'), forecast: tot('revenue', 'forecast') };
  const cost = { annual: tot('cost', 'annual'), ytd: tot('cost', 'budgetYtd'), actual: actualTot('cost'), forecast: tot('cost', 'forecast') };
  const monthlyNet = Array.from({ length: 12 }, (_, m) =>
    rows.reduce((s, r) => s + (r.type === 'revenue' ? 1 : -1) * r.monthly[m], 0),
  );
  return {
    rows,
    revenue,
    cost,
    profit: {
      annual: revenue.annual - cost.annual,
      ytd: revenue.ytd - cost.ytd,
      actual: revenue.actual - cost.actual,
      forecast: revenue.forecast - cost.forecast,
    },
    monthlyNet,
  };
}
