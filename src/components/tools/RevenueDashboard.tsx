/** @jsxImportSource preact */
import { revenueCalc } from '../../lib/calc/revenue';
import { gbp, pct } from '../../lib/format';
import { FieldGroup, NumberField, SelectField } from '../ui/fields';
import { BarChart, LineChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, RagPill, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

type Q = { target: number | null; actual: number | null; contracted: number | null; forecast: number | null };

const DEFAULTS = {
  completed: '2' as '0' | '1' | '2' | '3' | '4',
  amberAt: 0.9 as number | null,
  quarters: [
    { target: 550000, actual: 512000, contracted: 0, forecast: 0 },
    { target: 600000, actual: 618000, contracted: 0, forecast: 0 },
    { target: 650000, actual: null, contracted: 455000, forecast: 140000 },
    { target: 700000, actual: null, contracted: 310000, forecast: 260000 },
  ] as Q[],
};

const RAG_COLOR = { green: SERIES.good, amber: SERIES.warn, red: SERIES.bad };

export default function RevenueDashboard() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const completed = Number(s.completed);
  const r = revenueCalc({
    quarters: s.quarters.map((q) => ({ target: z(q.target), actual: z(q.actual), contracted: z(q.contracted), forecast: z(q.forecast) })),
    completed,
    amberAt: z(s.amberAt),
  });
  const setQ = (i: number, k: keyof Q, v: number | null) => patch({ quarters: s.quarters.map((q, j) => (j === i ? { ...q, [k]: v } : q)) });
  const ragLabel = (rag: 'green' | 'amber' | 'red') =>
    rag === 'green' ? 'at or above target' : rag === 'amber' ? `within ${pct(1 - z(s.amberAt), 0)} of target` : `more than ${pct(1 - z(s.amberAt), 0)} below target`;

  const report = (): ReportRow[] => [
    { section: 'Year to date', label: 'Target', value: gbp(r.ytdTarget) },
    { section: 'Year to date', label: 'Actual', value: gbp(r.ytdActual) },
    { section: 'Year to date', label: 'Ahead / behind plan', value: gbp(r.ytdVariance) },
    { section: 'Full year', label: 'Annual target', value: gbp(r.annualTarget) },
    { section: 'Full year', label: 'Secured (actual + contracted)', value: gbp(r.secured) },
    { section: 'Full year', label: 'Outlook (secured + forecast)', value: gbp(r.outlook) },
    { section: 'Full year', label: 'Still to achieve', value: gbp(r.remainingToTarget) },
    { section: 'Full year', label: 'Status', value: `${r.fyRag.toUpperCase()}: ${ragLabel(r.fyRag)}` },
    ...r.perQuarter.map((q) => ({ section: 'Quarters', label: `${q.label} (${q.isDone ? 'actual' : 'outlook'})`, value: `${gbp(q.value)} vs ${gbp(q.target)}` })),
  ];

  return (
    <ToolLayout
      toolbar={<Toolbar onReset={reset} report={report} filename="revenue-performance" />}
      inputs={
        <>
          <FieldGroup title="Reporting position">
            <SelectField label="Quarters completed" value={s.completed} onChange={set('completed')} options={['0', '1', '2', '3', '4'].map((v) => ({ value: v as typeof s.completed, label: v === '0' ? 'None yet' : `${v} of 4` }))} hint="Completed quarters use actual revenue. Later quarters use contracted plus forecast." />
            <NumberField label="Amber threshold" kind="pct" value={s.amberAt} onChange={set('amberAt')} min={50} max={100} hint="At or above 100% is green; between this and 100% is amber; below is red." />
          </FieldGroup>
          {s.quarters.map((q, i) => (
            <FieldGroup title={`Q${i + 1}${i < completed ? ' (completed)' : ''}`}>
              <div class="fg-body fg-body--2">
                <NumberField label="Target" kind="gbp" value={q.target} onChange={(v) => setQ(i, 'target', v)} min={0} />
                {i < completed ? (
                  <NumberField label="Actual" kind="gbp" value={q.actual} onChange={(v) => setQ(i, 'actual', v)} min={0} />
                ) : (
                  <>
                    <NumberField label="Contracted" kind="gbp" value={q.contracted} onChange={(v) => setQ(i, 'contracted', v)} min={0} required={false} hint="Signed and secured." />
                    <NumberField label="Forecast" kind="gbp" value={q.forecast} onChange={(v) => setQ(i, 'forecast', v)} min={0} required={false} hint="Not yet secured." />
                  </>
                )}
              </div>
            </FieldGroup>
          ))}
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          <StatRow>
            <Stat big label="Full-year outlook" value={gbp(r.outlook)} sub={`${pct(r.fyRatio, 0)} of ${gbp(r.annualTarget)} target`} />
            <Stat label="Year to date" value={gbp(r.ytdActual)} sub={completed ? `${r.ytdVariance >= 0 ? 'Ahead by' : 'Behind by'} ${gbp(Math.abs(r.ytdVariance))}` : 'No completed quarters'} tone={completed ? (r.ytdVariance >= 0 ? 'good' : 'bad') : undefined} />
            <Stat label="Still to achieve" value={gbp(r.remainingToTarget)} sub="Annual target less actual to date" />
          </StatRow>
          <div class="rag-row">
            <span>Full year: <RagPill rag={r.fyRag} label={ragLabel(r.fyRag)} /></span>
            {r.ytdRag && <span>Year to date: <RagPill rag={r.ytdRag} label={ragLabel(r.ytdRag)} /></span>}
          </div>
          <Explain>
            <p>
              Of the {gbp(r.outlook)} outlook, <strong>{gbp(r.secured)}</strong> is secured (achieved or contracted) and <strong>{gbp(r.outlook - r.secured)}</strong> is forecast and not yet won.
              {r.gapAfterSecured > 0 && <> To reach target you need to convert <strong>{gbp(r.gapAfterSecured)}</strong> of forecast or new business{r.gapAfterOutlook > 0 && <>, and even if all forecast lands you will be <strong>{gbp(r.gapAfterOutlook)}</strong> short</>}.</>}
            </p>
          </Explain>
          <BarChart
            title="Quarterly revenue against target"
            categories={r.perQuarter.map((q) => `${q.label}${q.isDone ? '' : ' (outlook)'}`)}
            series={[{ label: completed ? 'Actual or outlook' : 'Outlook', values: r.perQuarter.map((q) => q.value), color: SERIES.teal }]}
            refLine={{ values: r.perQuarter.map((q) => q.target), label: 'Target' }}
            colorFor={(_, c) => RAG_COLOR[r.perQuarter[c].rag]}
          />
          <LineChart
            title="Cumulative revenue against plan"
            categories={r.cumulative.map((c) => c.label)}
            series={[
              { label: 'Cumulative target', values: r.cumulative.map((c) => c.target), color: SERIES.navy, dashed: true },
              { label: 'Cumulative actual and outlook', values: r.cumulative.map((c) => c.outlook), color: SERIES.teal, area: true },
            ]}
            markX={completed > 0 && completed < 4 ? { index: completed - 1, label: 'Today' } : undefined}
          />
          <table class="data-table">
            <thead><tr><th>Quarter</th><th class="r">Target</th><th class="r">Actual / outlook</th><th class="r">vs target</th><th>Status</th></tr></thead>
            <tbody>{r.perQuarter.map((q) => <tr><th scope="row">{q.label}{q.isDone ? '' : ' (outlook)'}</th><td class="r">{gbp(q.target)}</td><td class="r">{gbp(q.value)}</td><td class="r">{pct(q.ratio, 0)}</td><td><RagPill rag={q.target ? q.rag : null} label="" /></td></tr>)}</tbody>
          </table>
        </>
      }
    />
  );
}
