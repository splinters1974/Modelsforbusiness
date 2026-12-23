/** @jsxImportSource preact */
import { budgetCalc, PROFILES, type BudgetLine, type Profile } from '../../lib/calc/budget';
import { gbp, MONTHS } from '../../lib/format';
import { FieldGroup, NumberField, SelectField, Segmented } from '../ui/fields';
import { BarChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, downloadCsv, trackTool, type ReportRow } from '../ui/shell';
import { uid, useToolState, z } from '../ui/hooks';

type Line = Omit<BudgetLine, 'annual'> & { annual: number | null };

const DEFAULTS = {
  startMonth: '3',
  monthsElapsed: '6',
  view: 'quarterly' as 'monthly' | 'quarterly',
  lines: [
    { id: 'b1', name: 'Product sales', type: 'revenue', annual: 1450000, profile: 'q4-heavy', actualYtd: 655000, forecastOverride: null },
    { id: 'b2', name: 'Services and support', type: 'revenue', annual: 380000, profile: 'even', actualYtd: 201000, forecastOverride: null },
    { id: 'b3', name: 'Cost of sales', type: 'cost', annual: 690000, profile: 'q4-heavy', actualYtd: 318000, forecastOverride: null },
    { id: 'b4', name: 'Salaries and on-costs', type: 'cost', annual: 610000, profile: 'even', actualYtd: 312000, forecastOverride: null },
    { id: 'b5', name: 'Premises', type: 'cost', annual: 96000, profile: 'even', actualYtd: 48000, forecastOverride: null },
    { id: 'b6', name: 'Marketing', type: 'cost', annual: 72000, profile: 'front-loaded', actualYtd: 44500, forecastOverride: null },
    { id: 'b7', name: 'IT and software', type: 'cost', annual: 38000, profile: 'even', actualYtd: 17600, forecastOverride: null },
  ] as Line[],
};

export default function Budget() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const start = Number(s.startMonth);
  const elapsed = Number(s.monthsElapsed);
  const labels = Array.from({ length: 12 }, (_, i) => MONTHS[(start + i) % 12]);
  const r = budgetCalc(s.lines.map((l) => ({ ...l, annual: z(l.annual) })), elapsed);
  const setLine = (id: string, p: Partial<Line>) => patch({ lines: s.lines.map((l) => (l.id === id ? { ...l, ...p } : l)) });
  const vCell = (v: number | null) => <td class={`r ${v === null ? '' : v < 0 ? 'neg' : 'pos'}`}>{v === null ? '–' : `${v > 0 ? '+' : ''}${gbp(v)}`}</td>;

  const report = (): ReportRow[] => [
    { section: 'Summary', label: 'Months elapsed', value: `${elapsed} of 12` },
    { section: 'Summary', label: 'Budgeted profit (full year)', value: gbp(r.profit.annual) },
    { section: 'Summary', label: 'Forecast profit (full year)', value: gbp(r.profit.forecast) },
    { section: 'Summary', label: 'Profit YTD: actual vs budget', value: `${gbp(r.profit.actual)} vs ${gbp(r.profit.ytd)}` },
    ...r.rows.map((x) => ({ section: 'Lines (forecast vs budget)', label: x.name, value: `${gbp(x.forecast)} vs ${gbp(x.annual)}` })),
  ];

  const exportPhasing = () =>
    downloadCsv('budget-phasing.csv', [
      ['Line', 'Type', ...labels, 'Annual'],
      ...r.rows.map((x) => [x.name, x.type, ...x.monthly.map((m) => Math.round(m)), x.annual]),
    ]);

  const quarterLabels = ['Q1', 'Q2', 'Q3', 'Q4'];

  return (
    <div class="tool--wide">
      <ToolLayout
        toolbar={<Toolbar onReset={reset} report={report} filename="budget-summary" extra={<button type="button" class="btn btn--ghost btn--small" onClick={(e) => { exportPhasing(); trackTool(e.currentTarget as Element, 'report_export', { report_type: 'csv' }); }}>Export phasing</button>} />}
        inputs={
          <>
            <div class="grid grid--3">
              <SelectField label="Financial year starts" value={s.startMonth} onChange={set('startMonth')} options={MONTHS.map((m, i) => ({ value: String(i), label: m }))} />
              <SelectField label="Months elapsed" value={s.monthsElapsed} onChange={set('monthsElapsed')} options={Array.from({ length: 13 }, (_, i) => ({ value: String(i), label: i === 0 ? 'None' : `${i} (to end ${labels[i - 1]})` }))} />
              <Segmented label="Show allocation" value={s.view} onChange={set('view')} options={[{ value: 'quarterly', label: 'Quarterly' }, { value: 'monthly', label: 'Monthly' }]} />
            </div>
            <FieldGroup title="Budget lines">
              <div class="scroll-x">
                <table class="edit-table">
                  <thead><tr><th>Line</th><th>Type</th><th class="r">Annual budget</th><th>Phasing</th><th class="r">Actual to date</th><th class="r">Full-year forecast</th><th><span class="sr-only">Remove</span></th></tr></thead>
                  <tbody>
                    {s.lines.map((l) => (
                      <tr>
                        <td><input class="tbl-input" value={l.name} aria-label="Line name" onInput={(e) => setLine(l.id, { name: (e.target as HTMLInputElement).value })} /></td>
                        <td><select class="tbl-input" aria-label={`${l.name} type`} value={l.type} onChange={(e) => setLine(l.id, { type: (e.target as HTMLSelectElement).value as 'revenue' | 'cost' })}><option value="revenue">Revenue</option><option value="cost">Cost</option></select></td>
                        <td class="w-md"><NumberField compact label="Annual" ariaLabel={`${l.name} annual budget`} kind="gbp" value={l.annual} onChange={(v) => setLine(l.id, { annual: v })} min={0} /></td>
                        <td><select class="tbl-input" aria-label={`${l.name} phasing`} value={l.profile} onChange={(e) => setLine(l.id, { profile: (e.target as HTMLSelectElement).value as Profile })}>{Object.entries(PROFILES).map(([k, p]) => <option value={k}>{p.label}</option>)}</select></td>
                        <td class="w-md"><NumberField compact label="Actual" ariaLabel={`${l.name} actual to date`} kind="gbp" value={l.actualYtd} onChange={(v) => setLine(l.id, { actualYtd: v })} min={0} required={false} /></td>
                        <td class="w-md"><NumberField compact label="Forecast" ariaLabel={`${l.name} full-year forecast (blank = automatic)`} kind="gbp" value={l.forecastOverride} onChange={(v) => setLine(l.id, { forecastOverride: v })} min={0} required={false} /></td>
                        <td><button type="button" class="icon-btn" aria-label={`Remove ${l.name}`} onClick={() => patch({ lines: s.lines.filter((x) => x.id !== l.id) })}>×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button type="button" class="btn btn--ghost btn--small add-row" onClick={() => patch({ lines: [...s.lines, { id: uid('b'), name: 'New line', type: 'cost', annual: null, profile: 'even', actualYtd: null, forecastOverride: null }] })}>+ Add line</button>
              <span class="nf-hint">Leave the forecast blank to use actual to date plus the remaining budget.</span>
            </FieldGroup>
          </>
        }
        results={
          <>
            <PrintSummary rows={report()} />
            <StatRow>
              <Stat big label="Forecast profit, full year" value={gbp(r.profit.forecast)} sub={`Budget ${gbp(r.profit.annual)}`} />
              <Stat label="Forecast vs budget" value={`${r.profit.forecast - r.profit.annual >= 0 ? '+' : ''}${gbp(r.profit.forecast - r.profit.annual)}`} tone={r.profit.forecast >= r.profit.annual ? 'good' : 'bad'} />
              <Stat label="Profit to date" value={gbp(r.profit.actual)} sub={`Budget to date ${gbp(r.profit.ytd)}`} tone={elapsed ? (r.profit.actual >= r.profit.ytd ? 'good' : 'bad') : undefined} />
            </StatRow>
            <section class="panel">
              <header class="panel-head"><h3>Variance by line</h3><span class="nf-hint">+ is favourable, − is adverse</span></header>
              <div class="panel-body">
                <table class="data-table">
                  <thead><tr><th>Line</th><th class="r">Budget to date</th><th class="r">Actual to date</th><th class="r">Variance to date</th><th class="r">Annual budget</th><th class="r">Forecast</th><th class="r">Full-year variance</th></tr></thead>
                  <tbody>{r.rows.map((x) => <tr><th scope="row">{x.name}</th><td class="r">{gbp(x.budgetYtd)}</td><td class="r">{x.actualYtd === null ? '–' : gbp(x.actualYtd)}</td>{vCell(x.ytdVariance)}<td class="r">{gbp(x.annual)}</td><td class="r">{gbp(x.forecast)}</td>{vCell(x.fyVariance)}</tr>)}</tbody>
                  <tfoot><tr><td>Profit</td><td class="r">{gbp(r.profit.ytd)}</td><td class="r">{gbp(r.profit.actual)}</td>{vCell(elapsed ? r.profit.actual - r.profit.ytd : null)}<td class="r">{gbp(r.profit.annual)}</td><td class="r">{gbp(r.profit.forecast)}</td>{vCell(r.profit.forecast - r.profit.annual)}</tr></tfoot>
                </table>
              </div>
            </section>
            <BarChart
              title="Annual budget and forecast by line"
              categories={r.rows.map((x) => (x.name.length > 14 ? `${x.name.slice(0, 13)}…` : x.name))}
              series={[
                { label: 'Budget', values: r.rows.map((x) => x.annual), color: SERIES.light },
                { label: 'Forecast', values: r.rows.map((x) => x.forecast), color: SERIES.navy },
              ]}
              colorFor={(si, c) => (si === 1 && r.rows[c].fyVariance < 0 ? SERIES.bad : undefined)}
            />
            <section class="panel">
              <header class="panel-head"><h3>{s.view === 'monthly' ? 'Monthly' : 'Quarterly'} budget allocation</h3></header>
              <div class="panel-body">
                <table class="data-table">
                  <thead><tr><th>Line</th>{(s.view === 'monthly' ? labels : quarterLabels).map((h) => <th class="r">{h}</th>)}</tr></thead>
                  <tbody>{r.rows.map((x) => <tr><th scope="row">{x.name}</th>{(s.view === 'monthly' ? x.monthly : x.quarterly).map((v) => <td class="r">{gbp(v)}</td>)}</tr>)}</tbody>
                  <tfoot><tr><td>Net</td>{(s.view === 'monthly' ? r.monthlyNet : [0, 1, 2, 3].map((q) => r.monthlyNet.slice(q * 3, q * 3 + 3).reduce((a, b) => a + b, 0))).map((v) => <td class="r">{gbp(v)}</td>)}</tr></tfoot>
                </table>
              </div>
            </section>
            <Explain><p>Year-to-date budget follows each line's phasing, so a line with a strong final quarter is not shown as behind just because the money hasn't come in yet. Get the phasing right and the variances become meaningful.</p></Explain>
          </>
        }
      />
    </div>
  );
}
