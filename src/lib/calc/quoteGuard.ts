/**
 * Quote Margin Guard.
 *
 * Checks a proposed quote against a margin and value approval policy and a
 * short commercial risk checklist, and works out who must approve it.
 *
 *   total cost   = direct costs + overheads (as % of direct) + contingency (% of direct + overheads)
 *   margin       = (quoted price − total cost) ÷ quoted price
 *   approval     = the highest level triggered by margin, value or risk score
 *   below floor  = margin under the minimum: the quote cannot go out without the top approver
 *                  and is flagged as a policy breach
 */

export interface ApprovalLevel {
  id: string;
  role: string;
  /** This level is required when margin is below `marginBelow`... */
  marginBelow: number;
  /** ...or value is above `valueAbove`... */
  valueAbove: number;
  /** ...or risk score is at least `riskAtLeast`. */
  riskAtLeast: number;
}

export interface RiskItem {
  id: string;
  label: string;
  weight: number;
  on: boolean;
}

export interface QuoteInput {
  directCost: number;
  overheadRate: number;
  contingencyRate: number;
  price: number;
  floorMargin: number;
  targetMargin: number;
  levels: ApprovalLevel[]; // ordered lowest to highest authority
  risks: RiskItem[];
}

export function quoteCalc(i: QuoteInput) {
  const overheads = i.directCost * i.overheadRate;
  const contingency = (i.directCost + overheads) * i.contingencyRate;
  const totalCost = i.directCost + overheads + contingency;
  const gp = i.price - totalCost;
  const margin = i.price > 0 ? gp / i.price : null;
  const riskScore = i.risks.filter((r) => r.on).reduce((s, r) => s + r.weight, 0);
  const targetPrice = i.targetMargin < 1 ? totalCost / (1 - i.targetMargin) : NaN;
  const floorPrice = i.floorMargin < 1 ? totalCost / (1 - i.floorMargin) : NaN;

  const m = margin ?? -Infinity;
  const reasonsFor = (l: ApprovalLevel) => {
    const r: string[] = [];
    if (m < l.marginBelow) r.push(`margin below ${Math.round(l.marginBelow * 1000) / 10}%`);
    if (i.price > l.valueAbove) r.push(`value above £${l.valueAbove.toLocaleString('en-GB')}`);
    if (riskScore >= l.riskAtLeast) r.push(`risk score ${riskScore} (trigger ${l.riskAtLeast})`);
    return r;
  };
  let requiredIdx = 0;
  i.levels.forEach((l, idx) => {
    if (idx > 0 && reasonsFor(l).length > 0) requiredIdx = idx;
  });
  const belowFloor = m < i.floorMargin;
  if (belowFloor) requiredIdx = i.levels.length - 1;

  return {
    overheads,
    contingency,
    totalCost,
    gp,
    margin,
    riskScore,
    targetPrice,
    floorPrice,
    gapToTarget: Number.isFinite(targetPrice) ? Math.max(0, targetPrice - i.price) : null,
    belowFloor,
    belowTarget: m < i.targetMargin,
    required: i.levels[requiredIdx],
    requiredIdx,
    reasons: requiredIdx === 0 ? ['within standard authority'] : belowFloor ? ['margin below the minimum floor: policy breach', ...reasonsFor(i.levels[requiredIdx])] : reasonsFor(i.levels[requiredIdx]),
    /** Margin at the quoted price if costs come in higher than estimated (contingency unspent). */
    overrun: [0, 0.05, 0.1, 0.15].map((o) => {
      const c = (i.directCost + overheads) * (1 + o);
      return { overrun: o, margin: i.price > 0 ? (i.price - c) / i.price : null };
    }),
    /** Price at each discount from the quoted price, with resulting margin and approver. */
    discountLadder: [0, 0.025, 0.05, 0.075, 0.1].map((d) => {
      const p = i.price * (1 - d);
      const mm = p > 0 ? (p - totalCost) / p : -Infinity;
      let idx = 0;
      i.levels.forEach((l, k) => {
        if (k > 0 && (mm < l.marginBelow || p > l.valueAbove || riskScore >= l.riskAtLeast)) idx = k;
      });
      if (mm < i.floorMargin) idx = i.levels.length - 1;
      return { discount: d, price: p, margin: mm, approver: i.levels[idx].role, breach: mm < i.floorMargin };
    }),
  };
}
