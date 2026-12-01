/**
 * Calculation tests. Expected values are worked by hand (shown in comments)
 * rather than produced by the code under test.
 */
import { describe, expect, it } from 'vitest';
import { irr, npv, payback } from './finance';
import { marginCalc, marginToMarkup, markupToMargin, priceForMargin } from './margin';
import { commissionCalc, payoutRatio, type Band } from './commission';
import { fromCsv, pipelineCalc, toCsv, type Opportunity } from './pipeline';
import { projectCalc } from './project';
import { revenueCalc } from './revenue';
import { cashFlows, investmentCalc } from './investment';
import { breakEvenCalc } from './breakeven';
import { cashflowCalc } from './cashflow';
import { employeeCalc } from './employee';
import { budgetCalc, phase } from './budget';
import { rates2026 } from '../rates/uk';

describe('finance', () => {
  it('npv: -1000 then 3 × 400 at 10%', () => {
    // -1000 + 400/1.1 + 400/1.21 + 400/1.331 = -1000 + 363.636 + 330.579 + 300.526 = -5.259
    expect(npv(0.1, [-1000, 400, 400, 400])).toBeCloseTo(-5.259, 2);
  });
  it('irr: -1000, 1100 is 10%', () => {
    const r = irr([-1000, 1100]);
    expect(r.valid && r.value).toBeCloseTo(0.1, 6);
  });
  it('irr: rejects multiple sign changes', () => {
    expect(irr([-100, 230, -132]).valid).toBe(false);
  });
  it('payback interpolates', () => {
    // cumulative: -1000, -600, -200, +200 → 2 + 200/400 = 2.5 years
    expect(payback([-1000, 400, 400, 400])).toBeCloseTo(2.5);
    expect(payback([-1000, 100, 100])).toBeNull();
  });
});

describe('margin', () => {
  it('margin vs mark-up', () => {
    // revenue 100, cost 75 → GP 25, margin 25%, mark-up 33.3%
    const r = marginCalc({ revenue: 100, cost: 75, targetMargin: 0.3, discount: 0.1 });
    expect(r.grossProfit).toBe(25);
    expect(r.margin).toBeCloseTo(0.25);
    expect(r.markup).toBeCloseTo(1 / 3);
    // price for 30% margin on cost 75 = 75 / 0.7 = 107.14
    expect(r.targetPrice).toBeCloseTo(107.142857, 4);
    // discounted price 90 → GP 15 → margin 16.7%; volume to hold GP: 25/15 − 1 = 66.7%
    expect(r.discounted.margin).toBeCloseTo(15 / 90);
    expect(r.discounted.volumeIncreaseToHoldGP).toBeCloseTo(2 / 3);
    // cost for 30% margin at price 100 = 70 → reduce by 5
    expect(r.costReduction).toBeCloseTo(5);
  });
  it('conversions', () => {
    expect(marginToMarkup(0.2)).toBeCloseTo(0.25);
    expect(markupToMargin(0.25)).toBeCloseTo(0.2);
    expect(priceForMargin(100, 1)).toBeNull();
  });
});

describe('commission', () => {
  const bands: Band[] = [
    { from: 0, to: 1, rate: 1 },
    { from: 1, to: 1.25, rate: 1.5 },
    { from: 1.25, to: null, rate: 2 },
  ];
  it('payout curve', () => {
    expect(payoutRatio(0.5, bands, 0.6, 2)).toBe(0); // below threshold
    expect(payoutRatio(0.8, bands, 0.6, 2)).toBeCloseTo(0.8);
    // 120%: 1.0 + 0.2 × 1.5 = 1.3
    expect(payoutRatio(1.2, bands, 0.6, 2)).toBeCloseTo(1.3);
    // 150%: 1 + 0.25×1.5 + 0.25×2 = 1.875
    expect(payoutRatio(1.5, bands, 0.6, 2)).toBeCloseTo(1.875);
    // 200% would be 2.875, capped at 2
    expect(payoutRatio(2, bands, 0.6, 2)).toBe(2);
  });
  it('weighted total and stages', () => {
    // OTC 20,000. Revenue 110% → 1.15; GP 90% → 0.9; team 100% → 1.0
    // 20,000 × (0.5×1.15 + 0.3×0.9 + 0.2×1.0) = 20,000 × 1.045 = 20,900
    const r = commissionCalc({
      otc: 20000, revenueTarget: 1000000, revenueActual: 1100000, gpTarget: 300000, gpActual: 270000,
      teamAttainment: 1, weights: { revenue: 0.5, gp: 0.3, team: 0.2 }, threshold: 0.6, cap: 2, bands,
      stages: [{ label: 'On invoice', share: 0.5 }, { label: 'On payment', share: 0.5 }],
    });
    expect(r.total).toBeCloseTo(20900);
    expect(r.stages[1].amount).toBeCloseTo(10450);
  });
});

describe('pipeline', () => {
  const ops: Opportunity[] = [
    { id: '1', name: 'A', value: 100000, stage: 'proposal', probability: 0.5, closeMonth: '2027-02' },
    { id: '2', name: 'B', value: 50000, stage: 'won', probability: 1, closeMonth: '2027-01' },
    { id: '3', name: 'C', value: 80000, stage: 'lost', probability: 0, closeMonth: '2027-03' },
    { id: '4', name: 'D', value: 40000, stage: 'qualified', probability: 0.25, closeMonth: '2028-06' },
  ];
  it('weights open deals and separates contracted', () => {
    const r = pipelineCalc({ opportunities: ops, target: 200000, periodStart: '2027-01', probabilityAdjustment: 0 });
    expect(r.contracted).toBe(50000);
    expect(r.weightedOpen).toBe(50000); // 100k × 50%; D is outside period, C lost
    expect(r.forecast).toBe(100000);
    expect(r.shortfall).toBe(100000);
    // coverage: open 100k ÷ (200k − 50k won) = 0.667
    expect(r.coverage).toBeCloseTo(100000 / 150000);
    expect(r.outsidePeriod).toBe(1);
  });
  it('CSV round trip', () => {
    const csv = toCsv([{ ...ops[0], name: 'Acme, Ltd' }]);
    const back = fromCsv(csv);
    expect(back.errors).toEqual([]);
    expect(back.rows[0].name).toBe('Acme, Ltd');
    expect(back.rows[0].value).toBe(100000);
  });
});

describe('project pricing', () => {
  it('prices from margin, not mark-up', () => {
    // direct 10,000; overheads 10% = 1,000; contingency 5% of 11,000 = 550; cost 11,550
    // price at 25% margin = 11,550 / 0.75 = 15,400; naive = 11,550 × 1.25 = 14,437.50 (margin 20%)
    const r = projectCalc({ lines: [{ id: 'a', label: 'x', amount: 10000 }], overheadRate: 0.1, contingencyRate: 0.05, targetMargin: 0.25, vatRate: 0.2 });
    expect(r.totalCost).toBeCloseTo(11550);
    expect(r.price).toBeCloseTo(15400);
    expect(r.naivePrice).toBeCloseTo(14437.5);
    expect(r.naiveMargin).toBeCloseTo(0.2);
    expect(r.priceIncVat).toBeCloseTo(18480);
  });
});

describe('revenue', () => {
  it('YTD and outlook', () => {
    const q = (target: number, actual: number, contracted: number, forecast: number) => ({ target, actual, contracted, forecast });
    // 2 quarters done: target 500k, actual 450k → 90% (amber at 0.9)
    // outlook = 450 + (200+50) + (150+80) = 930k vs 1,000k = 93% → amber
    const r = revenueCalc({ quarters: [q(250, 200, 0, 0), q(250, 250, 0, 0), q(250, 0, 200, 50), q(250, 0, 150, 80)].map((x) => ({ target: x.target * 1000, actual: x.actual * 1000, contracted: x.contracted * 1000, forecast: x.forecast * 1000 })), completed: 2, amberAt: 0.9 });
    expect(r.ytdActual).toBe(450000);
    expect(r.ytdRag).toBe('amber');
    expect(r.outlook).toBe(930000);
    expect(r.fyRag).toBe('amber');
    expect(r.gapAfterSecured).toBe(1000000 - 800000);
  });
});

describe('investment', () => {
  it('escalation and residual', () => {
    // year1 benefit 10,000 − cost 2,000 = 8,000; year2 10,000×1.05 − 2,000×1.1 = 8,300; + residual 1,000
    const f = cashFlows({ capex: 15000, annualBenefit: 10000, annualCost: 2000, years: 2, benefitInflation: 0.05, costInflation: 0.1, discountRate: 0.08, residualValue: 1000 });
    expect(f).toEqual([-15000, 8000, 9300]);
  });
  it('npv, irr and roi', () => {
    const r = investmentCalc({ capex: 1000, annualBenefit: 400, annualCost: 0, years: 3, benefitInflation: 0, costInflation: 0, discountRate: 0.1, residualValue: 0 });
    expect(r.npv).toBeCloseTo(-5.259, 2);
    expect(r.roi).toBeCloseTo(0.2); // (1200 − 1000) / 1000
    expect(r.irr.valid).toBe(true);
    if (r.irr.valid) expect(r.irr.value).toBeCloseTo(0.0970, 3);
  });
});

describe('break-even', () => {
  it('units and revenue', () => {
    // fixed 50,000; price 25; variable 15 → contribution 10 → 5,000 units, £125,000
    const r = breakEvenCalc({ fixedCosts: 50000, variableCost: 15, price: 25, targetProfit: 20000, expectedUnits: 6000 });
    expect(r.units).toBe(5000);
    expect(r.revenue).toBe(125000);
    expect(r.targetUnits).toBe(7000);
    expect(r.expectedProfit).toBe(10000);
    expect(r.marginOfSafety).toBeCloseTo(1 / 6);
  });
  it('no break-even when price ≤ variable cost', () => {
    expect(breakEvenCalc({ fixedCosts: 1, variableCost: 10, price: 10, targetProfit: 0, expectedUnits: 1 }).units).toBeNull();
  });
});

describe('cash flow', () => {
  it('no VAT, 30 day debtors', () => {
    // sales 10k/month, collected next month; opening debtors 10k collected month 1.
    // overheads 6k/month, cost of sales 0. Each month: +10k −6k = +4k. 12 months → 48k + opening 5k
    const r = cashflowCalc({ openingCash: 5000, openingDebtors: 10000, sales: Array(12).fill(10000), costOfSalesRate: 0, overheads: Array(12).fill(6000), capex: Array(12).fill(0), debtorDays: 30, creditorDays: 0, vatRegistered: false, vatRate: 0.2, minimumBalance: 0 });
    expect(r.closing).toBe(53000);
  });
  it('VAT is paid the month after quarter end', () => {
    // sales 10k, no costs, cash sales. VAT owed per quarter = 3 × 2,000 = 6,000 paid in months 4, 7, 10.
    // receipts 12 × 12,000 = 144,000; VAT paid 18,000; Q4 VAT 6,000 outstanding.
    const r = cashflowCalc({ openingCash: 0, openingDebtors: 0, sales: Array(12).fill(10000), costOfSalesRate: 0, overheads: Array(12).fill(0), capex: Array(12).fill(0), debtorDays: 0, creditorDays: 0, vatRegistered: true, vatRate: 0.2, minimumBalance: 0 });
    expect(r.months[3].vat).toBeCloseTo(6000);
    expect(r.months[2].vat).toBe(0);
    expect(r.closing).toBeCloseTo(126000);
    expect(r.vatOutstanding).toBeCloseTo(6000);
  });
});

describe('employee cost (2026/27)', () => {
  it('£40,000 salary, 5% pension on qualifying earnings', () => {
    // NI: (40,000 − 5,000) × 15% = 5,250
    // Pension: (40,000 − 6,240) × 5% = 1,688
    // One-off: (6,000 + 2,000) / 4 = 2,000; benefits 1,000 → class 1A 150; other 500
    // Total = 40,000 + 0 + 1,000 + 5,250 + 150 + 1,688 + 500 + 2,000 = 50,588
    const r = employeeCalc({ salary: 40000, bonus: 0, benefits: 1000, pensionRate: 0.05, pensionBasis: 'qualifying', recruitment: 6000, equipment: 2000, annualOther: 500, tenureYears: 4, holidayDays: 33, otherAbsenceDays: 7, workingDaysPerWeek: 5 }, rates2026);
    expect(r.ni).toBeCloseTo(5250);
    expect(r.pension).toBeCloseTo(1688);
    expect(r.class1a).toBeCloseTo(150);
    expect(r.total).toBeCloseTo(50588);
    expect(r.productiveDays).toBe(220);
  });
  it('pension capped at upper limit', () => {
    // (50,270 − 6,240) × 3% = 1,320.90
    const r = employeeCalc({ salary: 80000, bonus: 0, benefits: 0, pensionRate: 0.03, pensionBasis: 'qualifying', recruitment: 0, equipment: 0, annualOther: 0, tenureYears: 1, holidayDays: 0, otherAbsenceDays: 0, workingDaysPerWeek: 5 }, rates2026);
    expect(r.pension).toBeCloseTo(1320.9);
  });
});

describe('budget', () => {
  it('phasing and variance signs', () => {
    expect(phase(1200, 'even')[0]).toBe(100);
    const r = budgetCalc(
      [
        { id: 'r', name: 'Sales', type: 'revenue', annual: 120000, profile: 'even', actualYtd: 33000, forecastOverride: null },
        { id: 'c', name: 'Rent', type: 'cost', annual: 24000, profile: 'even', actualYtd: 7000, forecastOverride: null },
      ],
      3,
    );
    // Sales YTD budget 30,000, actual 33,000 → +3,000 favourable; forecast 33,000 + 90,000 = 123,000
    expect(r.rows[0].ytdVariance).toBe(3000);
    expect(r.rows[0].forecast).toBe(123000);
    // Rent YTD budget 6,000, actual 7,000 → −1,000 adverse
    expect(r.rows[1].ytdVariance).toBe(-1000);
    expect(r.profit.forecast).toBe(123000 - 25000);
  });
});

import { estimate } from './estimate';
describe('cost estimator', () => {
  it('base case and scoped items', () => {
    // (3,500 + 250 + 300 + 200) × 1.2 = 5,100 + 250 + 250 = 5,600; × 1.5 = 8,400
    const r = estimate({ type: 'flagship', inputs: 'some', complexity: 'moderate', outputs: 'few', charts: 'few', branding: true, exports: true, storage: false, accounts: false, integrations: 0, support: 'basic' });
    expect(r.low).toBe(5600);
    expect(r.high).toBe(8400);
    expect(r.monthly).toBe(39);
    expect(r.quoteOnly).toBe(false);
    const s = estimate({ type: 'focused', inputs: 'few', complexity: 'simple', outputs: 'one', charts: 'none', branding: false, exports: false, storage: true, accounts: false, integrations: 2, support: 'none' });
    expect(s.low).toBe(1250);
    expect(s.scoped).toEqual(['Data storage', '2 system integrations']);
  });
});

import { recommend } from '../../components/ToolFinder';
describe('tool finder rules', () => {
  it('routes spreadsheet users to transformation', () => {
    const r = recommend({ improve: 'profit', current: 'excel', goal: 'accuracy', users: 'team' });
    expect(r.tools[0].name).toBe('Gross Profit and Margin Calculator');
    expect(r.services[0].title).toBe('Spreadsheet transformation');
  });
});

import { designCalc, planRatio, type PlanDesign } from './commissionDesign';
describe('commission designer', () => {
  const rev: PlanDesign = { name: 'A', basis: 'revenue', gpWeight: 0, otc: 10000, threshold: 0.5, accelerator: 2, cap: 2 };
  const gpPlan: PlanDesign = { ...rev, name: 'B', basis: 'gp' };
  it('payout ratio by basis', () => {
    // 110% revenue: 1 + 0.1 × 2 = 1.2
    expect(planRatio(rev, 1.1, 0.8)).toBeCloseTo(1.2);
    // GP basis at 80%: 0.8
    expect(planRatio(gpPlan, 1.1, 0.8)).toBeCloseTo(0.8);
    // blend 50/50: 0.5 × 1.2 + 0.5 × 0.8 = 1.0
    expect(planRatio({ ...rev, basis: 'blend', gpWeight: 0.5 }, 1.1, 0.8)).toBeCloseTo(1.0);
  });
  it('team comparison and discount flag', () => {
    // Rep X: target 100k, revenue 110k at 20% margin vs 30% target.
    //   GP 22k vs GP target 30k → 73.3%. Plan A pays 1.2 × 10k = 12,000; plan B pays 7,333.33
    // Rep Y: target 100k, revenue 90k at 35% margin. GP 31.5k vs 30k → 105%.
    //   Plan A 0.9 × 10k = 9,000; plan B (1 + 0.05 × 2) × 10k = 11,000
    const r = designCalc({
      reps: [
        { id: 'x', name: 'X', revenueTarget: 100000, revenue: 110000, gpMargin: 0.2 },
        { id: 'y', name: 'Y', revenueTarget: 100000, revenue: 90000, gpMargin: 0.35 },
      ],
      targetMargin: 0.3, planA: rev, planB: gpPlan,
    });
    expect(r.rows[0].a.pay).toBeCloseTo(12000);
    expect(r.rows[0].b.pay).toBeCloseTo(7333.33, 1);
    expect(r.rows[1].b.pay).toBeCloseTo(11000);
    expect(r.planA.total).toBeCloseTo(21000);
    expect(r.planA.discountRisk).toEqual(['X']);
    expect(r.planB.discountRisk).toEqual([]);
    // cost as % of GP under A: 21,000 ÷ 53,500
    expect(r.planA.pctGp).toBeCloseTo(21000 / 53500);
    expect(r.winners).toBe(1);
    expect(r.losers).toBe(1);
  });
});

import { quoteCalc, type ApprovalLevel } from './quoteGuard';
describe('quote margin guard', () => {
  const levels: ApprovalLevel[] = [
    { id: 'sm', role: 'Sales manager', marginBelow: 0, valueAbove: Infinity, riskAtLeast: 999 },
    { id: 'cd', role: 'Commercial director', marginBelow: 0.25, valueAbove: 50000, riskAtLeast: 3 },
    { id: 'md', role: 'Managing director', marginBelow: 0.18, valueAbove: 250000, riskAtLeast: 6 },
  ];
  const base = { directCost: 30000, overheadRate: 0, contingencyRate: 0, floorMargin: 0.12, targetMargin: 0.3, levels, risks: [] };
  it('standard authority when margin and value are fine', () => {
    // price 45,000, cost 30,000 → margin 33.3%, under £50k
    const r = quoteCalc({ ...base, price: 45000 });
    expect(r.margin).toBeCloseTo(1 / 3);
    expect(r.required.role).toBe('Sales manager');
  });
  it('escalates on margin and flags floor breach', () => {
    // price 38,000 → margin 21.1%: below 25% (CD) but not 18% (MD)
    expect(quoteCalc({ ...base, price: 38000 }).required.role).toBe('Commercial director');
    // price 34,000 → margin 11.8%: below 12% floor → MD and breach
    const r = quoteCalc({ ...base, price: 34000 });
    expect(r.belowFloor).toBe(true);
    expect(r.required.role).toBe('Managing director');
    // target price for 30% = 30,000 ÷ 0.7 = 42,857.14
    expect(r.targetPrice).toBeCloseTo(42857.14, 1);
  });
  it('escalates on risk score and value', () => {
    const risks = [{ id: 'a', label: 'a', weight: 3, on: true }, { id: 'b', label: 'b', weight: 3, on: true }];
    expect(quoteCalc({ ...base, price: 45000, risks }).required.role).toBe('Managing director');
    expect(quoteCalc({ ...base, directCost: 60000, price: 90000 }).required.role).toBe('Commercial director');
  });
});
