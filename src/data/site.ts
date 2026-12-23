/**
 * Site-wide settings. Change contact details, navigation and prices here,
 * not in page templates.
 */

export const site = {
  name: 'Models for Business',
  url: 'https://modelsforbusiness.co.uk',
  strapline: 'Practical tools. Better business decisions.',
  description:
    'Free business calculators, plus custom commission, pricing, forecasting and investment tools built around your rules by people who have run commercial teams.',
  email: 'enquiries@modelsforbusiness.co.uk',
  // Not published until the business owner confirms these details.
  companyNumber: null as string | null,
  vatRegistered: false,
};

export const primaryNav = [
  { label: 'Free Tools', href: '/business-tools/' },
  { label: 'Solutions', href: '/solutions/' },
  { label: 'Bespoke', href: '/bespoke-solutions/' },
  { label: 'Spreadsheets', href: '/spreadsheet-transformation/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Guides', href: '/guides/' },
  { label: 'About', href: '/about/' },
];

export const footerNav = {
  Services: [
    { label: 'Solutions', href: '/solutions/' },
    { label: 'Commercial Model Review', href: '/commercial-model-review/' },
    { label: 'Bespoke Solutions', href: '/bespoke-solutions/' },
    { label: 'Spreadsheet Transformation', href: '/spreadsheet-transformation/' },
    { label: 'How It Works', href: '/how-it-works/' },
    { label: 'Pricing', href: '/pricing/' },
    { label: 'Free Tools', href: '/business-tools/' },
  ],
  Company: [
    { label: 'About', href: '/about/' },
    { label: 'Guides', href: '/guides/' },
    { label: 'FAQs', href: '/frequently-asked-questions/' },
    { label: 'Contact', href: '/contact/' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '/privacy-policy/' },
    { label: 'Terms of Use', href: '/terms-of-use/' },
    { label: 'Cookie Policy', href: '/cookie-policy/' },
    { label: 'Analytics settings', href: '/cookie-policy/#analytics' },
    { label: 'Accessibility', href: '/accessibility/' },
    { label: 'Calculator Disclaimer', href: '/calculator-disclaimer/' },
  ],
};

/**
 * Indicative starting prices (decision of 1 December 2026, see docs/DECISIONS.md).
 * All exclude VAT. `from: null` means quoted individually after a review.
 * `kind` separates browser-based tools from configured applications and
 * multi-user software; `includes` and `limits` stop a starting price being read
 * as unlimited development (brief of 16 December 2026).
 */
export interface PricePoint {
  service: string;
  from: number | null;
  kind: string;
  detail: string;
  includes: string[];
  limits: string;
  href?: string;
}

export const changeRounds = 'Two rounds of changes within the agreed scope';

export const discoveryCall = {
  service: 'Discovery call',
  minutes: 20,
  detail: 'A free, no-obligation 20-minute call by phone or video. We talk through the decision, how you handle it today and whether a tool would help. No preparation needed.',
};

export const developmentPrices: PricePoint[] = [
  {
    service: 'Commercial Model Review', from: 495, kind: 'Written review', href: '/commercial-model-review/',
    detail: 'A written review of the spreadsheet or process you use today: what it gets wrong, the risks, and what a better tool would look like. Credited in full against a build started within 60 days.',
    includes: ['Review of one spreadsheet or process', 'A short written report with the risks we found', 'A 30-minute call to go through it'],
    limits: 'We review it; fixing or rebuilding it is a separate piece of work.',
  },
  {
    service: 'Focused decision tool', from: 1250, kind: 'Browser-based calculator', href: '/bespoke-solutions/',
    detail: 'One commercial model built around your rules, such as a pricing, commission or investment calculator, with a printable report.',
    includes: ['One calculator built around your rules', 'Your branding and a printable report', 'Tested against your own worked examples', changeRounds],
    limits: 'Runs in the browser for one user at a time. No sign-in or saved data.',
  },
  {
    service: 'Spreadsheet transformation', from: 1950, kind: 'Browser-based tool', href: '/spreadsheet-transformation/',
    detail: 'A critical commercial spreadsheet rebuilt as a protected, tested browser application.',
    includes: ['One existing spreadsheet rebuilt', 'Its logic written down and checked', 'Results tested against the original', changeRounds],
    limits: 'Runs in the browser. Sign-in, shared data or connections to other systems are quoted separately.',
  },
  {
    service: 'Flagship application, configured', from: 3500, kind: 'Configured application', href: '/solutions/',
    detail: 'Commission and Incentive Designer, Quote Margin Guard or Investment Case Builder, shaped around your plans, thresholds and reporting.',
    includes: ['One of our tested applications set up with your rules', 'Your branding, reports and approval levels', 'Tested against your past quotes, plans or cases', changeRounds, 'A handover session for your team'],
    limits: 'Imports data from files. Named users, stored records and live connections to your systems are quoted separately.',
  },
  {
    service: 'Commercial Performance Hub', from: 4500, kind: 'Configured dashboard', href: '/solutions/commercial-performance-hub/',
    detail: 'Targets, contracted revenue, pipeline and forecast in one dashboard, with a board one-pager.',
    includes: ['Target, contracted revenue, weighted pipeline and forecast on one page', 'Set up from your CRM and finance exports', 'A board-ready one-page summary', changeRounds],
    limits: 'Updated by importing exports. Automatic feeds from your systems are quoted separately.',
  },
  {
    service: 'Bespoke business application', from: null, kind: 'Multi-user software', href: '/bespoke-solutions/',
    detail: 'Multi-user tools with data storage, sign-in or integrations. Quoted after a review.',
    includes: ['Named users and sign-in', 'Stored records, approvals and audit trail', 'Connections to your CRM or accounts'],
    limits: 'Scoped and priced after a Commercial Model Review.',
  },
];

/**
 * Hosting and support (decision of 16 December 2026, see docs/DECISIONS.md).
 * Hours are a monthly allowance for changes; unused hours do not carry over.
 */
export const supportTerms = {
  hourlyRate: 85,
  billingBlock: '30-minute blocks',
  minimumMonths: 3,
  noticeMonths: 1,
  quoteSeparatelyOverHours: 4,
};

export const supportPlans = [
  {
    name: 'Hosted',
    from: 39,
    hours: 0,
    includes: ['Hosting on our managed platform', 'Security and dependency updates', 'Uptime monitoring', 'Email support, reply within 2 working days', 'Changes quoted at £85 an hour'],
  },
  {
    name: 'Supported',
    from: 95,
    hours: 1,
    includes: ['Everything in Hosted', '1 hour of changes a month', 'Yearly update of rates and assumptions (up to 2 hours)', 'Email support, reply within 1 working day'],
  },
  {
    name: 'Managed',
    from: 195,
    hours: 2,
    includes: ['Everything in Supported', '2 hours of changes a month', 'A 45-minute review call each quarter'],
  },
];

export const formatGBP0 = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n);
