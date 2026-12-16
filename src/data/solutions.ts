/**
 * Flagship solutions: the commercial decision applications that lead the
 * proposition. Each has a page at /solutions/{slug}/. Where `demo` is set, a
 * working demo is mounted from src/components/tools/ToolMount.astro.
 */

export interface Solution {
  slug: string;
  name: string;
  short: string;
  title: string;
  description: string;
  problem: string;
  forWho: string;
  demo?: string; // ToolMount slug
  coreTools?: { label: string; href: string }[]; // working models to try where there is no full demo
  shows: string[];
  bespoke: string[];
  priceFrom: number;
  /** A worked example with fictional figures, showing what the problem costs. */
  example?: { heading: string; rows: [string, string][]; result: string };
  /** What we set up when we configure it for a customer, in order. */
  configure?: string[];
  faqs: { q: string; a: string }[];
}

export const solutions: Solution[] = [
  {
    slug: 'commission-incentive-designer',
    name: 'Commission and Incentive Designer',
    short: 'Design, compare and cost commission plans before you launch them.',
    title: 'Commission Plan Design Tool: Compare and Cost Commission Plans',
    description: 'Compare commission plans side by side across your whole sales team: total cost, cost as a share of gross profit, winners and losers, and exposure in a strong year.',
    problem: "A lot of commission plans get changed in a spreadsheet the night before they're announced. Nobody checks what the new plan would have paid last year, who comes out better or worse, or what it would cost if the team had a great year. And plans that pay on revenue alone quietly reward discounting.",
    forWho: 'Sales directors, finance directors and HR teams changing or launching a commission or incentive scheme.',
    demo: 'commission-incentive-designer',
    shows: [
      'Two plans tested on the same team results',
      'Total cost, and cost as a share of revenue and gross profit',
      'Who gains and who loses, person by person',
      'People paid in full while selling below target margin',
      'Cost exposure if the whole team over- or under-performs',
    ],
    bespoke: [
      'Your actual plan rules: multiple roles, quarterly true-ups, clawbacks, splits and SPIFs',
      'Last year\'s real results imported to test a new plan before launch',
      'Individual statements each salesperson can check',
      'Approval workflow and an audit trail for HR and finance',
    ],
    priceFrom: 3500,
    example: {
      heading: 'Two salespeople, the same pay, very different profit',
      rows: [
        ['Salesperson A: sales at 35% gross margin', '£500,000 sales, £175,000 gross profit'],
        ['Salesperson B: discounts to win, 20% gross margin', '£500,000 sales, £100,000 gross profit'],
        ['Plan 1: 5% of revenue', 'A earns £25,000, B earns £25,000'],
        ['Plan 2: 14% of gross profit', 'A earns £24,500, B earns £14,000'],
      ],
      result: 'Plan 1 pays B the same as A for £75,000 less gross profit, which rewards discounting. Plan 2 pays A almost the same and pays B £11,000 less, so pay follows the profit the business keeps. The designer shows this across your whole team before you announce anything.',
    },
    configure: [
      'Your current plan and the proposed one written up as rules: roles, rates, tiers, caps, accelerators and clawbacks',
      'Last year\'s results loaded from a CRM or finance export, so both plans are tested on what really happened',
      'Reports set up for finance, HR and each salesperson',
      'Every payout checked against your own worked examples before handover',
    ],
    faqs: [
      { q: 'Can it use our real sales data?', a: "Yes. The version we build for you imports your CRM or finance export, so you can test a new plan against what really happened last year. The demo here uses made-up data, and nothing you enter leaves your browser." },
      { q: 'Does it work out tax and National Insurance?', a: "Not in the demo. It shows the cost of commission to the business before employer on-costs. The version we build for you can add employer National Insurance and pension." },
      { q: 'How much does a custom commission calculator cost?', a: 'A commission tool configured around your own plan rules starts from £3,500 plus VAT. A simpler single-plan calculator can start from £1,250. You get a fixed price in writing before we start.' },
    ],
  },
  {
    slug: 'quote-margin-guard',
    name: 'Quote Margin Guard',
    short: 'Every quote checked against your margin, value and risk rules before it goes out.',
    title: 'Quote Approval Software for Construction and Project Businesses',
    description: 'Check every quote against your margin floor, value limits and risks, see who must approve it, and keep an approval record. Built for project businesses.',
    problem: "Margin is usually lost before the work even starts. A quote gets priced by adding a margin percentage to cost, a discount is agreed on the phone, or a risky fixed price goes out without anyone senior seeing it. The approval rules exist in a policy document somewhere, but nothing checks them at the moment the quote is built.",
    forWho: 'Commercial directors, managing directors and estimating teams in construction, engineering, installation and other project businesses.',
    demo: 'quote-margin-guard',
    shows: [
      'Cost build-up with overheads and contingency',
      'Margin against your target and minimum floor',
      'Approval level triggered by margin, value or risk',
      'A discount ladder showing who must approve each step',
      'A printable approval record with the reasons',
    ],
    bespoke: [
      'Your cost rates, supplier prices and product lists',
      'Named approvers with approvals recorded in the application',
      'Quotes below the floor blocked from being issued',
      'Branded customer quotation documents',
      'Reporting on approvals, discounts and margin by person',
    ],
    priceFrom: 3500,
    example: {
      heading: 'What a 5% discount does to a 20% margin',
      rows: [
        ['Cost of the job', '£200,000'],
        ['Price at a 20% margin', '£250,000, profit £50,000'],
        ['5% discount agreed on the phone', '£237,500, profit £37,500'],
        ['Margin after the discount', '15.8%, below an 18% floor'],
      ],
      result: 'A 5% discount took a quarter of the profit. Quote Margin Guard would have flagged the quote as below the floor and sent it to the person allowed to approve it, with the reason recorded.',
    },
    configure: [
      'Your cost rates, overheads, contingency rules and margin floor',
      'Approval levels by margin, value and risk, with named approvers',
      'Your risk questions, discount ladder and quotation layout',
      'Tested against a set of your past quotes before handover',
    ],
    faqs: [
      { q: 'We already have a CRM. Why not use that?', a: "Most small-business CRMs record a price but don't check it. Quote Margin Guard sits alongside your CRM and can pass the approved quote into it." },
      { q: 'Can we change the approval rules later?', a: "Yes. Limits, roles and risk questions are settings you can change yourself, so you can tighten or relax them as the business changes." },
    ],
  },
  {
    slug: 'commercial-performance-hub',
    name: 'Commercial Performance Hub',
    short: 'Targets, contracted revenue, weighted pipeline and forecast on one page.',
    title: 'Commercial Performance Dashboard for SMEs',
    description: 'One view of revenue and gross profit against target, contracted work, weighted pipeline and forecast, with honest red, amber and green status and a board one-pager.',
    problem: "Too often, directors find out they've missed a quarter after it's already over. The numbers exist, but they're spread across a CRM export, a finance report and somebody's forecast spreadsheet, and they rarely agree with each other.",
    forWho: 'Managing directors, commercial and sales directors, and finance teams preparing monthly management or board reporting.',
    coreTools: [
      { label: 'Revenue Performance Dashboard', href: '/business-tools/business-performance/revenue-performance-dashboard/' },
      { label: 'Sales Pipeline Forecasting Tool', href: '/business-tools/sales-commercial/sales-pipeline-forecast/' },
    ],
    shows: [
      'Revenue against plan, year to date and full year',
      'Contracted revenue kept separate from weighted pipeline',
      'Pipeline coverage and shortfall',
      'Red, amber and green status that always says what it means',
    ],
    bespoke: [
      'Revenue and gross profit by team, region or product',
      'Imports from your CRM and accounts',
      'Individual and team performance views',
      'A board-ready one-page PDF each month',
    ],
    priceFrom: 4500,
    faqs: [
      { q: 'Is this a replacement for a BI tool like Power BI?', a: "For many businesses of 10 to 250 people, yes. It answers the commercial questions directly, without needing a data team to build and maintain reports." },
    ],
  },
  {
    slug: 'investment-case-builder',
    name: 'Investment Case Builder',
    short: 'Investment cases that stand up to a board or a bank.',
    title: 'Business Investment Case Builder',
    description: 'Build investment cases with NPV, IRR, payback, sensitivity and a risk view, and produce a professional board paper.',
    problem: "Investment cases tend to be built differently every time, with the assumptions buried in formulas. Boards and lenders pick them apart, and decisions get delayed or end up being made on gut feel.",
    forWho: 'Finance directors, managing directors and project sponsors preparing capital investment decisions.',
    coreTools: [
      { label: 'Business Investment Calculator', href: '/business-tools/finance-investment/business-investment-calculator/' },
      { label: 'Break-Even Calculator', href: '/business-tools/finance-investment/break-even-calculator/' },
    ],
    shows: [
      'Payback, ROI, net present value and IRR (where valid)',
      'Inflation on savings and costs',
      'Sensitivity: which assumption matters most',
      'A printable summary',
    ],
    bespoke: [
      'Several options compared side by side',
      'Financing, tax and capital allowances',
      'A risk register linked to the assumptions',
      'A consistent board paper format across every investment',
    ],
    priceFrom: 3500,
    faqs: [
      { q: 'Why not just use a spreadsheet template?', a: "A template helps once. A shared tool means every case uses the same method and assumptions, so the board is comparing like with like." },
    ],
  },
];

export const solutionUrl = (s: Solution) => `/solutions/${s.slug}/`;
