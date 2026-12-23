/** @jsxImportSource preact */
import { runScenario, type CashflowInput } from '../../lib/calc/cashflow';
import { gbp, MONTHS } from '../../lib/format';
import { FieldGroup, NumberField, SelectField, Toggle } from '../ui/fields';
import { BarChart, LineChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

const fill = <T,>(v: T) => Array(12).fill(v) as T[];

const DEFAULTS = {
  startMonth: '3', // April
  openingCash: 45000 as number | null,
  openingDebtors: 62000 as number | null,
  sales: [58000, 61000, 64000, 60000, 52000, 49000, 63000, 68000, 72000, 70000, 55000, 66000] as (number | null)[],
  costOfSalesRate: 0.42 as number | null,
  overheads: fill<number | null>(29500),
  capex: [0, 0, 0, 0, 24000, 0, 0, 0, 0, 0, 0, 0] as (number | null)[],
  debtorDays: 45 as number | null,
  creditorDays: 30 as number | null,
  vatRegistered: true,
  minimumBalance: 15000 as number | null,
  downSales: 0.15 as number | null,
  downDays: 30 as number | null,
};

export default function CashFlow() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const start = Number(s.startMonth);
  const labels = Array.from({ length: 12 }, (_, i) => MONTHS[(start + i) % 12]);
  const base: CashflowInput = {
    openingCash: z(s.openingCash), openingDebtors: z(s.openingDebtors), sales: s.sales.map(z), costOfSalesRate: z(s.costOfSalesRate),
    overheads: s.overheads.map(z), capex: s.capex.map(z), debtorDays: z(s.debtorDays), creditorDays: z(s.creditorDays),
    vatRegistered: s.vatRegistered, vatRate: 0.2, minimumBalance: z(s.minimumBalance),
  };
  const r = runScenario(base, { label: 'Base', salesChange: 0, debtorDaysChange: 0 });
  const down = runScenario(base, { label: 'Downside', salesChange: -z(s.downSales), debtorDaysChange: z(s.downDays) });
  const setArr = (k: 'sales' | 'overheads' | 'capex', i: number, v: number | null) => patch({ [k]: s[k].map((x, j) => (j === i ? v : x)) } as Partial<typeof DEFAULTS>);
  const fillAll = (k: 'sales' | 'overheads', v: number | null) => patch({ [k]: fill(v) } as Partial<typeof DEFAULTS>);

  const report = (): ReportRow[] => [
    { section: 'Assumptions', label: 'Opening cash', value: gbp(s.openingCash) },
    { section: 'Assumptions', label: 'Opening debtors', value: gbp(s.openingDebtors) },
    { section: 'Assumptions', label: 'Cost of sales', value: `${Math.round(z(s.costOfSalesRate) * 100)}% of sales` },
    { section: 'Assumptions', label: 'Debtor / creditor days', value: `${z(s.debtorDays)} / ${z(s.creditorDays)}` },
    { section: 'Assumptions', label: 'VAT registered', value: s.vatRegistered ? 'Yes, 20%, quarterly' : 'No' },
    { section: 'Results', label: 'Closing cash after 12 months', value: gbp(r.closing) },
    { section: 'Results', label: `Lowest balance (${labels[r.lowestMonth]})`, value: gbp(r.lowest) },
    { section: 'Results', label: 'Months below minimum balance', value: String(r.monthsBelowMinimum) },
    { section: 'Results', label: 'Downside lowest balance', value: gbp(down.lowest) },
    ...r.months.map((m) => ({ section: 'Monthly closing balance', label: labels[m.month], value: gbp(m.closing) })),
  ];

  return (
    <ToolLayout
      valid={!(r.monthsBelowZero > 0)}
      toolbar={<Toolbar onReset={reset} report={report} filename="cash-flow-forecast" />}
      inputs={
        <>
          <FieldGroup title="Starting position">
            <SelectField label="First month" value={s.startMonth} onChange={set('startMonth')} options={MONTHS.map((m, i) => ({ value: String(i), label: m }))} />
            <NumberField label="Opening cash balance" kind="gbp" value={s.openingCash} onChange={set('openingCash')} />
            <NumberField label="Money owed by customers today" kind="gbp" value={s.openingDebtors} onChange={set('openingDebtors')} min={0} required={false} hint="Including VAT. Collected over your debtor period." />
          </FieldGroup>
          <FieldGroup title="Sales (ex VAT)" aside={<button type="button" class="btn btn--ghost btn--small" onClick={() => fillAll('sales', s.sales[0])}>Copy first to all</button>}>
            <div class="month-grid">{s.sales.map((v, i) => <NumberField label={labels[i]} kind="gbp" value={v} onChange={(x) => setArr('sales', i, x)} min={0} />)}</div>
          </FieldGroup>
          <FieldGroup title="Costs">
            <NumberField label="Cost of sales" kind="pct" value={s.costOfSalesRate} onChange={set('costOfSalesRate')} min={0} max={100} hint="Materials and direct purchases, as % of sales." />
            <div class="nf-label mt-2">Monthly overheads (wages, rent, etc.)</div>
            <div class="month-grid">{s.overheads.map((v, i) => <NumberField label={labels[i]} kind="gbp" value={v} onChange={(x) => setArr('overheads', i, x)} min={0} />)}</div>
            <div class="nf-label mt-2">Capital spend (ex VAT)</div>
            <div class="month-grid">{s.capex.map((v, i) => <NumberField label={labels[i]} kind="gbp" value={v} onChange={(x) => setArr('capex', i, x)} min={0} required={false} />)}</div>
          </FieldGroup>
          <FieldGroup title="Timing and tax">
            <div class="fg-body fg-body--2">
              <NumberField label="Debtor days" kind="int" value={s.debtorDays} onChange={set('debtorDays')} min={0} max={180} />
              <NumberField label="Creditor days" kind="int" value={s.creditorDays} onChange={set('creditorDays')} min={0} max={180} />
            </div>
            <Toggle label="VAT registered (20%, quarterly returns)" checked={s.vatRegistered} onChange={set('vatRegistered')} />
            <NumberField label="Minimum cash buffer" kind="gbp" value={s.minimumBalance} onChange={set('minimumBalance')} min={0} />
          </FieldGroup>
          <FieldGroup title="Downside scenario">
            <div class="fg-body fg-body--2">
              <NumberField label="Sales lower by" kind="pct" value={s.downSales} onChange={set('downSales')} min={0} max={100} />
              <NumberField label="Customers pay later by (days)" kind="int" value={s.downDays} onChange={set('downDays')} min={0} max={120} />
            </div>
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          <StatRow>
            <Stat big label="Lowest cash balance" value={gbp(r.lowest)} sub={`In ${labels[r.lowestMonth]}`} />
            <Stat label="Closing cash, month 12" value={gbp(r.closing)} tone={r.closing < 0 ? 'bad' : undefined} />
            <Stat label="Months below buffer" value={String(r.monthsBelowMinimum)} tone={r.monthsBelowMinimum ? 'bad' : 'good'} sub={`Buffer ${gbp(s.minimumBalance)}`} />
          </StatRow>
          <StatRow>
            <Stat label="Downside: lowest balance" value={gbp(down.lowest)} tone={down.lowest < z(s.minimumBalance) ? 'bad' : undefined} sub={`Sales −${Math.round(z(s.downSales) * 100)}%, paid ${z(s.downDays)} days later`} />
            <Stat label="Downside: funding needed" value={gbp(down.fundingNeed)} sub="To stay above your buffer" tone={down.fundingNeed > 0 ? 'warn' : 'good'} />
          </StatRow>
          {r.monthsBelowZero > 0 && <div class="alert alert--bad">The base case goes overdrawn in {r.monthsBelowZero} month{r.monthsBelowZero > 1 ? 's' : ''}. Talk to your bank or adviser before it happens, not after.</div>}
          <Explain>
            <p>Cash is not profit. Customers paying {z(s.debtorDays)} days after invoice means sales arrive about {Math.round(z(s.debtorDays) / 30)} month{Math.round(z(s.debtorDays) / 30) === 1 ? '' : 's'} later in the bank.{s.vatRegistered && <> VAT you collect is held for HMRC and paid quarterly, so it inflates your balance until the return is due. {r.vatOutstanding > 0 && <>{gbp(r.vatOutstanding)} of VAT will still be owed after month 12.</>}</>}</p>
          </Explain>
          <LineChart
            title="Closing cash balance by month"
            categories={labels}
            series={[
              { label: 'Base case', values: r.months.map((m) => m.closing), color: SERIES.navy, area: true },
              { label: 'Downside', values: down.months.map((m) => m.closing), color: SERIES.warn, dashed: true },
            ]}
            threshold={{ value: z(s.minimumBalance), label: 'Minimum buffer' }}
          />
          <BarChart
            title="Cash in and cash out (base case)"
            categories={labels}
            series={[
              { label: 'Receipts', values: r.months.map((m) => m.receipts), color: SERIES.teal },
              { label: 'Payments', values: r.months.map((m) => -(m.supplierPayments + m.overheads + m.capex + m.vat)), color: SERIES.slate },
            ]}
          />
          <section class="panel">
            <header class="panel-head"><h3>Monthly cash flow (base case)</h3></header>
            <div class="panel-body">
              <table class="data-table">
                <thead><tr><th>Month</th><th class="r">Receipts</th><th class="r">Suppliers</th><th class="r">Overheads</th><th class="r">Capital</th><th class="r">VAT</th><th class="r">Closing</th></tr></thead>
                <tbody>{r.months.map((m) => <tr><th scope="row">{labels[m.month]}</th><td class="r">{gbp(m.receipts)}</td><td class="r">{gbp(m.supplierPayments)}</td><td class="r">{gbp(m.overheads)}</td><td class="r">{gbp(m.capex)}</td><td class="r">{gbp(m.vat)}</td><td class={`r strong ${m.closing < z(s.minimumBalance) ? 'neg' : ''}`}>{gbp(m.closing)}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
        </>
      }
    />
  );
}
