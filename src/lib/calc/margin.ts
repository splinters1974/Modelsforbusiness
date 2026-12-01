/**
 * Gross profit, margin and mark-up.
 * Margin   = gross profit / selling price
 * Mark-up  = gross profit / cost
 * Price for a target margin = cost / (1 − margin)   (not cost × (1 + margin))
 */

export interface MarginInput {
  revenue: number;
  cost: number;
  targetMargin: number; // ratio
  discount: number; // ratio
}

export interface MarginResult {
  grossProfit: number;
  margin: number | null;
  markup: number | null;
  targetPrice: number | null;
  targetCost: number;
  costReduction: number;
  discounted: { price: number; grossProfit: number; margin: number | null; volumeIncreaseToHoldGP: number | null };
}

export function priceForMargin(cost: number, margin: number): number | null {
  if (margin >= 1) return null;
  return cost / (1 - margin);
}

export function marginCalc({ revenue, cost, targetMargin, discount }: MarginInput): MarginResult {
  const gp = revenue - cost;
  const margin = revenue !== 0 ? gp / revenue : null;
  const markup = cost !== 0 ? gp / cost : null;
  const targetCost = revenue * (1 - targetMargin);
  const dPrice = revenue * (1 - discount);
  const dGp = dPrice - cost;
  return {
    grossProfit: gp,
    margin,
    markup,
    targetPrice: priceForMargin(cost, targetMargin),
    targetCost,
    costReduction: Math.max(0, cost - targetCost),
    discounted: {
      price: dPrice,
      grossProfit: dGp,
      margin: dPrice !== 0 ? dGp / dPrice : null,
      // Extra volume needed so total gross profit is unchanged after discounting.
      volumeIncreaseToHoldGP: dGp > 0 ? gp / dGp - 1 : null,
    },
  };
}

export const marginToMarkup = (m: number) => (m >= 1 ? null : m / (1 - m));
export const markupToMargin = (k: number) => (k <= -1 ? null : k / (1 + k));
