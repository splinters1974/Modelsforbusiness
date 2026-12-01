import { payoutRatio } from './commission';

/**
 * Commission and Incentive Designer.
 *
 * Compares two commission plans across a whole sales team on the same results.
 * Each plan pays on revenue, gross profit or a blend of both:
 *   attainment      = actual ÷ target (GP target = revenue target × company target margin)
 *   payout ratio    = 1% of on-target commission (OTC) per 1% of attainment up to 100%,
 *                     then `accelerator` × that rate above 100%; nothing below the threshold;
 *                     capped at `cap` × OTC
 *   blend payout    = (1 − GP weight) × revenue payout + GP weight × GP payout
 *   rep commission  = OTC × payout ratio
 */

export type Basis = 'revenue' | 'gp' | 'blend';

export interface PlanDesign {
  name: string;
  basis: Basis;
  gpWeight: number; // used when basis is 'blend'
  otc: number; // on-target commission per rep (£)
  threshold: number; // ratio
  accelerator: number; // multiplier above 100%
  cap: number; // max payout ratio
}

export interface Rep {
  id: string;
  name: string;
  revenueTarget: number;
  revenue: number;
  gpMargin: number; // achieved gross margin (ratio)
}

export interface DesignInput {
  reps: Rep[];
  targetMargin: number;
  planA: PlanDesign;
  planB: PlanDesign;
}

export function planRatio(plan: PlanDesign, revAtt: number | null, gpAtt: number | null): number {
  const bands = [
    { from: 0, to: 1, rate: 1 },
    { from: 1, to: null, rate: plan.accelerator },
  ];
  const r = (a: number | null) => (a === null ? 0 : payoutRatio(a, bands, plan.threshold, plan.cap));
  if (plan.basis === 'revenue') return r(revAtt);
  if (plan.basis === 'gp') return r(gpAtt);
  return (1 - plan.gpWeight) * r(revAtt) + plan.gpWeight * r(gpAtt);
}

function repResult(rep: Rep, plan: PlanDesign, targetMargin: number) {
  const gp = rep.revenue * rep.gpMargin;
  const gpTarget = rep.revenueTarget * targetMargin;
  const revAtt = rep.revenueTarget > 0 ? rep.revenue / rep.revenueTarget : null;
  const gpAtt = gpTarget > 0 ? gp / gpTarget : null;
  const ratio = planRatio(plan, revAtt, gpAtt);
  return { gp, revAtt, gpAtt, ratio, pay: plan.otc * ratio };
}

function summarise(pays: number[], revenue: number, gp: number) {
  const total = pays.reduce((s, x) => s + x, 0);
  const sorted = [...pays].sort((a, b) => b - a);
  const topN = Math.max(1, Math.round(pays.length * 0.2));
  const top = sorted.slice(0, topN).reduce((s, x) => s + x, 0);
  return {
    total,
    pctRevenue: revenue > 0 ? total / revenue : null,
    pctGp: gp > 0 ? total / gp : null,
    topShare: total > 0 ? top / total : null,
    topN,
  };
}

export function designCalc({ reps, targetMargin, planA, planB }: DesignInput) {
  const rows = reps.map((rep) => {
    const a = repResult(rep, planA, targetMargin);
    const b = repResult(rep, planB, targetMargin);
    const marginGap = rep.gpMargin - targetMargin;
    return { ...rep, gp: a.gp, revAtt: a.revAtt, gpAtt: a.gpAtt, a, b, diff: b.pay - a.pay, marginGap };
  });
  const revenue = rows.reduce((s, r) => s + r.revenue, 0);
  const gp = rows.reduce((s, r) => s + r.gp, 0);
  const sumA = summarise(rows.map((r) => r.a.pay), revenue, gp);
  const sumB = summarise(rows.map((r) => r.b.pay), revenue, gp);

  // Behaviour check: reps selling well below target margin but paid at or above OTC.
  const discountRisk = (key: 'a' | 'b') => rows.filter((r) => r.marginGap <= -0.03 && r[key].ratio >= 1).map((r) => r.name);

  return {
    rows,
    revenue,
    gp,
    gpMargin: revenue > 0 ? gp / revenue : null,
    planA: { ...sumA, discountRisk: discountRisk('a') },
    planB: { ...sumB, discountRisk: discountRisk('b') },
    winners: rows.filter((r) => r.diff > 0.5).length,
    losers: rows.filter((r) => r.diff < -0.5).length,
    difference: sumB.total - sumA.total,
  };
}

/**
 * Team cost if every rep lands at the same attainment and at target margin.
 * Shows how each plan's cost grows as performance rises.
 */
export function costCurve({ reps, targetMargin, planA, planB }: DesignInput, levels = [0.6, 0.8, 1, 1.2, 1.4]) {
  return levels.map((att) => {
    const scaled = reps.map((r) => ({ ...r, revenue: r.revenueTarget * att, gpMargin: targetMargin }));
    const d = designCalc({ reps: scaled, targetMargin, planA, planB });
    return { attainment: att, a: d.planA.total, b: d.planB.total, revenue: d.revenue };
  });
}
