/**
 * UK statutory rates used by the Employee Cost Calculator, versioned by tax year.
 * Update each April (and after any Budget). Every figure carries its source.
 * Last checked: 30 November 2026.
 */
export interface UkRates {
  taxYear: string;
  effectiveFrom: string;
  employerNiRate: number;
  secondaryThresholdAnnual: number;
  class1aRate: number;
  employmentAllowance: number;
  pensionQeLower: number;
  pensionQeUpper: number;
  pensionMinEmployer: number;
  autoEnrolmentTrigger: number;
  sources: { label: string; url: string }[];
}

export const rates2026: UkRates = {
  taxYear: '2026/27',
  effectiveFrom: '6 April 2026',
  employerNiRate: 0.15,
  secondaryThresholdAnnual: 5000,
  class1aRate: 0.15,
  employmentAllowance: 10500,
  pensionQeLower: 6240,
  pensionQeUpper: 50270,
  pensionMinEmployer: 0.03,
  autoEnrolmentTrigger: 10000,
  sources: [
    { label: 'HMRC: Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027' },
    { label: 'The Pensions Regulator: Automatic enrolment earnings thresholds', url: 'https://www.thepensionsregulator.gov.uk/employers/new-employers/im-an-employer-who-has-to-provide-a-pension/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds' },
  ],
};

/** Index of supported tax years, newest first. */
export const ukRates: UkRates[] = [rates2026];
export const currentRates = ukRates[0];
