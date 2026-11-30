/**
 * Project pricing.
 * Direct cost = sum of cost lines.
 * Overheads   = direct cost × overhead rate.
 * Contingency = (direct + overheads) × contingency rate.
 * Selling price is set from the target gross margin: price = total cost / (1 − margin).
 */

export interface CostLine {
  id: string;
  label: string;
  amount: number;
}

export interface ProjectInput {
  lines: CostLine[];
  overheadRate: number;
  contingencyRate: number;
  targetMargin: number;
  vatRate: number;
}

export function projectCalc({ lines, overheadRate, contingencyRate, targetMargin, vatRate }: ProjectInput) {
  const direct = lines.reduce((s, l) => s + (l.amount || 0), 0);
  const overheads = direct * overheadRate;
  const contingency = (direct + overheads) * contingencyRate;
  const totalCost = direct + overheads + contingency;
  const valid = targetMargin < 1;
  const price = valid ? totalCost / (1 - targetMargin) : NaN;
  const grossProfit = price - totalCost;
  const naivePrice = totalCost * (1 + targetMargin);
  return {
    direct,
    overheads,
    contingency,
    totalCost,
    price,
    grossProfit,
    markup: totalCost > 0 ? grossProfit / totalCost : null,
    vat: price * vatRate,
    priceIncVat: price * (1 + vatRate),
    /** What you'd charge if you mistakenly added the margin % to cost. */
    naivePrice,
    naiveMargin: naivePrice > 0 ? (naivePrice - totalCost) / naivePrice : null,
    /** Margin at the quoted price if costs overrun (contingency not used). */
    sensitivity: [0, 0.05, 0.1, 0.15, 0.2].map((overrun) => {
      const c = (direct + overheads) * (1 + overrun);
      return { overrun, cost: c, margin: price > 0 ? (price - c) / price : null, profit: price - c };
    }),
  };
}
