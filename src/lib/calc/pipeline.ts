/**
 * Sales pipeline forecast.
 * Weighted value = opportunity value × probability.
 * Won deals are contracted revenue and are reported separately from the
 * probability-weighted pipeline. Lost deals are excluded.
 */

export const STAGES = [
  { id: 'lead', label: 'Lead', defaultProbability: 0.1 },
  { id: 'qualified', label: 'Qualified', defaultProbability: 0.25 },
  { id: 'proposal', label: 'Proposal', defaultProbability: 0.5 },
  { id: 'negotiation', label: 'Negotiation', defaultProbability: 0.75 },
  { id: 'won', label: 'Won', defaultProbability: 1 },
  { id: 'lost', label: 'Lost', defaultProbability: 0 },
] as const;
export type StageId = (typeof STAGES)[number]['id'];

export interface Opportunity {
  id: string;
  name: string;
  value: number;
  stage: StageId;
  probability: number; // ratio
  closeMonth: string; // YYYY-MM
}

export interface PipelineInput {
  opportunities: Opportunity[];
  target: number;
  periodStart: string; // YYYY-MM, first month of the 12-month period
  /** Scenario adjustment applied to open-deal probabilities, e.g. -0.2 = 20% less likely. */
  probabilityAdjustment: number;
}

export function monthsFrom(start: string, n = 12): string[] {
  const [y, m] = start.split('-').map(Number);
  return Array.from({ length: n }, (_, k) => {
    const d = new Date(Date.UTC(y, m - 1 + k, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  });
}

export function pipelineCalc({ opportunities, target, periodStart, probabilityAdjustment }: PipelineInput) {
  const months = monthsFrom(periodStart);
  const inPeriod = (o: Opportunity) => months.includes(o.closeMonth);
  const adjP = (p: number) => Math.min(1, Math.max(0, p * (1 + probabilityAdjustment)));

  const rows = opportunities.map((o) => {
    const isWon = o.stage === 'won';
    const isLost = o.stage === 'lost';
    const p = isWon ? 1 : isLost ? 0 : adjP(o.probability);
    return { ...o, effectiveProbability: p, weighted: isLost ? 0 : o.value * p, inPeriod: inPeriod(o), isWon, isLost };
  });

  const period = rows.filter((r) => r.inPeriod);
  const contracted = period.filter((r) => r.isWon).reduce((s, r) => s + r.value, 0);
  const open = period.filter((r) => !r.isWon && !r.isLost);
  const unweightedOpen = open.reduce((s, r) => s + r.value, 0);
  const weightedOpen = open.reduce((s, r) => s + r.weighted, 0);
  const forecast = contracted + weightedOpen;
  const remainingTarget = Math.max(0, target - contracted);

  const byMonth = months.map((m) => {
    const inM = period.filter((r) => r.closeMonth === m);
    return {
      month: m,
      contracted: inM.filter((r) => r.isWon).reduce((s, r) => s + r.value, 0),
      weighted: inM.filter((r) => !r.isWon && !r.isLost).reduce((s, r) => s + r.weighted, 0),
      unweighted: inM.filter((r) => !r.isWon && !r.isLost).reduce((s, r) => s + r.value, 0),
    };
  });
  const quarters = [0, 1, 2, 3].map((q) => {
    const slice = byMonth.slice(q * 3, q * 3 + 3);
    return {
      label: `Q${q + 1}`,
      contracted: slice.reduce((s, x) => s + x.contracted, 0),
      weighted: slice.reduce((s, x) => s + x.weighted, 0),
    };
  });

  return {
    rows,
    months,
    byMonth,
    quarters,
    contracted,
    unweightedOpen,
    weightedOpen,
    forecast,
    shortfall: Math.max(0, target - forecast),
    surplus: Math.max(0, forecast - target),
    /** Open pipeline ÷ target still to win. 3× is a common rule of thumb. */
    coverage: remainingTarget > 0 ? unweightedOpen / remainingTarget : null,
    outsidePeriod: rows.filter((r) => !r.inPeriod && !r.isLost).length,
  };
}

const CSV_HEADERS = ['Name', 'Value', 'Stage', 'Probability %', 'Close month (YYYY-MM)'];

export function toCsv(ops: Opportunity[]): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [CSV_HEADERS.join(','), ...ops.map((o) => [esc(o.name), o.value, o.stage, Math.round(o.probability * 100), o.closeMonth].join(','))].join('\n');
}

/** Parse a CSV of opportunities. Returns rows plus any line-level errors. */
export function fromCsv(text: string): { rows: Opportunity[]; errors: string[] } {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
  const errors: string[] = [];
  const rows: Opportunity[] = [];
  const parseLine = (l: string) => {
    const out: string[] = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (q) {
        if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  lines.slice(1).forEach((l, idx) => {
    const [name, value, stage, prob, month] = parseLine(l);
    const v = Number(String(value).replace(/[£,]/g, ''));
    const st = STAGES.find((s) => s.id === stage?.toLowerCase() || s.label.toLowerCase() === stage?.toLowerCase());
    const p = prob === '' || prob === undefined ? st?.defaultProbability ?? 0 : Number(prob) / 100;
    if (!name || !Number.isFinite(v) || !st || !Number.isFinite(p) || !/^\d{4}-\d{2}$/.test(month ?? '')) {
      errors.push(`Row ${idx + 2} skipped: check value, stage and close month format.`);
      return;
    }
    rows.push({ id: `imp-${idx}-${Date.now()}`, name, value: v, stage: st.id, probability: Math.min(1, Math.max(0, p)), closeMonth: month });
  });
  return { rows, errors };
}
