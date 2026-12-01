/**
 * Indicative development cost estimator (rules-based). Weights revised 1 December 2026.
 * The weights below are a starting proposal and must be confirmed by the
 * business owner against real project times before launch (docs/DECISIONS.md).
 */

export const APP_TYPES = {
  focused: { label: 'Focused decision tool', base: 1250 },
  transformation: { label: 'Spreadsheet transformation', base: 1950 },
  flagship: { label: 'Flagship application, configured', base: 3500 },
  hub: { label: 'Commercial Performance Hub', base: 4500 },
  application: { label: 'Bespoke business application', base: 6000 },
} as const;
export type AppType = keyof typeof APP_TYPES;

export const INPUTS = { few: { label: 'Up to 10', add: 0 }, some: { label: '11 to 25', add: 250 }, many: { label: '26 to 50', add: 600 }, lots: { label: 'More than 50', add: 1200 } } as const;
export const COMPLEXITY = { simple: { label: 'Straightforward', mult: 1 }, moderate: { label: 'Several linked steps', mult: 1.2 }, complex: { label: 'Complex rules or modelling', mult: 1.45 } } as const;
export const OUTPUTS = { one: { label: 'One main result', add: 0 }, few: { label: '2 to 3 outputs', add: 300 }, many: { label: '4 or more', add: 700 } } as const;
export const CHARTS = { none: { label: 'None', add: 0 }, few: { label: 'One or two', add: 200 }, many: { label: 'Several', add: 500 } } as const;

export interface EstimateInput {
  type: AppType;
  inputs: keyof typeof INPUTS;
  complexity: keyof typeof COMPLEXITY;
  outputs: keyof typeof OUTPUTS;
  charts: keyof typeof CHARTS;
  branding: boolean;
  exports: boolean;
  storage: boolean;
  accounts: boolean;
  integrations: number;
  support: 'none' | 'basic' | 'enhanced' | 'advanced';
}

const SUPPORT = { none: 0, basic: 39, enhanced: 95, advanced: 195 };
const round50 = (n: number) => Math.round(n / 50) * 50;

export function estimate(i: EstimateInput) {
  const core = (APP_TYPES[i.type].base + INPUTS[i.inputs].add + OUTPUTS[i.outputs].add + CHARTS[i.charts].add) * COMPLEXITY[i.complexity].mult;
  const extras = (i.branding ? 250 : 0) + (i.exports ? 250 : 0);
  const low = round50(core + extras);
  const high = round50((core + extras) * 1.5);
  const scoped: string[] = [];
  if (i.storage) scoped.push('Data storage');
  if (i.accounts) scoped.push('User accounts and sign-in');
  if (i.integrations > 0) scoped.push(`${i.integrations} system integration${i.integrations > 1 ? 's' : ''}`);
  return { low, high, monthly: SUPPORT[i.support], scoped, quoteOnly: scoped.length > 0 };
}
