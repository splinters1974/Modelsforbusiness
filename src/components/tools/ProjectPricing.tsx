/** @jsxImportSource preact */
import { projectCalc, type CostLine } from '../../lib/calc/project';
import { gbp, pct } from '../../lib/format';
import { FieldGroup, NumberField, Toggle } from '../ui/fields';
import { BarChart, SERIES, Waterfall } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { uid, useToolState, z } from '../ui/hooks';

type Line = Omit<CostLine, 'amount'> & { amount: number | null };

const DEFAULTS = {
  lines: [
    { id: 'eq', label: 'Equipment and materials', amount: 42000 },
    { id: 'lab', label: 'Labour', amount: 18500 },
    { id: 'sub', label: 'Subcontractors', amount: 9500 },
    { id: 'des', label: 'Design', amount: 3200 },
    { id: 'pm', label: 'Project management', amount: 4800 },
  ] as Line[],
  overheadRate: 0.08 as number | null,
  contingencyRate: 0.05 as number | null,
  targetMargin: 0.22 as number | null,
  showVat: false,
};

export default function ProjectPricing() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const r = projectCalc({
    lines: s.lines.map((l) => ({ ...l, amount: z(l.amount) })),
    overheadRate: z(s.overheadRate),
    contingencyRate: z(s.contingencyRate),
    targetMargin: z(s.targetMargin),
    vatRate: 0.2,
  });
  const valid = z(s.targetMargin) < 1 && r.totalCost > 0;

  const setLine = (id: string, p: Partial<Line>) => patch({ lines: s.lines.map((l) => (l.id === id ? { ...l, ...p } : l)) });

  const report = (): ReportRow[] => [
    ...s.lines.map((l) => ({ section: 'Cost build-up', label: l.label, value: gbp(l.amount) })),
    { section: 'Cost build-up', label: `Overheads (${pct(s.overheadRate)})`, value: gbp(r.overheads) },
    { section: 'Cost build-up', label: `Contingency (${pct(s.contingencyRate)})`, value: gbp(r.contingency) },
    { section: 'Cost build-up', label: 'Total cost', value: gbp(r.totalCost) },
    { section: 'Price', label: 'Target gross margin', value: pct(s.targetMargin) },
    { section: 'Price', label: 'Selling price (ex VAT)', value: gbp(r.price) },
    { section: 'Price', label: 'Gross profit', value: gbp(r.grossProfit) },
    { section: 'Price', label: 'Equivalent mark-up', value: pct(r.markup) },
    ...(s.showVat ? [{ section: 'Price', label: 'Price inc. VAT at 20%', value: gbp(r.priceIncVat) }] : []),
  ];

  return (
    <ToolLayout
      toolbar={<Toolbar onReset={reset} report={report} filename="project-pricing" />}
      inputs={
        <>
          <FieldGroup title="Direct costs">
            {s.lines.map((l) => (
              <div class="cost-line">
                <input class="tbl-input" value={l.label} aria-label="Cost description" onInput={(e) => setLine(l.id, { label: (e.target as HTMLInputElement).value })} />
                <NumberField compact label={l.label} ariaLabel={`${l.label} amount`} kind="gbp" value={l.amount} onChange={(v) => setLine(l.id, { amount: v })} min={0} required={false} />
                <button type="button" class="icon-btn" aria-label={`Remove ${l.label}`} onClick={() => patch({ lines: s.lines.filter((x) => x.id !== l.id) })}>×</button>
              </div>
            ))}
            <button type="button" class="btn btn--ghost btn--small add-row" onClick={() => patch({ lines: [...s.lines, { id: uid('line'), label: 'New cost', amount: null }] })}>+ Add cost line</button>
          </FieldGroup>
          <FieldGroup title="Allowances">
            <NumberField label="Overheads" kind="pct" value={s.overheadRate} onChange={set('overheadRate')} min={0} max={100} hint="Share of business overheads recovered on this project, as % of direct cost." />
            <NumberField label="Contingency" kind="pct" value={s.contingencyRate} onChange={set('contingencyRate')} min={0} max={100} hint="Allowance for risk and unknowns, as % of cost including overheads." />
          </FieldGroup>
          <FieldGroup title="Pricing">
            <NumberField label="Target gross margin" kind="pct" value={s.targetMargin} onChange={set('targetMargin')} min={0} max={95} />
            <Toggle label="Show price including VAT (20%)" checked={s.showVat} onChange={set('showVat')} />
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          {!valid ? (
            <div class="alert">Add at least one cost and a target margin below 100% to see a price.</div>
          ) : (
            <>
              <StatRow>
                <Stat big label="Selling price (ex VAT)" value={gbp(r.price)} sub={s.showVat ? `${gbp(r.priceIncVat)} including VAT` : `${pct(s.targetMargin)} gross margin`} />
                <Stat label="Total cost" value={gbp(r.totalCost)} sub="Including overheads and contingency" />
                <Stat label="Gross profit" value={gbp(r.grossProfit)} sub={`${pct(r.markup)} mark-up on cost`} />
              </StatRow>
              <Explain>
                <p>
                  Price is set as cost ÷ (1 − margin): {gbp(r.totalCost)} ÷ {pct(1 - z(s.targetMargin), 0)} = <strong>{gbp(r.price)}</strong>.
                  Adding {pct(s.targetMargin, 0)} on top of cost would give {gbp(r.naivePrice)}, which is only a <strong>{pct(r.naiveMargin)}</strong> margin and
                  leaves <strong>{gbp(r.price - r.naivePrice)}</strong> on the table.
                </p>
              </Explain>
              <Waterfall
                title="How the price builds up"
                steps={[
                  { label: 'Direct costs', value: r.direct },
                  { label: 'Overheads', value: r.overheads },
                  { label: 'Contingency', value: r.contingency },
                  { label: 'Gross profit', value: r.grossProfit },
                ]}
                totalLabel="Price"
              />
              <BarChart
                title="Actual margin at this price if costs come in over estimate"
                categories={r.sensitivity.map((x) => (x.overrun === 0 ? 'No overrun' : `+${pct(x.overrun, 0)}`))}
                series={[{ label: 'Gross margin', values: r.sensitivity.map((x) => z(x.margin)), color: SERIES.teal }]}
                colorFor={(_, c) => { const m = r.sensitivity[c].margin ?? 0; return m < 0 ? SERIES.bad : m < z(s.targetMargin) / 2 ? SERIES.warn : undefined; }}
                fmt={(n) => pct(n, 0)}
              />
            </>
          )}
        </>
      }
    />
  );
}
