/** @jsxImportSource preact */
import { costCurve, designCalc, type Basis, type PlanDesign, type Rep } from '../../lib/calc/commissionDesign';
import { gbp, gbpShort, pct } from '../../lib/format';
import { FieldGroup, NumberField, Segmented } from '../ui/fields';
import { BarChart, LineChart, SERIES } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { uid, useToolState, z } from '../ui/hooks';

type NPlan = Omit<PlanDesign, 'gpWeight' | 'otc' | 'threshold' | 'accelerator' | 'cap'> & {
  gpWeight: number | null; otc: number | null; threshold: number | null; accelerator: number | null; cap: number | null;
};
type NRep = Omit<Rep, 'revenueTarget' | 'revenue' | 'gpMargin'> & { revenueTarget: number | null; revenue: number | null; gpMargin: number | null };

// Fictional team. Deliberately includes a high-volume, low-margin seller.
const DEFAULTS = {
  targetMargin: 0.3 as number | null,
  planA: { name: 'Current plan', basis: 'revenue', gpWeight: 0, otc: 15000, threshold: 0.5, accelerator: 1.5, cap: 2.5 } as NPlan,
  planB: { name: 'Proposed plan', basis: 'blend', gpWeight: 0.8, otc: 15000, threshold: 0.75, accelerator: 1.5, cap: 2 } as NPlan,
  reps: [
    { id: 'r1', name: 'A. Patel', revenueTarget: 900000, revenue: 1120000, gpMargin: 0.21 },
    { id: 'r2', name: 'J. Morgan', revenueTarget: 900000, revenue: 960000, gpMargin: 0.33 },
    { id: 'r3', name: 'S. Whitfield', revenueTarget: 800000, revenue: 690000, gpMargin: 0.34 },
    { id: 'r4', name: 'D. Okoro', revenueTarget: 800000, revenue: 830000, gpMargin: 0.29 },
    { id: 'r5', name: 'L. Carter', revenueTarget: 700000, revenue: 520000, gpMargin: 0.31 },
    { id: 'r6', name: 'M. Haines', revenueTarget: 700000, revenue: 805000, gpMargin: 0.36 },
    { id: 'r7', name: 'R. Bell', revenueTarget: 600000, revenue: 610000, gpMargin: 0.24 },
    { id: 'r8', name: 'T. Gill', revenueTarget: 600000, revenue: 380000, gpMargin: 0.3 },
  ] as NRep[],
};

const BASIS_LABEL: Record<Basis, string> = { revenue: 'Revenue', gp: 'Gross profit', blend: 'Blend' };

function PlanEditor({ plan, onChange, tone }: { plan: NPlan; onChange: (p: NPlan) => void; tone: 'a' | 'b' }) {
  const set = <K extends keyof NPlan>(k: K) => (v: NPlan[K]) => onChange({ ...plan, [k]: v });
  return (
    <div class={`plan-ed plan-ed--${tone}`}>
      <input class="tbl-input plan-ed-name" value={plan.name} aria-label={`Plan ${tone.toUpperCase()} name`} onInput={(e) => set('name')((e.target as HTMLInputElement).value)} />
      <Segmented label="Pays on" value={plan.basis} onChange={set('basis')} options={[{ value: 'revenue', label: 'Revenue' }, { value: 'gp', label: 'Gross profit' }, { value: 'blend', label: 'Blend' }]} />
      {plan.basis === 'blend' && <NumberField label="Weight on gross profit" kind="pct" value={plan.gpWeight} onChange={set('gpWeight')} min={0} max={100} />}
      <div class="fg-body fg-body--2">
        <NumberField label="On-target commission" kind="gbp" value={plan.otc} onChange={set('otc')} min={0} hint="Per person, per year" />
        <NumberField label="Threshold" kind="pct" value={plan.threshold} onChange={set('threshold')} min={0} max={100} hint="Nothing paid below" />
        <NumberField label="Accelerator above 100%" kind="number" value={plan.accelerator} onChange={set('accelerator')} min={0} max={5} hint="× normal rate" />
        <NumberField label="Cap" kind="pct" value={plan.cap} onChange={set('cap')} min={0} max={1000} hint="Max payout, % of OTC" />
      </div>
    </div>
  );
}

export default function CommissionDesigner() {
  const { s, set, patch, reset } = useToolState(DEFAULTS);
  const plan = (p: NPlan): PlanDesign => ({ ...p, gpWeight: z(p.gpWeight), otc: z(p.otc), threshold: z(p.threshold), accelerator: z(p.accelerator), cap: z(p.cap) || Infinity });
  const input = {
    reps: s.reps.map((r) => ({ ...r, revenueTarget: z(r.revenueTarget), revenue: z(r.revenue), gpMargin: z(r.gpMargin) })),
    targetMargin: z(s.targetMargin), planA: plan(s.planA), planB: plan(s.planB),
  };
  const r = designCalc(input);
  const curve = costCurve(input);
  const A = s.planA.name || 'Plan A';
  const B = s.planB.name || 'Plan B';
  const setRep = (id: string, p: Partial<NRep>) => patch({ reps: s.reps.map((x) => (x.id === id ? { ...x, ...p } : x)) });

  const report = (): ReportRow[] => [
    ...(['planA', 'planB'] as const).map((k) => {
      const p = s[k];
      return { section: 'Plans', label: p.name, value: `${BASIS_LABEL[p.basis]}${p.basis === 'blend' ? ` (${pct(p.gpWeight, 0)} GP)` : ''}; OTC ${gbp(p.otc)}; threshold ${pct(p.threshold, 0)}; ${p.accelerator}× above target; cap ${pct(p.cap, 0)}` };
    }),
    { section: 'Team results', label: 'Revenue / gross profit', value: `${gbp(r.revenue)} / ${gbp(r.gp)} (${pct(r.gpMargin)})` },
    { section: 'Comparison', label: `${A}: total cost`, value: `${gbp(r.planA.total)} (${pct(r.planA.pctGp)} of GP)` },
    { section: 'Comparison', label: `${B}: total cost`, value: `${gbp(r.planB.total)} (${pct(r.planB.pctGp)} of GP)` },
    { section: 'Comparison', label: 'Difference', value: gbp(r.difference) },
    ...r.rows.map((x) => ({ section: 'By person', label: x.name, value: `${gbp(x.a.pay)} → ${gbp(x.b.pay)} (${x.diff >= 0 ? '+' : ''}${gbp(x.diff)})` })),
  ];

  const flags = (risk: string[], name: string) =>
    risk.length ? (
      <div class="alert">
        <strong>{name}</strong> pays {risk.join(', ')} at or above target commission despite selling at least 3 points below the {pct(s.targetMargin, 0)} target margin. It rewards discounting.
      </div>
    ) : null;

  return (
    <div class="tool--wide">
      <ToolLayout
        toolbar={<Toolbar onReset={reset} report={report} filename="commission-plan-comparison" />}
        inputs={
          <>
            <div class="plan-grid">
              <PlanEditor plan={s.planA} onChange={set('planA')} tone="a" />
              <PlanEditor plan={s.planB} onChange={set('planB')} tone="b" />
            </div>
            <FieldGroup title="Team results (fictional)">
              <div class="team-head">
                <NumberField label="Company target gross margin" kind="pct" value={s.targetMargin} onChange={set('targetMargin')} min={1} max={95} hint="Sets each person's gross profit target" />
              </div>
              <div class="scroll-x">
                <table class="edit-table">
                  <thead><tr><th>Name</th><th class="r">Revenue target</th><th class="r">Revenue achieved</th><th class="r">Gross margin</th><th><span class="sr-only">Remove</span></th></tr></thead>
                  <tbody>
                    {s.reps.map((x) => (
                      <tr>
                        <td><input class="tbl-input" value={x.name} aria-label="Name" onInput={(e) => setRep(x.id, { name: (e.target as HTMLInputElement).value })} /></td>
                        <td class="w-md"><NumberField compact label="Target" ariaLabel={`${x.name} revenue target`} kind="gbp" value={x.revenueTarget} onChange={(v) => setRep(x.id, { revenueTarget: v })} min={0} /></td>
                        <td class="w-md"><NumberField compact label="Revenue" ariaLabel={`${x.name} revenue achieved`} kind="gbp" value={x.revenue} onChange={(v) => setRep(x.id, { revenue: v })} min={0} /></td>
                        <td class="w-sm"><NumberField compact label="Margin" ariaLabel={`${x.name} gross margin`} kind="pct" value={x.gpMargin} onChange={(v) => setRep(x.id, { gpMargin: v })} min={-100} max={100} /></td>
                        <td><button type="button" class="icon-btn" aria-label={`Remove ${x.name}`} onClick={() => patch({ reps: s.reps.filter((y) => y.id !== x.id) })}>×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button type="button" class="btn btn--ghost btn--small add-row" onClick={() => patch({ reps: [...s.reps, { id: uid('rep'), name: 'New person', revenueTarget: 600000, revenue: null, gpMargin: z(s.targetMargin) }] })}>+ Add person</button>
            </FieldGroup>
          </>
        }
        results={
          <>
            <PrintSummary rows={report()} />
            <StatRow>
              <Stat big label={`${B}: total cost`} value={gbp(r.planB.total)} sub={`${r.difference >= 0 ? '+' : '−'}${gbp(Math.abs(r.difference))} vs ${A}`} />
              <Stat label={`${A}: total cost`} value={gbp(r.planA.total)} sub={`${pct(r.planA.pctGp)} of gross profit`} />
              <Stat label={`${B}: cost of GP`} value={pct(r.planB.pctGp)} sub={`${pct(r.planB.pctRevenue)} of revenue`} />
              <Stat label="Who gains / loses" value={`${r.winners} / ${r.losers}`} sub={`moving to ${B}`} />
            </StatRow>
            {flags(r.planA.discountRisk, A)}
            {flags(r.planB.discountRisk, B)}
            <Explain>
              <p>
                Both plans are tested on the same results: {gbp(r.revenue)} of revenue at a {pct(r.gpMargin)} gross margin.
                Under {A} the top {r.planA.topN} earner{r.planA.topN > 1 ? 's take' : ' takes'} {pct(r.planA.topShare, 0)} of all commission; under {B}, {pct(r.planB.topShare, 0)}.
                A good plan pays most to the people creating the most gross profit, not just the most revenue.
              </p>
            </Explain>
            <BarChart
              title="Commission by person under each plan"
              categories={r.rows.map((x) => x.name)}
              series={[
                { label: A, values: r.rows.map((x) => x.a.pay), color: SERIES.slate },
                { label: B, values: r.rows.map((x) => x.b.pay), color: SERIES.teal },
              ]}
            />
            <section class="panel">
              <header class="panel-head"><h3>Winners and losers</h3><span class="nf-hint">Gross margin shown against the {pct(s.targetMargin, 0)} target</span></header>
              <div class="panel-body">
                <table class="data-table">
                  <thead><tr><th>Person</th><th class="r">Revenue vs target</th><th class="r">Gross margin</th><th class="r">GP vs target</th><th class="r">{A}</th><th class="r">{B}</th><th class="r">Change</th></tr></thead>
                  <tbody>
                    {r.rows.map((x) => (
                      <tr>
                        <th scope="row">{x.name}</th>
                        <td class="r">{pct(x.revAtt, 0)}</td>
                        <td class={`r ${x.marginGap <= -0.03 ? 'neg' : ''}`}>{pct(x.gpMargin)}</td>
                        <td class="r">{pct(x.gpAtt, 0)}</td>
                        <td class="r">{gbp(x.a.pay)}</td>
                        <td class="r">{gbp(x.b.pay)}</td>
                        <td class={`r ${x.diff > 0.5 ? 'pos' : x.diff < -0.5 ? 'neg' : ''}`}>{x.diff >= 0 ? '+' : '−'}{gbp(Math.abs(x.diff))}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot><tr><td>Team</td><td class="r" /><td class="r">{pct(r.gpMargin)}</td><td class="r" /><td class="r">{gbp(r.planA.total)}</td><td class="r">{gbp(r.planB.total)}</td><td class="r">{r.difference >= 0 ? '+' : '−'}{gbp(Math.abs(r.difference))}</td></tr></tfoot>
                </table>
              </div>
            </section>
            <LineChart
              title="Total commission cost if the whole team lands at the same level (at target margin)"
              categories={curve.map((c) => pct(c.attainment, 0))}
              xLabel="Team attainment against target"
              series={[
                { label: A, values: curve.map((c) => c.a), color: SERIES.slate },
                { label: B, values: curve.map((c) => c.b), color: SERIES.teal },
              ]}
              fmt={gbpShort}
            />
            <Explain>
              <p>The curve shows exposure. A plan that is cheaper at target can cost much more in a strong year if its accelerator is steep and its cap is high. Agree the worst case you can afford before you agree the plan.</p>
            </Explain>
          </>
        }
      />
    </div>
  );
}
