/**
 * Commission model.
 *
 * Each measure (revenue, gross profit, team) is scored as attainment = actual / target.
 * Attainment is turned into a payout percentage using banded rates: every 1% of
 * attainment inside a band earns `rate` × 1% of on-target commission (OTC).
 * Below the threshold a measure pays nothing. Payout per measure is capped.
 * The measures are then combined using their weightings.
 */

export interface Band {
  from: number; // attainment ratio, e.g. 1.0
  to: number | null; // null = no upper limit
  rate: number; // multiplier of OTC per unit attainment
}

export interface CommissionInput {
  otc: number; // on-target commission for the period (£)
  revenueTarget: number;
  revenueActual: number;
  gpTarget: number;
  gpActual: number;
  teamAttainment: number; // ratio
  weights: { revenue: number; gp: number; team: number }; // ratios, should total 1
  threshold: number; // ratio
  cap: number; // max payout ratio per measure, e.g. 2.0
  bands: Band[];
  stages: { label: string; share: number }[]; // payment stages, shares total 1
}

/** Payout ratio (of OTC) for a given attainment. */
export function payoutRatio(attainment: number, bands: Band[], threshold: number, cap: number): number {
  if (!(attainment >= threshold) || attainment <= 0) return 0;
  let paid = 0;
  for (const b of [...bands].sort((a, z) => a.from - z.from)) {
    const top = b.to ?? Infinity;
    if (attainment <= b.from) break;
    const portion = Math.min(attainment, top) - b.from;
    if (portion > 0) paid += portion * b.rate;
  }
  return Math.min(paid, cap);
}

export interface MeasureResult {
  key: 'revenue' | 'gp' | 'team';
  label: string;
  attainment: number | null;
  payoutRatio: number;
  weight: number;
  commission: number;
}

export function commissionCalc(i: CommissionInput) {
  const att = (a: number, t: number) => (t > 0 ? a / t : null);
  const raw: Omit<MeasureResult, 'payoutRatio' | 'commission'>[] = [
    { key: 'revenue', label: 'Revenue', attainment: att(i.revenueActual, i.revenueTarget), weight: i.weights.revenue },
    { key: 'gp', label: 'Gross profit', attainment: att(i.gpActual, i.gpTarget), weight: i.weights.gp },
    { key: 'team', label: 'Team performance', attainment: i.teamAttainment, weight: i.weights.team },
  ];
  const measures: MeasureResult[] = raw.map((m) => {
    const pr = m.attainment === null ? 0 : payoutRatio(m.attainment, i.bands, i.threshold, i.cap);
    return { ...m, payoutRatio: pr, commission: i.otc * m.weight * pr };
  });
  const total = measures.reduce((s, m) => s + m.commission, 0);
  const weightTotal = i.weights.revenue + i.weights.gp + i.weights.team;
  const stageTotal = i.stages.reduce((s, x) => s + x.share, 0);
  return {
    measures,
    total,
    overallPayout: i.otc > 0 ? total / i.otc : 0,
    weightTotal,
    stageTotal,
    stages: i.stages.map((s) => ({ ...s, amount: total * s.share })),
    /** Payout curve for charting: attainment 0–200% */
    curve: Array.from({ length: 41 }, (_, k) => {
      const a = k * 0.05;
      return { attainment: a, payout: payoutRatio(a, i.bands, i.threshold, i.cap) };
    }),
  };
}

/** Total commission if every measure lands at the same attainment. */
export function scenarioAt(i: CommissionInput, attainment: number) {
  return commissionCalc({
    ...i,
    revenueActual: i.revenueTarget * attainment,
    gpActual: i.gpTarget * attainment,
    teamAttainment: attainment,
  }).total;
}
