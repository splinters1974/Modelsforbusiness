/** @jsxImportSource preact */
import { investmentCalc, sensitivity } from '../../lib/calc/investment';
import { gbp, num, pct } from '../../lib/format';
import { FieldGroup, NumberField } from '../ui/fields';
import { BarChart, LineChart, SERIES, Tornado } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

const DEFAULTS = {
  capex: 120000 as number | null,
  annualBenefit: 34000 as number | null,
  annualCost: 4500 as number | null,
  years: 8 as number | null,
  benefitInflation: 0.025 as number | null,
  costInflation: 0.03 as number | null,
  discountRate: 0.08 as number | null,
  residualValue: 0 as number | null,
};

const yrs = (n: number | null) => (n === null ? 'Not within lifespan' : `${num(n, 1)} years`);

export default function Investment() {
  const { s, set, reset } = useToolState(DEFAULTS);
  const input = {
    capex: z(s.capex), annualBenefit: z(s.annualBenefit), annualCost: z(s.annualCost), years: Math.max(1, Math.min(40, Math.round(z(s.years)))),
    benefitInflation: z(s.benefitInflation), costInflation: z(s.costInflation), discountRate: z(s.discountRate), residualValue: z(s.residualValue),
  };
  const r = investmentCalc(input);
  const sens = sensitivity(input);
  const labels = r.flows.map((_, t) => (t === 0 ? 'Start' : `Yr ${t}`));

  const report = (): ReportRow[] => [
    { section: 'Inputs', label: 'Capital cost', value: gbp(s.capex) },
    { section: 'Inputs', label: 'Annual savings or income (year 1)', value: gbp(s.annualBenefit) },
    { section: 'Inputs', label: 'Annual operating cost (year 1)', value: gbp(s.annualCost) },
    { section: 'Inputs', label: 'Lifespan', value: `${input.years} years` },
    { section: 'Inputs', label: 'Savings inflation / cost inflation', value: `${pct(s.benefitInflation)} / ${pct(s.costInflation)}` },
    { section: 'Inputs', label: 'Discount rate', value: pct(s.discountRate) },
    { section: 'Inputs', label: 'Residual value', value: gbp(s.residualValue) },
    { section: 'Results', label: 'Net present value', value: gbp(r.npv) },
    { section: 'Results', label: 'Internal rate of return', value: r.irr.valid ? pct(r.irr.value) : 'Not meaningful' },
    { section: 'Results', label: 'Simple payback', value: yrs(r.payback) },
    { section: 'Results', label: 'Discounted payback', value: yrs(r.discountedPayback) },
    { section: 'Results', label: 'Return on investment (lifetime)', value: pct(r.roi) },
    ...r.flows.map((f, t) => ({ section: 'Cash flows', label: labels[t], value: gbp(f) })),
  ];

  return (
    <ToolLayout
      toolbar={<Toolbar onReset={reset} report={report} filename="investment-appraisal" />}
      inputs={
        <>
          <FieldGroup title="Investment">
            <NumberField label="Capital cost" kind="gbp" value={s.capex} onChange={set('capex')} min={0} hint="Paid at the start." />
            <NumberField label="Lifespan (years)" kind="int" value={s.years} onChange={set('years')} min={1} max={40} />
            <NumberField label="Residual value at end" kind="gbp" value={s.residualValue} onChange={set('residualValue')} min={0} required={false} hint="Resale or scrap value, if any." />
          </FieldGroup>
          <FieldGroup title="Annual returns">
            <NumberField label="Savings or extra income (year 1)" kind="gbp" value={s.annualBenefit} onChange={set('annualBenefit')} min={0} />
            <NumberField label="Operating cost (year 1)" kind="gbp" value={s.annualCost} onChange={set('annualCost')} min={0} required={false} hint="Maintenance, licences, running costs." />
            <div class="fg-body fg-body--2">
              <NumberField label="Savings inflation" kind="pct" value={s.benefitInflation} onChange={set('benefitInflation')} min={-20} max={30} />
              <NumberField label="Cost inflation" kind="pct" value={s.costInflation} onChange={set('costInflation')} min={-20} max={30} />
            </div>
          </FieldGroup>
          <FieldGroup title="Cost of money">
            <NumberField label="Discount rate" kind="pct" value={s.discountRate} onChange={set('discountRate')} min={0} max={50} hint="Your required return or cost of capital. Many businesses use 6% to 12%." />
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          <StatRow>
            <Stat big label="Net present value" value={gbp(r.npv)} sub={r.npv >= 0 ? `Beats a ${pct(s.discountRate, 0)} required return` : `Falls short of a ${pct(s.discountRate, 0)} required return`} />
            <Stat label="Internal rate of return" value={r.irr.valid ? pct(r.irr.value) : 'n/a'} sub={r.irr.valid ? 'Discount rate at which NPV is zero' : r.irr.reason} tone={r.irr.valid ? (r.irr.value >= z(s.discountRate) ? 'good' : 'bad') : undefined} />
          </StatRow>
          <StatRow>
            <Stat label="Simple payback" value={yrs(r.payback)} tone={r.payback === null ? 'bad' : undefined} />
            <Stat label="Discounted payback" value={yrs(r.discountedPayback)} tone={r.discountedPayback === null ? 'bad' : undefined} />
            <Stat label="Lifetime ROI" value={pct(r.roi)} sub={`${gbp(r.totalNet)} net return on ${gbp(s.capex)}`} />
          </StatRow>
          <Explain>
            <p>
              {r.npv >= 0 ? 'On these assumptions the investment creates value: ' : 'On these assumptions the investment does not cover its cost of capital: '}
              its future cash flows are worth <strong>{gbp(r.npv + z(s.capex))}</strong> today against a cost of <strong>{gbp(s.capex)}</strong>.
              Payback ignores everything after the money comes back, so use it as a risk check, not the decision.
            </p>
          </Explain>
          <BarChart
            title="Annual net cash flow"
            categories={labels}
            series={[{ label: 'Net cash flow', values: r.flows, color: SERIES.teal }]}
            colorFor={(_, c) => (r.flows[c] < 0 ? SERIES.bad : undefined)}
          />
          <LineChart
            title="Cumulative cash position"
            categories={labels}
            series={[
              { label: 'Cumulative cash', values: r.cumulative, color: SERIES.navy },
              { label: 'Cumulative discounted', values: r.cumulativeDiscounted, color: SERIES.teal, dashed: true },
            ]}
            threshold={{ value: 0, label: 'Break-even', color: SERIES.slate }}
          />
          <Tornado title={`Sensitivity: change in NPV from ${gbp(sens.base)}`} rows={sens.rows} />
        </>
      }
    />
  );
}
