/**
 * Site-wide settings. Change contact details, navigation and prices here,
 * not in page templates.
 */

export const site = {
  name: 'Models for Business',
  url: 'https://modelsforbusiness.co.uk',
  strapline: 'Practical tools. Better business decisions.',
  description:
    'Commercial decision applications for UK businesses: commission plan design, quote margin control, performance dashboards and investment cases, built around your rules by people who have run commercial teams.',
  email: 'enquiries@modelsforbusiness.co.uk',
  // Not published until the business owner confirms these details.
  companyNumber: null as string | null,
  vatRegistered: false,
};

export const primaryNav = [
  { label: 'Solutions', href: '/solutions/' },
  { label: 'Bespoke', href: '/bespoke-solutions/' },
  { label: 'Spreadsheet Transformation', href: '/spreadsheet-transformation/' },
  { label: 'Free Tools', href: '/business-tools/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Insights', href: '/insights/' },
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
    { label: 'Insights', href: '/insights/' },
    { label: 'FAQs', href: '/frequently-asked-questions/' },
    { label: 'Contact', href: '/contact/' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '/privacy-policy/' },
    { label: 'Terms of Use', href: '/terms-of-use/' },
    { label: 'Cookie Policy', href: '/cookie-policy/' },
    { label: 'Accessibility', href: '/accessibility/' },
    { label: 'Calculator Disclaimer', href: '/calculator-disclaimer/' },
  ],
};

/**
 * Indicative starting prices (decision of 1 December 2026, see docs/DECISIONS.md).
 * All exclude VAT. `from: null` means quoted individually after a review.
 */
export const developmentPrices: { service: string; from: number | null; detail: string }[] = [
  { service: 'Commercial Model Review', from: 495, detail: 'A written review of the spreadsheet or process you use today: what it gets wrong, the risks, and what a better tool would look like. Credited in full against a build started within 60 days.' },
  { service: 'Focused decision tool', from: 1250, detail: 'One commercial model built around your rules, such as a pricing, commission or investment calculator, with a printable report.' },
  { service: 'Spreadsheet transformation', from: 1950, detail: 'A critical commercial spreadsheet rebuilt as a protected, tested browser application.' },
  { service: 'Flagship application, configured', from: 3500, detail: 'Commission and Incentive Designer, Quote Margin Guard or Investment Case Builder, shaped around your plans, thresholds and reporting.' },
  { service: 'Commercial Performance Hub', from: 4500, detail: 'Targets, contracted revenue, pipeline and forecast in one dashboard, with a board one-pager.' },
  { service: 'Bespoke business application', from: null, detail: 'Multi-user tools with data storage, sign-in or integrations. Quoted after a review.' },
];

/**
 * Hosting and support. Inclusions are a proposal and must be written into a
 * service schedule before these are sold (see docs/DECISIONS.md).
 */
export const supportPlans = [
  {
    name: 'Hosted',
    from: 39,
    includes: ['Hosting on our managed platform', 'Security and dependency updates', 'Uptime monitoring', 'Email support'],
  },
  {
    name: 'Supported',
    from: 95,
    includes: ['Everything in Hosted', 'A small monthly allowance for changes', 'Annual update of rates and assumptions', 'Priority email support'],
  },
  {
    name: 'Managed',
    from: 195,
    includes: ['Everything in Supported', 'A larger monthly change allowance', 'Quarterly review of the tool with a commercial lens'],
  },
];

export const formatGBP0 = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n);
