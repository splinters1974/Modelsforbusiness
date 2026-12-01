/** @jsxImportSource preact */
import { useRef, useState } from 'preact/hooks';
import { fromCsv, pipelineCalc, STAGES, toCsv, type Opportunity, type StageId } from '../../lib/calc/pipeline';
import { gbp, MONTHS, num, pct } from '../../lib/format';
import { FieldGroup, NumberField, Segmented } from '../ui/fields';
import { BarChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { uid, useToolState, z } from '../ui/hooks';

type Row = Omit<Opportunity, 'value' | 'probability'> & { value: number | null; probability: number | null };

const SAMPLE: Row[] = [
  { id: 'o1', name: 'Northfield Logistics: fleet software', value: 85000, stage: 'won', probability: 1, closeMonth: '2027-01' },
  { id: 'o2', name: 'Harbour Dental Group renewal', value: 42000, stage: 'negotiation', probability: 0.75, closeMonth: '2027-02' },
  { id: 'o3', name: 'Castlegate Homes phase 2', value: 160000, stage: 'proposal', probability: 0.5, closeMonth: '2027-04' },
  { id: 'o4', name: 'Brightwell Foods', value: 64000, stage: 'qualified', probability: 0.25, closeMonth: '2027-05' },
  { id: 'o5', name: 'Avonmere Council framework', value: 220000, stage: 'qualified', probability: 0.25, closeMonth: '2027-07' },
  { id: 'o6', name: 'Redcliffe Engineering', value: 38000, stage: 'proposal', probability: 0.5, closeMonth: '2027-06' },
  { id: 'o7', name: 'Pennant Hotels refresh', value: 55000, stage: 'lead', probability: 0.1, closeMonth: '2027-09' },
  { id: 'o8', name: 'Kestrel Recruitment', value: 29000, stage: 'won', probability: 1, closeMonth: '2027-03' },
  { id: 'o9', name: 'Old Mill Leisure', value: 47000, stage: 'lost', probability: 0, closeMonth: '2027-02' },
  { id: 'o10', name: 'Fernhill Academy Trust', value: 96000, stage: 'negotiation', probability: 0.75, closeMonth: '2027-10' },
];

const DEFAULTS = {
  target: 900000 as number | null,
  periodStart: '2027-01',
  scenario: 'base' as 'low' | 'base' | 'high',
  rows: SAMPLE,
};
const ADJ = { low: -0.25, base: 0, high: 0.15 };
const monthLabel = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(2, 4)}`;

export default function Pipeline() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const ops: Opportunity[] = s.rows.map((r) => ({ ...r, value: z(r.value), probability: z(r.probability) }));
  const r = pipelineCalc({ opportunities: ops, target: z(s.target), periodStart: s.periodStart, probabilityAdjustment: ADJ[s.scenario] });

  const setRow = (id: string, p: Partial<Row>) => patch({ rows: s.rows.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const setStage = (id: string, stage: StageId) => setRow(id, { stage, probability: STAGES.find((x) => x.id === stage)!.defaultProbability });

  const exportOps = () => {
    const blob = new Blob([toCsv(ops)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pipeline-opportunities.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importOps = async (f: File) => {
    if (f.size > 500_000) { setImportMsg('That file is too large. Please use a CSV under 500 KB.'); return; }
    const { rows, errors } = fromCsv(await f.text());
    if (rows.length) patch({ rows });
    setImportMsg(`${rows.length} opportunities imported.${errors.length ? ` ${errors.length} rows skipped.` : ''}`);
  };

  const coverageTone = r.coverage === null ? undefined : r.coverage >= 3 ? 'good' : r.coverage >= 2 ? 'warn' : 'bad';

  const report = (): ReportRow[] => [
    { section: 'Settings', label: 'Target for period', value: gbp(s.target) },
    { section: 'Settings', label: 'Period starts', value: monthLabel(s.periodStart) },
    { section: 'Settings', label: 'Scenario', value: s.scenario === 'base' ? 'Base' : s.scenario === 'low' ? 'Cautious (−25% probability)' : 'Optimistic (+15% probability)' },
    { section: 'Forecast', label: 'Contracted (won)', value: gbp(r.contracted) },
    { section: 'Forecast', label: 'Weighted open pipeline', value: gbp(r.weightedOpen) },
    { section: 'Forecast', label: 'Forecast (contracted + weighted)', value: gbp(r.forecast) },
    { section: 'Forecast', label: 'Shortfall against target', value: gbp(r.shortfall) },
    { section: 'Forecast', label: 'Unweighted open pipeline', value: gbp(r.unweightedOpen) },
    { section: 'Forecast', label: 'Pipeline coverage', value: r.coverage === null ? 'Target met' : `${num(r.coverage, 1)}×` },
  ];

  return (
    <ToolLayout
      toolbar={<Toolbar onReset={reset} report={report} filename="pipeline-forecast" extra={
        <>
          <button type="button" class="btn btn--ghost btn--small" onClick={exportOps}>Export opportunities</button>
          <button type="button" class="btn btn--ghost btn--small" onClick={() => fileRef.current?.click()}>Import CSV</button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" class="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) importOps(f); (e.target as HTMLInputElement).value = ''; }} />
        </>
      } />}
      inputs={
        <>
          <FieldGroup title="Period and target">
            <NumberField label="Revenue target for the 12 months" kind="gbp" value={s.target} onChange={set('target')} min={0} />
            <div class="nf">
              <label class="nf-label" for="pstart">First month of period</label>
              <input id="pstart" class="nf-select" type="month" value={s.periodStart} onInput={(e) => { const v = (e.target as HTMLInputElement).value; if (/^\d{4}-\d{2}$/.test(v)) set('periodStart')(v); }} />
            </div>
          </FieldGroup>
          <FieldGroup title="Scenario">
            <Segmented label="Probability view" value={s.scenario} onChange={set('scenario')} options={[{ value: 'low', label: 'Cautious' }, { value: 'base', label: 'Base' }, { value: 'high', label: 'Optimistic' }]} />
            <span class="nf-hint">Cautious reduces every open deal's probability by 25%; optimistic raises it by 15%. Won deals are unaffected.</span>
          </FieldGroup>
          {importMsg && <p class="nf-hint" role="status">{importMsg}</p>}
          <p class="nf-hint">CSV columns: Name, Value, Stage, Probability %, Close month (YYYY-MM). Export the sample to see the format. Files are read in your browser and never uploaded.</p>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          <StatRow>
            <Stat big label="Forecast for the period" value={gbp(r.forecast)} sub={`${pct(z(s.target) ? r.forecast / z(s.target) : null, 0)} of target`} />
            <Stat label="Contracted" value={gbp(r.contracted)} sub="Won deals only" />
            <Stat label="Weighted pipeline" value={gbp(r.weightedOpen)} sub="Not yet secured" />
          </StatRow>
          <StatRow>
            <Stat label="Shortfall against target" value={gbp(r.shortfall)} tone={r.shortfall > 0 ? 'bad' : 'good'} sub={r.surplus > 0 ? `${gbp(r.surplus)} ahead` : undefined} />
            <Stat label="Pipeline coverage" value={r.coverage === null ? 'Met' : `${num(r.coverage, 1)}×`} tone={coverageTone} sub="Open pipeline ÷ target still to win" />
            <Stat label="Open pipeline (unweighted)" value={gbp(r.unweightedOpen)} />
          </StatRow>
          <Explain>
            <p><strong>Contracted revenue is certain; weighted pipeline is not.</strong> {gbp(r.weightedOpen)} of the forecast depends on deals closing at their stated probabilities. A common rule of thumb is to hold around three times the remaining target in open pipeline.{r.outsidePeriod > 0 && ` ${r.outsidePeriod} opportunit${r.outsidePeriod === 1 ? 'y closes' : 'ies close'} outside this period and ${r.outsidePeriod === 1 ? 'is' : 'are'} excluded.`}</p>
          </Explain>
          <BarChart
            title="Monthly forecast: contracted and weighted pipeline"
            categories={r.byMonth.map((m) => monthLabel(m.month))}
            series={[
              { label: 'Contracted', values: r.byMonth.map((m) => m.contracted), color: SERIES.navy },
              { label: 'Weighted pipeline', values: r.byMonth.map((m) => m.weighted), color: SERIES.teal },
            ]}
            stacked
          />
          <BarChart
            title="Quarterly forecast against an even quarterly target"
            categories={r.quarters.map((q) => q.label)}
            series={[
              { label: 'Contracted', values: r.quarters.map((q) => q.contracted), color: SERIES.navy },
              { label: 'Weighted pipeline', values: r.quarters.map((q) => q.weighted), color: SERIES.teal },
            ]}
            stacked
            refLine={{ values: r.quarters.map(() => z(s.target) / 4), label: 'Quarterly target' }}
          />
          <section class="panel">
            <header class="panel-head"><h3>Opportunities</h3><span class="nf-hint">{s.rows.length} rows</span></header>
            <div class="panel-body">
              <table class="edit-table">
                <thead><tr><th>Opportunity</th><th class="r">Value</th><th>Stage</th><th class="r">Probability</th><th>Close</th><th class="r">Weighted</th><th><span class="sr-only">Remove</span></th></tr></thead>
                <tbody>
                  {s.rows.map((o, i) => (
                    <tr>
                      <td><input class="tbl-input" value={o.name} aria-label="Opportunity name" onInput={(e) => setRow(o.id, { name: (e.target as HTMLInputElement).value })} /></td>
                      <td class="w-md"><NumberField compact label="Value" ariaLabel={`${o.name} value`} kind="gbp" value={o.value} onChange={(v) => setRow(o.id, { value: v })} min={0} /></td>
                      <td><select class="tbl-input" aria-label={`${o.name} stage`} value={o.stage} onChange={(e) => setStage(o.id, (e.target as HTMLSelectElement).value as StageId)}>{STAGES.map((st) => <option value={st.id}>{st.label}</option>)}</select></td>
                      <td class="w-sm"><NumberField compact label="Probability" ariaLabel={`${o.name} probability`} kind="pct" value={o.probability} onChange={(v) => setRow(o.id, { probability: v })} min={0} max={100} /></td>
                      <td><input class="tbl-input" type="month" aria-label={`${o.name} close month`} value={o.closeMonth} onInput={(e) => { const v = (e.target as HTMLInputElement).value; if (v) setRow(o.id, { closeMonth: v }); }} /></td>
                      <td class="r num">{gbp(r.rows[i]?.weighted)}</td>
                      <td><button type="button" class="icon-btn" aria-label={`Remove ${o.name}`} onClick={() => patch({ rows: s.rows.filter((x) => x.id !== o.id) })}>×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button type="button" class="btn btn--ghost btn--small add-row" onClick={() => patch({ rows: [...s.rows, { id: uid('opp'), name: 'New opportunity', value: null, stage: 'lead', probability: 0.1, closeMonth: s.periodStart }] })}>+ Add opportunity</button>
            </div>
          </section>
        </>
      }
    />
  );
}
