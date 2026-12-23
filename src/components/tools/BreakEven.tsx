/** @jsxImportSource preact */
import { breakEvenCalc, chartPoints } from '../../lib/calc/breakeven';
import { gbp, gbpShort, num, pct } from '../../lib/format';
import { FieldGroup, NumberField } from '../ui/fields';
import { LineChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

const DEFAULTS = {
  fixedCosts: 180000 as number | null,
  price: 45 as number | null,
  variableCost: 27 as number | null,
  targetProfit: 60000 as number | null,
  expectedUnits: 12000 as number | null,
};

export default function BreakEven() {
  const { s, set, reset } = useToolState(DEFAULTS);
  const input = { fixedCosts: z(s.fixedCosts), price: z(s.price), variableCost: z(s.variableCost), targetProfit: z(s.targetProfit), expectedUnits: z(s.expectedUnits) };
  const r = breakEvenCalc(input);
  const pts = chartPoints(input);

  const report = (): ReportRow[] => [
    { section: 'Inputs', label: 'Fixed costs (annual)', value: gbp(s.fixedCosts) },
    { section: 'Inputs', label: 'Selling price per unit', value: gbp(s.price, true) },
    { section: 'Inputs', label: 'Variable cost per unit', value: gbp(s.variableCost, true) },
    { section: 'Inputs', label: 'Target profit', value: gbp(s.targetProfit) },
    { section: 'Inputs', label: 'Expected sales (units)', value: num(s.expectedUnits) },
    { section: 'Results', label: 'Contribution per unit', value: gbp(r.contribution, true) },
    { section: 'Results', label: 'Contribution margin', value: pct(r.cmRatio) },
    { section: 'Results', label: 'Break-even units', value: num(r.units !== null ? Math.ceil(r.units) : null) },
    { section: 'Results', label: 'Break-even revenue', value: gbp(r.revenue) },
    { section: 'Results', label: 'Units for target profit', value: num(r.targetUnits !== null ? Math.ceil(r.targetUnits) : null) },
    { section: 'Results', label: 'Profit at expected sales', value: gbp(r.expectedProfit) },
    { section: 'Results', label: 'Margin of safety', value: pct(r.marginOfSafety) },
  ];

  return (
    <ToolLayout
      valid={r.valid}
      toolbar={<Toolbar onReset={reset} report={report} filename="break-even" />}
      inputs={
        <>
          <FieldGroup title="Costs">
            <NumberField label="Fixed costs for the period" kind="gbp" value={s.fixedCosts} onChange={set('fixedCosts')} min={0} hint="Costs that don't change with volume: rent, salaries, insurance." />
            <NumberField label="Variable cost per unit" kind="gbp" value={s.variableCost} onChange={set('variableCost')} min={0} hint="Materials, packaging, delivery, commission per sale." />
          </FieldGroup>
          <FieldGroup title="Sales">
            <NumberField label="Selling price per unit" kind="gbp" value={s.price} onChange={set('price')} min={0} hint="Excluding VAT." />
            <NumberField label="Expected sales (units)" kind="int" value={s.expectedUnits} onChange={set('expectedUnits')} min={0} />
            <NumberField label="Target profit" kind="gbp" value={s.targetProfit} onChange={set('targetProfit')} min={0} />
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          {!r.valid ? (
            <div class="alert alert--bad">The selling price must be higher than the variable cost per unit, otherwise every sale loses money and there is no break-even point.</div>
          ) : (
            <>
              <StatRow>
                <Stat big label="Break-even point" value={`${num(Math.ceil(r.units!))} units`} sub={`${gbp(r.revenue)} of sales`} />
                <Stat label="Contribution per unit" value={gbp(r.contribution, true)} sub={`${pct(r.cmRatio)} of price`} />
                <Stat label="Units for target profit" value={num(Math.ceil(r.targetUnits!))} sub={gbp(r.targetRevenue)} />
              </StatRow>
              <StatRow>
                <Stat label="Profit at expected sales" value={gbp(r.expectedProfit)} tone={r.expectedProfit >= 0 ? 'good' : 'bad'} />
                <Stat label="Margin of safety" value={pct(r.marginOfSafety)} sub="How far sales can fall before you make a loss" tone={(r.marginOfSafety ?? 0) < 0 ? 'bad' : (r.marginOfSafety ?? 0) < 0.1 ? 'warn' : undefined} />
              </StatRow>
              <Explain>
                <p>Each unit sold contributes <strong>{gbp(r.contribution, true)}</strong> towards fixed costs. You need to sell <strong>{num(Math.ceil(r.units!))}</strong> units to cover {gbp(s.fixedCosts)} of fixed costs. Every unit after that adds {gbp(r.contribution, true)} of profit.</p>
              </Explain>
              <LineChart
                title="Revenue and total cost by volume"
                categories={pts.map((p) => num(p.units))}
                xLabel="Units sold"
                series={[
                  { label: 'Revenue', values: pts.map((p) => p.revenue), color: SERIES.teal },
                  { label: 'Total cost', values: pts.map((p) => p.cost), color: SERIES.navy },
                  { label: 'Fixed costs', values: pts.map(() => z(s.fixedCosts)), color: SERIES.slate, dashed: true },
                ]}
                fmt={gbpShort}
              />
            </>
          )}
        </>
      }
    />
  );
}
