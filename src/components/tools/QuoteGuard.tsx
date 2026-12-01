/** @jsxImportSource preact */
import { quoteCalc, type ApprovalLevel, type RiskItem } from '../../lib/calc/quoteGuard';
import { gbp, pct } from '../../lib/format';
import { FieldGroup, NumberField } from '../ui/fields';
import { BarChart, SERIES, Waterfall } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

type NLevel = Omit<ApprovalLevel, 'marginBelow' | 'valueAbove' | 'riskAtLeast'> & { marginBelow: number | null; valueAbove: number | null; riskAtLeast: number | null };

const DEFAULTS = {
  reference: 'Q-2027-014 Refurbishment, Unit 4',
  directCost: 118000 as number | null,
  overheadRate: 0.08 as number | null,
  contingencyRate: 0.05 as number | null,
  price: 172000 as number | null,
  targetMargin: 0.25 as number | null,
  floorMargin: 0.12 as number | null,
  levels: [
    { id: 'l1', role: 'Sales manager', marginBelow: null, valueAbove: null, riskAtLeast: null },
    { id: 'l2', role: 'Commercial director', marginBelow: 0.25, valueAbove: 100000, riskAtLeast: 3 },
    { id: 'l3', role: 'Managing director', marginBelow: 0.18, valueAbove: 500000, riskAtLeast: 6 },
  ] as NLevel[],
  risks: [
    { id: 'fixed', label: 'Fixed price with design or scope still open', weight: 2, on: true },
    { id: 'new', label: 'New customer or new type of work for us', weight: 1, on: false },
    { id: 'terms', label: 'Payment terms over 60 days or no deposit', weight: 2, on: false },
    { id: 'sub', label: 'Over half the value subcontracted', weight: 1, on: true },
    { id: 'lds', label: 'Liquidated damages or penalty clauses', weight: 2, on: false },
    { id: 'cont', label: 'Contingency under 5% on a project with unknowns', weight: 1, on: false },
  ] as RiskItem[],
};

const BLANK = '____________________';

export default function QuoteGuard() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const levels: ApprovalLevel[] = s.levels.map((l, i) => ({
    ...l,
    marginBelow: i === 0 ? 0 : z(l.marginBelow),
    valueAbove: i === 0 || l.valueAbove === null ? Infinity : l.valueAbove,
    riskAtLeast: i === 0 || l.riskAtLeast === null ? Infinity : l.riskAtLeast,
  }));
  const r = quoteCalc({
    directCost: z(s.directCost), overheadRate: z(s.overheadRate), contingencyRate: z(s.contingencyRate), price: z(s.price),
    floorMargin: z(s.floorMargin), targetMargin: z(s.targetMargin), levels, risks: s.risks,
  });
  const setLevel = (id: string, p: Partial<NLevel>) => patch({ levels: s.levels.map((l) => (l.id === id ? { ...l, ...p } : l)) });
  const toggleRisk = (id: string) => patch({ risks: s.risks.map((x) => (x.id === id ? { ...x, on: !x.on } : x)) });
  const status = r.belowFloor ? 'bad' : r.requiredIdx > 0 ? 'warn' : 'good';

  const report = (): ReportRow[] => [
    { section: 'Quote', label: 'Reference', value: s.reference },
    { section: 'Quote', label: 'Quoted price (ex VAT)', value: gbp(s.price) },
    { section: 'Quote', label: 'Total cost incl. overheads and contingency', value: gbp(r.totalCost) },
    { section: 'Quote', label: 'Gross profit / margin', value: `${gbp(r.gp)} / ${pct(r.margin)}` },
    { section: 'Quote', label: 'Risk score', value: String(r.riskScore) },
    ...s.risks.filter((x) => x.on).map((x) => ({ section: 'Risks flagged', label: x.label, value: `+${x.weight}` })),
    { section: 'Approval', label: 'Approval required', value: r.required.role },
    { section: 'Approval', label: 'Because', value: r.reasons.join('; ') },
    { section: 'Approval', label: 'Approved by', value: BLANK },
    { section: 'Approval', label: 'Date', value: BLANK },
  ];

  return (
    <ToolLayout
      toolbar={<Toolbar onReset={reset} report={report} filename="quote-approval-record" />}
      inputs={
        <>
          <FieldGroup title="Quote">
            <div class="nf">
              <label class="nf-label" for="q-ref">Reference</label>
              <input id="q-ref" class="nf-select" value={s.reference} onInput={(e) => set('reference')((e.target as HTMLInputElement).value)} />
            </div>
            <NumberField label="Direct costs" kind="gbp" value={s.directCost} onChange={set('directCost')} min={0} hint="Materials, labour, subcontract, design" />
            <div class="fg-body fg-body--2">
              <NumberField label="Overheads" kind="pct" value={s.overheadRate} onChange={set('overheadRate')} min={0} max={100} />
              <NumberField label="Contingency" kind="pct" value={s.contingencyRate} onChange={set('contingencyRate')} min={0} max={100} />
            </div>
            <NumberField label="Quoted price (ex VAT)" kind="gbp" value={s.price} onChange={set('price')} min={0} />
          </FieldGroup>
          <FieldGroup title="Commercial risks">
            {s.risks.map((x) => (
              <label class="nf-toggle risk-row">
                <input type="checkbox" checked={x.on} onChange={() => toggleRisk(x.id)} />
                <span>{x.label} <span class="risk-w">+{x.weight}</span></span>
              </label>
            ))}
          </FieldGroup>
          <FieldGroup title="Your approval policy">
            <div class="fg-body fg-body--2">
              <NumberField label="Target margin" kind="pct" value={s.targetMargin} onChange={set('targetMargin')} min={0} max={90} />
              <NumberField label="Minimum (floor)" kind="pct" value={s.floorMargin} onChange={set('floorMargin')} min={0} max={90} hint="Below this is a policy breach" />
            </div>
            {s.levels.map((l, i) => (
              <div class="level-ed">
                <input class="tbl-input" value={l.role} aria-label={`Approval level ${i + 1} role`} onInput={(e) => setLevel(l.id, { role: (e.target as HTMLInputElement).value })} />
                {i === 0 ? (
                  <p class="nf-hint">Standard authority: quotes that trigger nothing below.</p>
                ) : (
                  <div class="level-grid">
                    <NumberField label="Margin below" kind="pct" value={l.marginBelow} onChange={(v) => setLevel(l.id, { marginBelow: v })} min={0} max={90} />
                    <NumberField label="Or value above" kind="gbp" value={l.valueAbove} onChange={(v) => setLevel(l.id, { valueAbove: v })} min={0} required={false} />
                    <NumberField label="Or risk score" kind="int" value={l.riskAtLeast} onChange={(v) => setLevel(l.id, { riskAtLeast: v })} min={0} max={50} required={false} />
                  </div>
                )}
              </div>
            ))}
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          <div class={`verdict verdict--${status}`} role="status">
            <span class="verdict-k">{r.belowFloor ? 'Policy breach' : r.requiredIdx > 0 ? 'Escalation needed' : 'Within authority'}</span>
            <strong class="verdict-role">Approval: {r.required.role}</strong>
            <span class="verdict-why">Because: {r.reasons.join('; ')}.</span>
          </div>
          <StatRow>
            <Stat label="Gross margin" value={pct(r.margin)} sub={`Target ${pct(s.targetMargin, 0)}, floor ${pct(s.floorMargin, 0)}`} tone={r.belowFloor ? 'bad' : r.belowTarget ? 'warn' : 'good'} />
            <Stat label="Gross profit" value={gbp(r.gp)} />
            <Stat label="Price for target margin" value={gbp(r.targetPrice)} sub={r.gapToTarget ? `${gbp(r.gapToTarget)} above this quote` : 'Quote meets target'} />
            <Stat label="Risk score" value={String(r.riskScore)} sub={`${s.risks.filter((x) => x.on).length} risks flagged`} />
          </StatRow>
          <Waterfall
            title="How the quote builds up"
            steps={[
              { label: 'Direct costs', value: z(s.directCost) },
              { label: 'Overheads', value: r.overheads },
              { label: 'Contingency', value: r.contingency },
              { label: 'Gross profit', value: r.gp },
            ]}
            totalLabel="Price"
          />
          <section class="panel">
            <header class="panel-head"><h3>If the customer asks for a discount</h3></header>
            <div class="panel-body">
              <table class="data-table">
                <thead><tr><th>Discount</th><th class="r">Price</th><th class="r">Margin</th><th>Who must approve</th></tr></thead>
                <tbody>{r.discountLadder.map((d) => <tr><th scope="row">{d.discount === 0 ? 'None' : pct(d.discount)}</th><td class="r">{gbp(d.price)}</td><td class={`r ${d.breach ? 'neg' : ''}`}>{pct(d.margin)}</td><td>{d.approver}{d.breach ? ' (breach)' : ''}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
          <BarChart
            title="Actual margin at this price if costs come in over estimate"
            categories={r.overrun.map((o) => (o.overrun === 0 ? 'As estimated' : `+${pct(o.overrun, 0)}`))}
            series={[{ label: 'Gross margin', values: r.overrun.map((o) => z(o.margin)), color: SERIES.teal }]}
            colorFor={(_, c) => { const m = r.overrun[c].margin ?? 0; return m < z(s.floorMargin) ? SERIES.bad : m < z(s.targetMargin) ? SERIES.warn : undefined; }}
            fmt={(n) => pct(n, 0)}
          />
          <Explain>
            <p>Print this page to produce an approval record with the reasons, the risks flagged and space for the approver's signature. In a bespoke version, approvals are recorded in the application with names and dates, and quotes that breach the floor cannot be issued.</p>
          </Explain>
        </>
      }
    />
  );
}
