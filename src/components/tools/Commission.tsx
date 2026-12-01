/** @jsxImportSource preact */
import { commissionCalc, scenarioAt, type Band } from '../../lib/calc/commission';
import { gbp, pct } from '../../lib/format';
import { FieldGroup, NumberField, Segmented } from '../ui/fields';
import { BarChart, Bullet, LineChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

type NBand = { from: number | null; to: number | null; rate: number | null };

const DEFAULTS = {
  period: 'annual' as 'annual' | 'quarterly',
  otc: 24000 as number | null,
  revenueTarget: 1200000 as number | null,
  revenueActual: 1290000 as number | null,
  gpTarget: 360000 as number | null,
  gpActual: 342000 as number | null,
  teamAttainment: 1.04 as number | null,
  wRevenue: 0.5 as number | null,
  wGp: 0.3 as number | null,
  wTeam: 0.2 as number | null,
  threshold: 0.6 as number | null,
  cap: 2 as number | null,
  bands: [
    { from: 0, to: 1, rate: 1 },
    { from: 1, to: 1.25, rate: 1.5 },
    { from: 1.25, to: null, rate: 2 },
  ] as NBand[],
  stage1: 0.75 as number | null,
};

export default function Commission() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const bands: Band[] = s.bands.map((b) => ({ from: z(b.from), to: b.to, rate: z(b.rate) }));
  const input = {
    otc: z(s.otc), revenueTarget: z(s.revenueTarget), revenueActual: z(s.revenueActual), gpTarget: z(s.gpTarget), gpActual: z(s.gpActual),
    teamAttainment: z(s.teamAttainment), weights: { revenue: z(s.wRevenue), gp: z(s.wGp), team: z(s.wTeam) },
    threshold: z(s.threshold), cap: z(s.cap) || Infinity, bands,
    stages: [
      { label: 'Paid on invoice', share: z(s.stage1) },
      { label: 'Paid when customer pays', share: 1 - z(s.stage1) },
    ],
  };
  const r = commissionCalc(input);
  const weightsOk = Math.abs(r.weightTotal - 1) < 0.0001;
  const per = s.period === 'annual' ? 'year' : 'quarter';
  const scenarios = [0.6, 0.8, 1, 1.2, 1.5].map((a) => ({ a, total: scenarioAt(input, a) }));

  const setBand = (i: number, p: Partial<NBand>) => patch({ bands: s.bands.map((b, j) => (j === i ? { ...b, ...p } : b)) });

  const report = (): ReportRow[] => [
    { section: 'Plan', label: `On-target commission (per ${per})`, value: gbp(s.otc) },
    { section: 'Plan', label: 'Weightings (revenue / GP / team)', value: `${pct(s.wRevenue, 0)} / ${pct(s.wGp, 0)} / ${pct(s.wTeam, 0)}` },
    { section: 'Plan', label: 'Threshold', value: pct(s.threshold, 0) },
    { section: 'Plan', label: 'Cap per measure', value: `${pct(s.cap, 0)} of OTC` },
    ...s.bands.map((b) => ({ section: 'Plan', label: `Band ${pct(b.from, 0)} to ${b.to === null ? 'no limit' : pct(b.to, 0)}`, value: `${b.rate}× rate` })),
    ...r.measures.map((m) => ({ section: 'Performance', label: m.label, value: `${pct(m.attainment)} attainment, ${gbp(m.commission)}` })),
    { section: 'Result', label: 'Total commission', value: gbp(r.total) },
    ...r.stages.map((x) => ({ section: 'Result', label: x.label, value: gbp(x.amount) })),
  ];

  return (
    <ToolLayout
      toolbar={<Toolbar onReset={reset} report={report} filename="sales-commission" />}
      inputs={
        <>
          <FieldGroup title="Plan">
            <Segmented label="Period" value={s.period} onChange={set('period')} options={[{ value: 'annual', label: 'Annual' }, { value: 'quarterly', label: 'Quarterly' }]} />
            <NumberField label={`On-target commission per ${per}`} kind="gbp" value={s.otc} onChange={set('otc')} min={0} hint="What the person earns at exactly 100% of every target." />
          </FieldGroup>
          <FieldGroup title="Targets and results">
            <div class="fg-body fg-body--2">
              <NumberField label="Revenue target" kind="gbp" value={s.revenueTarget} onChange={set('revenueTarget')} min={0} />
              <NumberField label="Revenue achieved" kind="gbp" value={s.revenueActual} onChange={set('revenueActual')} min={0} />
              <NumberField label="Gross profit target" kind="gbp" value={s.gpTarget} onChange={set('gpTarget')} min={0} />
              <NumberField label="Gross profit achieved" kind="gbp" value={s.gpActual} onChange={set('gpActual')} min={0} />
            </div>
            <NumberField label="Team attainment" kind="pct" value={s.teamAttainment} onChange={set('teamAttainment')} min={0} max={500} hint="The team's overall result as % of its target." />
          </FieldGroup>
          <FieldGroup title="Weightings">
            <div class="fg-body fg-body--2">
              <NumberField label="Revenue" kind="pct" value={s.wRevenue} onChange={set('wRevenue')} min={0} max={100} />
              <NumberField label="Gross profit" kind="pct" value={s.wGp} onChange={set('wGp')} min={0} max={100} />
              <NumberField label="Team" kind="pct" value={s.wTeam} onChange={set('wTeam')} min={0} max={100} />
            </div>
            <span class={`weights-note ${weightsOk ? '' : 'is-bad'}`} role={weightsOk ? undefined : 'alert'}>Weightings total {pct(r.weightTotal, 0)}{weightsOk ? '' : '. They should total 100%.'}</span>
          </FieldGroup>
          <FieldGroup title="Payout curve">
            <div class="fg-body fg-body--2">
              <NumberField label="Threshold" kind="pct" value={s.threshold} onChange={set('threshold')} min={0} max={100} hint="Nothing paid on a measure below this." />
              <NumberField label="Cap per measure" kind="pct" value={s.cap} onChange={set('cap')} min={0} hint="Maximum payout as % of OTC." />
            </div>
            {s.bands.map((b, i) => (
              <div class="band-row">
                <NumberField label={i === 0 ? 'From' : ' '} ariaLabel={`Band ${i + 1} from`} kind="pct" value={b.from} onChange={(v) => setBand(i, { from: v })} min={0} />
                <NumberField label={i === 0 ? 'To' : ' '} ariaLabel={`Band ${i + 1} to`} kind="pct" value={b.to} onChange={(v) => setBand(i, { to: v })} min={0} required={false} />
                <NumberField label={i === 0 ? 'Rate (×)' : ' '} ariaLabel={`Band ${i + 1} rate`} kind="number" value={b.rate} onChange={(v) => setBand(i, { rate: v })} min={0} max={10} />
                <button type="button" class="icon-btn" aria-label={`Remove band ${i + 1}`} onClick={() => patch({ bands: s.bands.filter((_, j) => j !== i) })}>×</button>
              </div>
            ))}
            <button type="button" class="btn btn--ghost btn--small" onClick={() => { const last = s.bands[s.bands.length - 1]; patch({ bands: [...s.bands, { from: last?.to ?? 1, to: null, rate: 1 }] }); }}>+ Add band</button>
            <span class="nf-hint">Leave "To" blank for no upper limit. A rate of 1.5× means each 1% of attainment in that band pays 1.5% of OTC.</span>
          </FieldGroup>
          <FieldGroup title="Payment stages">
            <NumberField label="Paid when invoiced" kind="pct" value={s.stage1} onChange={set('stage1')} min={0} max={100} hint="The rest is paid once the customer has paid." />
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          {!weightsOk && <div class="alert">Weightings total {pct(r.weightTotal, 0)}, not 100%. Results below use the weightings as entered.</div>}
          <StatRow>
            <Stat big label={`Commission payable this ${per}`} value={gbp(r.total)} sub={`${pct(r.overallPayout, 0)} of on-target commission`} />
            {r.stages.map((x) => <Stat label={x.label} value={gbp(x.amount)} sub={pct(x.share, 0)} />)}
          </StatRow>
          <div class="grid">
            <Bullet label="Revenue" actual={z(s.revenueActual)} target={z(s.revenueTarget)} fmt={(n) => gbp(n)} />
            <Bullet label="Gross profit" actual={z(s.gpActual)} target={z(s.gpTarget)} fmt={(n) => gbp(n)} />
            <Bullet label="Team" actual={z(s.teamAttainment)} target={1} fmt={(n) => pct(n, 0)} />
          </div>
          <table class="data-table">
            <thead><tr><th>Measure</th><th class="r">Attainment</th><th class="r">Payout</th><th class="r">Weight</th><th class="r">Commission</th></tr></thead>
            <tbody>{r.measures.map((m) => <tr><th scope="row">{m.label}</th><td class="r">{pct(m.attainment)}</td><td class="r">{pct(m.payoutRatio)}</td><td class="r">{pct(m.weight, 0)}</td><td class="r">{gbp(m.commission)}</td></tr>)}</tbody>
            <tfoot><tr><td>Total</td><td /><td /><td class="r">{pct(r.weightTotal, 0)}</td><td class="r">{gbp(r.total)}</td></tr></tfoot>
          </table>
          {r.measures.some((m) => m.attainment !== null && m.attainment < z(s.threshold)) && (
            <Explain><p>At least one measure is below the {pct(s.threshold, 0)} threshold, so it pays nothing. Thresholds stop the plan paying for poor performance, but set too high they can demotivate people early in the period.</p></Explain>
          )}
          <LineChart
            title="Payout curve: % of on-target commission by attainment"
            categories={r.curve.map((p) => pct(p.attainment, 0))}
            series={[{ label: 'Payout', values: r.curve.map((p) => p.payout), color: SERIES.teal, area: true }]}
            fmt={(n) => pct(n, 0)}
            xLabel="Attainment against target"
            markX={{ index: 20, label: 'Target' }}
          />
          <BarChart
            title={`Commission if every measure lands at the same level`}
            categories={scenarios.map((x) => pct(x.a, 0))}
            series={[{ label: 'Commission', values: scenarios.map((x) => x.total), color: SERIES.navy }]}
            colorFor={(_, c) => (scenarios[c].a === 1 ? SERIES.teal : undefined)}
          />
        </>
      }
    />
  );
}
