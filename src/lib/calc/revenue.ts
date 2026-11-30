/**
 * Revenue performance against plan.
 * Completed quarters use actual revenue. Future quarters use contracted
 * (secured) revenue plus forecast (unsecured, probability-adjusted) revenue.
 */

export interface Quarter {
  target: number;
  actual: number;
  contracted: number;
  forecast: number;
}

export interface RevenueInput {
  quarters: Quarter[];
  completed: number; // number of completed quarters, 0–4
  amberAt: number; // e.g. 0.9 — below this is red
}

export type Rag = 'green' | 'amber' | 'red';

export function ragFor(ratio: number | null, amberAt: number): Rag {
  if (ratio === null) return 'amber';
  if (ratio >= 1) return 'green';
  if (ratio >= amberAt) return 'amber';
  return 'red';
}

export function revenueCalc({ quarters, completed, amberAt }: RevenueInput) {
  const annualTarget = quarters.reduce((s, q) => s + q.target, 0);
  const done = quarters.slice(0, completed);
  const ytdTarget = done.reduce((s, q) => s + q.target, 0);
  const ytdActual = done.reduce((s, q) => s + q.actual, 0);
  const future = quarters.slice(completed);
  const futureContracted = future.reduce((s, q) => s + q.contracted, 0);
  const futureForecast = future.reduce((s, q) => s + q.forecast, 0);
  const outlook = ytdActual + futureContracted + futureForecast;
  const secured = ytdActual + futureContracted;

  const perQuarter = quarters.map((q, i) => {
    const isDone = i < completed;
    const value = isDone ? q.actual : q.contracted + q.forecast;
    const ratio = q.target > 0 ? value / q.target : null;
    return { label: `Q${i + 1}`, isDone, value, ratio, rag: ragFor(ratio, amberAt), ...q };
  });

  let cT = 0;
  let cA = 0;
  const cumulative = perQuarter.map((q) => {
    cT += q.target;
    cA += q.value;
    return { label: q.label, target: cT, outlook: cA, isDone: q.isDone };
  });

  const ytdRatio = ytdTarget > 0 ? ytdActual / ytdTarget : null;
  const fyRatio = annualTarget > 0 ? outlook / annualTarget : null;
  return {
    annualTarget,
    ytdTarget,
    ytdActual,
    ytdVariance: ytdActual - ytdTarget,
    ytdRatio,
    ytdRag: completed === 0 ? null : ragFor(ytdRatio, amberAt),
    outlook,
    secured,
    fyRatio,
    fyRag: ragFor(fyRatio, amberAt),
    remainingToTarget: Math.max(0, annualTarget - ytdActual),
    gapAfterSecured: Math.max(0, annualTarget - secured),
    gapAfterOutlook: Math.max(0, annualTarget - outlook),
    perQuarter,
    cumulative,
  };
}
