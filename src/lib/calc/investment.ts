import { cumulative, irr, npv, payback } from './finance';

/**
 * Business investment appraisal.
 * Timing convention: the capital cost is paid at the start (year 0). Savings
 * and operating costs arise evenly through each year and are treated as
 * arriving at the end of that year (a standard, slightly conservative convention).
 * Savings and costs escalate each year at their own inflation rates.
 */

export interface InvestmentInput {
  capex: number;
  annualBenefit: number; // year 1 income or savings
  annualCost: number; // year 1 operating cost
  years: number;
  benefitInflation: number;
  costInflation: number;
  discountRate: number;
  residualValue: number; // received at end of final year
}

export function cashFlows(i: InvestmentInput): number[] {
  const flows = [-i.capex];
  for (let t = 1; t <= i.years; t++) {
    const b = i.annualBenefit * (1 + i.benefitInflation) ** (t - 1);
    const c = i.annualCost * (1 + i.costInflation) ** (t - 1);
    flows.push(b - c + (t === i.years ? i.residualValue : 0));
  }
  return flows;
}

export function investmentCalc(i: InvestmentInput) {
  const flows = cashFlows(i);
  const discounted = flows.map((cf, t) => cf / (1 + i.discountRate) ** t);
  const totalNet = flows.slice(1).reduce((s, x) => s + x, 0);
  const result = {
    flows,
    discounted,
    cumulative: cumulative(flows),
    cumulativeDiscounted: cumulative(discounted),
    npv: npv(i.discountRate, flows),
    irr: irr(flows),
    payback: payback(flows),
    discountedPayback: payback(discounted),
    totalNet,
    roi: i.capex > 0 ? (totalNet - i.capex) / i.capex : null,
  };
  return result;
}

/** NPV when one driver moves by ±delta. Used for the sensitivity chart. */
export function sensitivity(i: InvestmentInput) {
  const base = npv(i.discountRate, cashFlows(i));
  const vary = (label: string, lo: InvestmentInput, hi: InvestmentInput, loLabel: string, hiLabel: string) => ({
    label,
    low: npv(lo.discountRate, cashFlows(lo)) - base,
    high: npv(hi.discountRate, cashFlows(hi)) - base,
    loLabel,
    hiLabel,
  });
  return {
    base,
    rows: [
      vary('Annual savings ±20%', { ...i, annualBenefit: i.annualBenefit * 0.8 }, { ...i, annualBenefit: i.annualBenefit * 1.2 }, '−20%', '+20%'),
      vary('Capital cost ±20%', { ...i, capex: i.capex * 1.2 }, { ...i, capex: i.capex * 0.8 }, '+20%', '−20%'),
      vary('Operating cost ±20%', { ...i, annualCost: i.annualCost * 1.2 }, { ...i, annualCost: i.annualCost * 0.8 }, '+20%', '−20%'),
      vary('Discount rate ±2 points', { ...i, discountRate: i.discountRate + 0.02 }, { ...i, discountRate: Math.max(0, i.discountRate - 0.02) }, '+2pt', '−2pt'),
      vary('Lifespan ±2 years', { ...i, years: Math.max(1, i.years - 2) }, { ...i, years: i.years + 2 }, '−2 yrs', '+2 yrs'),
    ],
  };
}
