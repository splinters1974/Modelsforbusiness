/**
 * The commercial next step shown under each free calculator.
 * Each one picks up where the calculator stops, so the call to action
 * follows on from what the visitor has just done rather than being a generic
 * sales message. Every live tool must have an entry (checked at build time).
 */

export interface NextStep {
  kicker: string; // what the visitor has just done
  heading: string;
  text: string;
  label: string; // button text
  href: string; // product or service page
  from: number; // starting price, ex VAT
}

export const nextSteps: Record<string, NextStep> = {
  'gross-profit-margin-calculator': {
    kicker: 'Checked one price?',
    heading: 'Check every quote before it goes out',
    text: 'Quote Margin Guard checks each quote against your margin floor, value limits and risks, shows who has to approve a discount, and keeps a record of why it went out.',
    label: 'See Quote Margin Guard',
    href: '/solutions/quote-margin-guard/',
    from: 3500,
  },
  'project-pricing-calculator': {
    kicker: 'Priced one project?',
    heading: 'Price every project the same way',
    text: 'Quote Margin Guard applies your cost build-up to every quote, flags anything below your margin floor and records who approved it, so a discount agreed on the phone cannot slip through.',
    label: 'See Quote Margin Guard',
    href: '/solutions/quote-margin-guard/',
    from: 3500,
  },
  'break-even-calculator': {
    kicker: 'Know your break-even?',
    heading: 'Make sure every quote covers its share',
    text: 'Quote Margin Guard builds your overheads into every quote and stops prices going out below the margin you need, with an approval trail when someone wants to go lower.',
    label: 'See Quote Margin Guard',
    href: '/solutions/quote-margin-guard/',
    from: 3500,
  },
  'sales-commission-calculator': {
    kicker: "Worked out one person's commission?",
    heading: 'Test the whole plan before you launch it',
    text: 'The Commission and Incentive Designer runs two plans across your whole team: total cost, cost as a share of gross profit, who gains and who loses, and what you pay out in a strong year.',
    label: 'See the Commission and Incentive Designer',
    href: '/solutions/commission-incentive-designer/',
    from: 3500,
  },
  'sales-pipeline-forecast': {
    kicker: 'Forecast one pipeline?',
    heading: 'See target, pipeline and forecast every month',
    text: 'The Commercial Performance Hub keeps contracted revenue apart from weighted pipeline, shows the gap to target, and gives you a one-page board summary.',
    label: 'See the Commercial Performance Hub',
    href: '/solutions/commercial-performance-hub/',
    from: 4500,
  },
  'revenue-performance-dashboard': {
    kicker: 'Checked one period?',
    heading: 'Get the same view every month, without the copying',
    text: 'The Commercial Performance Hub pulls revenue, gross profit, pipeline and forecast into one dashboard, with red, amber and green status that says what it means.',
    label: 'See the Commercial Performance Hub',
    href: '/solutions/commercial-performance-hub/',
    from: 4500,
  },
  'business-budget-planner': {
    kicker: 'Set a budget?',
    heading: 'Track it against what really happens',
    text: 'The Commercial Performance Hub tracks revenue and gross profit against plan each month and shows the shortfall early, while there is still time to act.',
    label: 'See the Commercial Performance Hub',
    href: '/solutions/commercial-performance-hub/',
    from: 4500,
  },
  'business-investment-calculator': {
    kicker: 'Tested one investment?',
    heading: 'Give the board the same case every time',
    text: 'The Investment Case Builder compares options side by side, shows which assumption matters most and produces a consistent board paper for every investment.',
    label: 'See the Investment Case Builder',
    href: '/solutions/investment-case-builder/',
    from: 3500,
  },
  'cash-flow-forecast': {
    kicker: 'Forecast your cash?',
    heading: 'Is the real forecast a spreadsheet only one person understands?',
    text: 'We rebuild critical forecasting spreadsheets as protected, tested tools the whole finance team can use, keeping the logic that works and fixing what does not.',
    label: 'See spreadsheet transformation',
    href: '/spreadsheet-transformation/',
    from: 1950,
  },
  'employee-cost-calculator': {
    kicker: 'Costed one role?',
    heading: 'Cost the whole hiring plan',
    text: 'We build focused people-cost and headcount models around your own pay, pension and on-cost rules, so a hiring plan can be tested before it goes to the board.',
    label: 'See focused decision tools',
    href: '/bespoke-solutions/',
    from: 1250,
  },
};
