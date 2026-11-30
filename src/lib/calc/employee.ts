import type { UkRates } from '../rates/uk';

/**
 * Total employer cost of an employee.
 * - Employer NI (Class 1 secondary) on salary + bonus above the secondary threshold.
 * - Employer Class 1A NI on taxable benefits in kind.
 * - Employer pension on qualifying earnings (band) or on full pay, as chosen.
 * - One-off recruitment and equipment costs spread over the expected tenure.
 * Simplifications: standard category A employee; no salary sacrifice; no
 * under-21/apprentice/veteran reliefs; Employment Allowance is ignored
 * because it applies per employer, not per employee.
 */

export interface EmployeeInput {
  salary: number;
  bonus: number;
  benefits: number; // taxable benefits in kind (annual)
  pensionRate: number;
  pensionBasis: 'qualifying' | 'full';
  recruitment: number; // one-off
  equipment: number; // one-off
  annualOther: number; // training, software, etc.
  tenureYears: number;
  holidayDays: number; // including bank holidays
  otherAbsenceDays: number; // sickness, training etc.
  workingDaysPerWeek: number;
}

export function employerNi(earnings: number, r: UkRates) {
  return Math.max(0, earnings - r.secondaryThresholdAnnual) * r.employerNiRate;
}

export function employerPension(earnings: number, rate: number, basis: 'qualifying' | 'full', r: UkRates) {
  if (basis === 'full') return earnings * rate;
  if (earnings < r.pensionQeLower) return 0;
  return (Math.min(earnings, r.pensionQeUpper) - r.pensionQeLower) * rate;
}

export function employeeCalc(i: EmployeeInput, r: UkRates) {
  const earnings = i.salary + i.bonus;
  const ni = employerNi(earnings, r);
  const class1a = i.benefits * r.class1aRate;
  const pension = employerPension(earnings, i.pensionRate, i.pensionBasis, r);
  const tenure = Math.max(1, i.tenureYears);
  const oneOffAnnualised = (i.recruitment + i.equipment) / tenure;
  const total = i.salary + i.bonus + i.benefits + ni + class1a + pension + i.annualOther + oneOffAnnualised;
  const workingDays = i.workingDaysPerWeek * 52;
  const productiveDays = Math.max(0, workingDays - i.holidayDays - i.otherAbsenceDays);

  const breakdown = [
    { label: 'Salary', value: i.salary },
    { label: 'Bonus', value: i.bonus },
    { label: 'Benefits', value: i.benefits },
    { label: 'Employer NI', value: ni + class1a },
    { label: 'Pension', value: pension },
    { label: 'Other costs', value: i.annualOther },
    { label: 'Recruitment and equipment', value: oneOffAnnualised },
  ];
  return {
    ni,
    class1a,
    pension,
    oneOffAnnualised,
    total,
    monthly: total / 12,
    productiveDays,
    perProductiveDay: productiveDays > 0 ? total / productiveDays : null,
    uplift: i.salary > 0 ? total / i.salary - 1 : null,
    belowAutoEnrolment: earnings < r.autoEnrolmentTrigger,
    belowMinimumPension: i.pensionBasis === 'qualifying' && i.pensionRate < r.pensionMinEmployer,
    breakdown,
  };
}
