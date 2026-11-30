/** @jsxImportSource preact */
import { employeeCalc } from '../../lib/calc/employee';
import { currentRates as R } from '../../lib/rates/uk';
import { gbp, num, pct } from '../../lib/format';
import { FieldGroup, NumberField, Segmented } from '../ui/fields';
import { Waterfall } from '../ui/charts';
import { Explain, PrintSummary, Stat, StatRow, ToolLayout, Toolbar, type ReportRow } from '../ui/shell';
import { useToolState, z } from '../ui/hooks';

const DEFAULTS = {
  salary: 38000 as number | null,
  bonus: 2500 as number | null,
  benefits: 1200 as number | null,
  pensionRate: 0.05 as number | null,
  pensionBasis: 'qualifying' as 'qualifying' | 'full',
  recruitment: 7500 as number | null,
  equipment: 1800 as number | null,
  annualOther: 900 as number | null,
  tenureYears: 3 as number | null,
  holidayDays: 33 as number | null,
  otherAbsenceDays: 7 as number | null,
  workingDaysPerWeek: 5 as number | null,
};

export default function EmployeeCost() {
  const { s, set, reset } = useToolState(DEFAULTS);
  const r = employeeCalc({
    salary: z(s.salary), bonus: z(s.bonus), benefits: z(s.benefits), pensionRate: z(s.pensionRate), pensionBasis: s.pensionBasis,
    recruitment: z(s.recruitment), equipment: z(s.equipment), annualOther: z(s.annualOther), tenureYears: z(s.tenureYears) || 1,
    holidayDays: z(s.holidayDays), otherAbsenceDays: z(s.otherAbsenceDays), workingDaysPerWeek: z(s.workingDaysPerWeek),
  }, R);

  const report = (): ReportRow[] => [
    { section: 'Inputs', label: 'Tax year', value: R.taxYear },
    { section: 'Inputs', label: 'Basic salary', value: gbp(s.salary) },
    { section: 'Inputs', label: 'Bonus or commission', value: gbp(s.bonus) },
    { section: 'Inputs', label: 'Taxable benefits', value: gbp(s.benefits) },
    { section: 'Inputs', label: 'Employer pension', value: `${pct(s.pensionRate)} of ${s.pensionBasis === 'qualifying' ? 'qualifying earnings' : 'full pay'}` },
    { section: 'Inputs', label: 'Recruitment + equipment (one-off)', value: `${gbp(z(s.recruitment) + z(s.equipment))} over ${z(s.tenureYears)} years` },
    { section: 'Results', label: 'Employer NI (Class 1)', value: gbp(r.ni) },
    { section: 'Results', label: 'Employer NI on benefits (Class 1A)', value: gbp(r.class1a) },
    { section: 'Results', label: 'Employer pension', value: gbp(r.pension) },
    { section: 'Results', label: 'Total annual cost', value: gbp(r.total) },
    { section: 'Results', label: 'Monthly cost', value: gbp(r.monthly) },
    { section: 'Results', label: 'Cost per productive day', value: gbp(r.perProductiveDay) },
  ];

  return (
    <ToolLayout
      toolbar={<Toolbar onReset={reset} report={report} filename="employee-cost" />}
      inputs={
        <>
          <p class="nf-hint mt-0">Using HMRC and Pensions Regulator rates for <strong>{R.taxYear}</strong> (from {R.effectiveFrom}).</p>
          <FieldGroup title="Pay">
            <NumberField label="Basic salary" kind="gbp" value={s.salary} onChange={set('salary')} min={0} hint="Annual, before tax." />
            <NumberField label="Expected bonus or commission" kind="gbp" value={s.bonus} onChange={set('bonus')} min={0} required={false} />
            <NumberField label="Taxable benefits" kind="gbp" value={s.benefits} onChange={set('benefits')} min={0} required={false} hint="Annual value of company car, health cover, etc." />
          </FieldGroup>
          <FieldGroup title="Pension">
            <NumberField label="Employer contribution" kind="pct" value={s.pensionRate} onChange={set('pensionRate')} min={0} max={30} />
            <Segmented label="Calculated on" value={s.pensionBasis} onChange={set('pensionBasis')} options={[{ value: 'qualifying', label: 'Qualifying earnings' }, { value: 'full', label: 'Full pay' }]} />
          </FieldGroup>
          <FieldGroup title="Other costs">
            <NumberField label="Recruitment cost" kind="gbp" value={s.recruitment} onChange={set('recruitment')} min={0} required={false} hint="Agency fees, advertising, interview time." />
            <NumberField label="Equipment and setup" kind="gbp" value={s.equipment} onChange={set('equipment')} min={0} required={false} />
            <NumberField label="Expected time in role (years)" kind="number" value={s.tenureYears} onChange={set('tenureYears')} min={0.5} max={20} hint="One-off costs are spread over this period." />
            <NumberField label="Other annual costs" kind="gbp" value={s.annualOther} onChange={set('annualOther')} min={0} required={false} hint="Training, software licences, insurance." />
          </FieldGroup>
          <FieldGroup title="Working time">
            <div class="fg-body fg-body--2">
              <NumberField label="Holiday incl. bank holidays" kind="number" value={s.holidayDays} onChange={set('holidayDays')} min={0} max={60} />
              <NumberField label="Sickness and training days" kind="number" value={s.otherAbsenceDays} onChange={set('otherAbsenceDays')} min={0} max={100} />
            </div>
            <NumberField label="Working days per week" kind="number" value={s.workingDaysPerWeek} onChange={set('workingDaysPerWeek')} min={1} max={7} />
          </FieldGroup>
        </>
      }
      results={
        <>
          <PrintSummary rows={report()} />
          <StatRow>
            <Stat big label="Total annual cost" value={gbp(r.total)} sub={r.uplift !== null ? `${pct(r.uplift, 0)} more than basic salary` : undefined} />
            <Stat label="Monthly" value={gbp(r.monthly)} />
            <Stat label="Per productive day" value={gbp(r.perProductiveDay)} sub={`${num(r.productiveDays)} productive days a year`} />
          </StatRow>
          <Waterfall
            title="What makes up the annual cost"
            steps={r.breakdown.filter((b) => b.value > 0)}
            totalLabel="Total"
          />
          <table class="data-table">
            <tbody>
              <tr><th scope="row">Employer NI: {pct(R.employerNiRate, 0)} on pay above {gbp(R.secondaryThresholdAnnual)}</th><td class="r">{gbp(r.ni)}</td></tr>
              <tr><th scope="row">Class 1A NI: {pct(R.class1aRate, 0)} on taxable benefits</th><td class="r">{gbp(r.class1a)}</td></tr>
              <tr><th scope="row">Pension: {pct(s.pensionRate)} of {s.pensionBasis === 'qualifying' ? `pay between ${gbp(R.pensionQeLower)} and ${gbp(R.pensionQeUpper)}` : 'full pay'}</th><td class="r">{gbp(r.pension)}</td></tr>
              <tr><th scope="row">One-off costs spread over {z(s.tenureYears)} years</th><td class="r">{gbp(r.oneOffAnnualised)}</td></tr>
            </tbody>
          </table>
          {r.belowMinimumPension && !r.belowAutoEnrolment && <div class="alert">Below the {pct(R.pensionMinEmployer, 0)} legal minimum employer contribution on qualifying earnings for an auto-enrolled worker.</div>}
          {r.belowAutoEnrolment && <div class="alert">Pay is below the {gbp(R.autoEnrolmentTrigger)} auto-enrolment trigger, so this person would not be automatically enrolled (they may still opt in).</div>}
          <Explain>
            <p>Employment Allowance (up to {gbp(R.employmentAllowance)} a year off your total employer NI bill) applies to the business, not to each employee, so it is not deducted here. Reliefs for under-21s, apprentices and veterans, and salary sacrifice, are also not modelled.</p>
          </Explain>
        </>
      }
    />
  );
}
