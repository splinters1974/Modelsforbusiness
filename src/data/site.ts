/**
 * Site-wide settings. Change contact details, navigation and prices here,
 * not in page templates.
 */

export const site = {
  name: 'Models for Business',
  url: 'https://modelsforbusiness.co.uk',
  strapline: 'Practical tools. Better business decisions.',
  description:
    'We design and build practical business calculators, financial models, dashboards and digital applications that help UK organisations save time, improve performance and make better decisions.',
  email: 'enquiries@modelsforbusiness.co.uk',
  // Not published until the business owner confirms these details.
  companyNumber: null as string | null,
  vatRegistered: false,
};

export const primaryNav = [
  { label: 'Business Tools', href: '/business-tools/' },
  { label: 'Bespoke Solutions', href: '/bespoke-solutions/' },
  { label: 'Spreadsheet Transformation', href: '/spreadsheet-transformation/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

export const footerNav = {
  Services: [
    { label: 'Bespoke Solutions', href: '/bespoke-solutions/' },
    { label: 'Spreadsheet Transformation', href: '/spreadsheet-transformation/' },
    { label: 'How It Works', href: '/how-it-works/' },
    { label: 'Pricing', href: '/pricing/' },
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

/** Indicative starting prices. All exclude VAT (business not yet VAT registered). */
export const developmentPrices = [
  { service: 'Simple business calculator', from: 295, detail: 'One clear calculation, up to around ten inputs, results and a simple chart.' },
  { service: 'Advanced interactive calculator', from: 595, detail: 'Several linked calculations, scenarios, charts and CSV export.' },
  { service: 'Financial or commercial model', from: 995, detail: 'Multi-year modelling, sensitivity analysis and a printable report.' },
  { service: 'Business performance dashboard', from: 1495, detail: 'Targets, actuals and forecasts across several measures, with RAG reporting.' },
  { service: 'Bespoke business application', from: 2500, detail: 'Multi-section tool built around a specific process. Scoped individually.' },
  { service: 'Branding and white labelling', from: 250, detail: 'Your logo, colours and report branding applied to any of the above.' },
];

/**
 * Support plans. Inclusions are a proposal and must be confirmed by the
 * business owner before these are sold (see docs/DECISIONS.md).
 */
export const supportPlans = [
  {
    name: 'Basic hosting and maintenance',
    from: 19,
    includes: ['Hosting on our managed platform', 'Security and dependency updates', 'Uptime monitoring', 'Email support'],
  },
  {
    name: 'Enhanced business support',
    from: 49,
    includes: ['Everything in Basic', 'Small content and assumption changes each month', 'Priority email support'],
  },
  {
    name: 'Advanced application support',
    from: 99,
    includes: ['Everything in Enhanced', 'A monthly allowance of development time', 'Quarterly review call'],
  },
];

export const formatGBP0 = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n);
