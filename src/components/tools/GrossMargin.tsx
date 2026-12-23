/** @jsxImportSource preact */
import { marginCalc, priceForMargin } from '../../lib/calc/margin';
import { gbp, pct } from '../../lib/format';
import { FieldGroup, NumberField } from '../ui/fields';
import { BarChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

const DEFAULTS = {
  revenue: 12000 as number | null,
  cost: 8400 as number | null,
  targetMargin: 0.35 as number | null,
  discount: 0.1 as number | null,
  scenarios: [
    { name: 'Current', revenue: 12000 as number | null, cost: 8400 as number | null },
    { name: 'Cheaper supplier', revenue: 12000 as number | null, cost: 7800 as number | null },
    { name: 'Price rise', revenue: 13000 as number | null, cost: 8400 as number | null },
  ],
};

export default function GrossMargin() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const r = marginCalc({ revenue: z(s.revenue), cost: z(s.cost), targetMargin: z(s.targetMargin), discount: z(s.discount) });
  const loss = r.grossProfit < 0;

  const scen = s.scenarios.map((x) => {
    const m = marginCalc({ revenue: z(x.revenue), cost: z(x.cost), targetMargin: 0, discount: 0 });
    return { ...x, gp: m.grossProfit, margin: m.margin, markup: m.markup };
  });

  const report = (): ReportRow[] => [
    { section: 'Inputs', label: 'Selling price / revenue', value: gbp(s.revenue, true) },
    { section: 'Inputs', label: 'Direct cost', value: gbp(s.cost, true) },
    { section: 'Inputs', label: 'Target margin', value: pct(s.targetMargin) },
    { section: 'Inputs', label: 'Discount tested', value: pct(s.discount) },
    { section: 'Results', label: 'Gross profit', value: gbp(r.grossProfit, true) },
    { section: 'Results', label: 'Gross margin', value: pct(r.margin) },
    { section: 'Results', label: 'Mark-up', value: pct(r.markup) },
    { section: 'Results', label: 'Price for target margin', value: gbp(r.targetPrice, true) },
    { section: 'Results', label: 'Margin after discount', value: pct(r.discounted.margin) },
    ...scen.map((x) => ({ section: 'Scenarios', label: x.name, value: `${gbp(x.gp)} GP, ${pct(x.margin)} margin` })),
  ];

  const setScen = (i: number, k: 'revenue' | 'cost' | 'name', v: number | null | string) =>
    patch({ scenarios: s.scenarios.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });

  return (
    <ToolLayout
      valid={!(r.discounted.grossProfit <= 0 && z(s.discount) > 0)}
      toolbar={<Toolbar onReset={reset} report={report} filename="gross-profit-margin" />}
      inputs={
        <>
          <FieldGroup title="Your figures">
            <NumberField label="Selling price or revenue" kind="gbp" value={s.revenue} onChange={set('revenue')} min={0} hint="Excluding VAT." />
            <NumberField label="Direct cost" kind="gbp" value={s.cost} onChange={set('cost')} min={0} hint="Cost of the goods or the direct cost of delivering the service." />
          </FieldGroup>
          <FieldGroup title="Targets and tests">
            <NumberField label="Target gross margin" kind="pct" value={s.targetMargin} onChange={set('targetMargin')} min={0} max={99.9} />
            <NumberField label="Discount to test" kind="pct" value={s.discount} onChange={set('discount')} min={0} max={100} />
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          <StatRow>
            <Stat big label="Gross profit" value={gbp(r.grossProfit, true)} sub={loss ? 'Selling below cost' : 'Revenue less direct cost'} />
            <Stat label="Gross margin" value={pct(r.margin)} sub="Profit as % of price" tone={loss ? 'bad' : undefined} />
            <Stat label="Mark-up" value={pct(r.markup)} sub="Profit as % of cost" />
          </StatRow>

          <Explain>
            <p>
              On a price of <strong>{gbp(s.revenue, true)}</strong>, you keep <strong>{gbp(r.grossProfit, true)}</strong>. That is a{' '}
              <strong>{pct(r.margin)}</strong> margin but a <strong>{pct(r.markup)}</strong> mark-up: same profit, measured against different bases.
              Quoting one when your target is set in the other is one of the most common pricing errors.
            </p>
          </Explain>

          <StatRow>
            <Stat label={`Price for ${pct(s.targetMargin, 0)} margin`} value={gbp(r.targetPrice, true)} sub={r.targetPrice !== null ? `Cost ÷ (1 − ${pct(s.targetMargin, 0)})` : 'Margin must be under 100%'} />
            <Stat label="Cost reduction needed" value={gbp(r.costReduction, true)} sub={r.costReduction > 0 ? `To hit target at today's price` : 'Already at or above target'} tone={r.costReduction > 0 ? 'warn' : 'good'} />
            <Stat label={`Margin after ${pct(s.discount, 0)} discount`} value={pct(r.discounted.margin)} sub={`Profit falls to ${gbp(r.discounted.grossProfit, true)}`} tone={r.discounted.grossProfit < 0 ? 'bad' : 'warn'} />
          </StatRow>

          {r.discounted.volumeIncreaseToHoldGP !== null && z(s.discount) > 0 && (
            <div class="alert">
              A {pct(s.discount, 0)} discount means selling <strong>{pct(r.discounted.volumeIncreaseToHoldGP, 0)} more</strong> just to make the same gross profit.
            </div>
          )}
          {r.discounted.grossProfit <= 0 && z(s.discount) > 0 && <div class="alert alert--bad">At this discount you would be selling at or below cost.</div>}

          <section class="panel">
            <header class="panel-head"><h3>Compare scenarios</h3></header>
            <div class="panel-body">
              <table class="edit-table">
                <thead><tr><th>Scenario</th><th class="r">Price</th><th class="r">Cost</th><th class="r">Gross profit</th><th class="r">Margin</th><th class="r">Mark-up</th></tr></thead>
                <tbody>
                  {scen.map((x, i) => (
                    <tr>
                      <td><input class="tbl-input" value={x.name} aria-label={`Scenario ${i + 1} name`} onInput={(e) => setScen(i, 'name', (e.target as HTMLInputElement).value)} /></td>
                      <td><NumberField compact label="Price" ariaLabel={`${x.name} price`} kind="gbp" value={x.revenue} onChange={(v) => setScen(i, 'revenue', v)} min={0} /></td>
                      <td><NumberField compact label="Cost" ariaLabel={`${x.name} cost`} kind="gbp" value={x.cost} onChange={(v) => setScen(i, 'cost', v)} min={0} /></td>
                      <td class="r num">{gbp(x.gp)}</td>
                      <td class="r num">{pct(x.margin)}</td>
                      <td class="r num">{pct(x.markup)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <BarChart
            title="Gross profit by scenario"
            categories={scen.map((x) => x.name || '–')}
            series={[
              { label: 'Direct cost', values: scen.map((x) => z(x.cost)), color: SERIES.light },
              { label: 'Gross profit', values: scen.map((x) => x.gp), color: SERIES.teal },
            ]}
            stacked
          />
          <p class="nf-hint">Price check: {gbp(priceForMargin(z(s.cost), z(s.targetMargin)), true)} gives a {pct(s.targetMargin)} margin. Adding {pct(s.targetMargin, 0)} to cost would give {gbp(z(s.cost) * (1 + z(s.targetMargin)), true)}, which is only a {pct(z(s.targetMargin) / (1 + z(s.targetMargin)))} margin.</p>
        </>
      }
    />
  );
}
