/**
 * Break-even.
 * Contribution per unit = price − variable cost per unit.
 * Break-even units      = fixed costs ÷ contribution per unit.
 * Units for target      = (fixed costs + target profit) ÷ contribution per unit.
 */

export interface BreakEvenInput {
  fixedCosts: number;
  variableCost: number;
  price: number;
  targetProfit: number;
  expectedUnits: number;
}

export function breakEvenCalc(i: BreakEvenInput) {
  const contribution = i.price - i.variableCost;
  const valid = contribution > 0;
  const cmRatio = i.price > 0 ? contribution / i.price : null;
  const units = valid ? i.fixedCosts / contribution : null;
  const targetUnits = valid ? (i.fixedCosts + i.targetProfit) / contribution : null;
  const expectedProfit = i.expectedUnits * contribution - i.fixedCosts;
  return {
    contribution,
    cmRatio,
    valid,
    units,
    revenue: units !== null ? units * i.price : null,
    targetUnits,
    targetRevenue: targetUnits !== null ? targetUnits * i.price : null,
    expectedProfit,
    marginOfSafety: units !== null && i.expectedUnits > 0 ? (i.expectedUnits - units) / i.expectedUnits : null,
  };
}

/** Points for the break-even chart, from 0 to roughly 2× break-even. */
export function chartPoints(i: BreakEvenInput, steps = 20) {
  const r = breakEvenCalc(i);
  const max = Math.max(i.expectedUnits, (r.units ?? i.expectedUnits) * 2, 10);
  return Array.from({ length: steps + 1 }, (_, k) => {
    const u = (max / steps) * k;
    return { units: u, revenue: u * i.price, cost: i.fixedCosts + u * i.variableCost };
  });
}
