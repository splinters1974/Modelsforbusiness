/**
 * The tool catalogue. Adding a tool = add an entry here, add its component
 * to src/components/tools/, register it in src/components/tools/registry.ts,
 * and write its supporting content in src/data/tool-content.ts.
 *
 * Only tools with `status: 'live'` get pages. Categories only appear once
 * they contain at least one live tool, so the site never shows empty shelves.
 */

export type CategoryId =
  | 'sales-commercial'
  | 'finance-investment'
  | 'business-performance'
  | 'people-hr'
  | 'projects-operations'
  | 'procurement'
  | 'energy-sustainability'
  | 'marketing';

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  description: string;
  icon: 'pulse' | 'pound' | 'bars' | 'people' | 'gantt' | 'scale' | 'leaf' | 'funnel';
  /** Colour family used for this subject area across cards, stages and headers. */
  tone: Tone;
}

export type Tone = 'mint' | 'sky' | 'sand' | 'clay' | 'sage' | 'slate';

export const categories: Category[] = [
  {
    id: 'sales-commercial',
    name: 'Sales and commercial',
    short: 'Commission, pipeline, margin and pricing.',
    description:
      'For sales leaders and commercial teams: work out commission, forecast your pipeline, check margins and price projects properly.',
    icon: 'pulse',
    tone: 'mint',
  },
  {
    id: 'finance-investment',
    name: 'Finance and investment',
    short: 'Investment returns, break-even and cash flow.',
    description:
      "For finance teams and directors weighing up an investment, planning cash, or checking when a product or service starts to pay for itself.",
    icon: 'pound',
    tone: 'sky',
  },
  {
    id: 'business-performance',
    name: 'Business performance',
    short: 'Targets, actuals, forecasts and budgets.',
    description:
      'Dashboards and planners that show how revenue and spending are tracking against plan, with clear red, amber and green status.',
    icon: 'bars',
    tone: 'sand',
  },
  {
    id: 'people-hr',
    name: 'People and HR',
    short: 'The true cost of employing someone.',
    description: 'For HR managers and finance teams planning headcount, pay and reward, starting with what an employee really costs.',
    icon: 'people',
    tone: 'clay',
  },
  {
    id: 'projects-operations',
    name: 'Projects and operations',
    short: 'Capacity, resourcing and governance.',
    description: 'Tools for project and operations managers.',
    icon: 'gantt',
    tone: 'sage',
  },
  {
    id: 'procurement',
    name: 'Procurement',
    short: 'Supplier evaluation and savings.',
    description: 'Tools for procurement professionals.',
    icon: 'scale',
    tone: 'slate',
  },
  {
    id: 'energy-sustainability',
    name: 'Energy and sustainability',
    short: 'Energy costs and investment cases.',
    description: 'Tools for assessing business energy costs and investments.',
    icon: 'leaf',
    tone: 'sage',
  },
  {
    id: 'marketing',
    name: 'Marketing',
    short: 'Return on marketing spend.',
    description: 'Tools for marketing managers.',
    icon: 'funnel',
    tone: 'clay',
  },
];

export type ToolStatus = 'live' | 'planned';
/** Internal maturity level from the brief (section 47). */
export type ToolLevel = 1 | 2 | 3 | 4;

export interface Tool {
  slug: string;
  name: string;
  category: CategoryId;
  summary: string;
  status: ToolStatus;
  level: ToolLevel;
  access: 'free' | 'premium';
  featured?: boolean;
  /** Rough popularity order for "Most used" sort until real analytics exist. */
  rank: number;
  type: 'Calculator' | 'Model' | 'Dashboard' | 'Planner';
  keywords: string[];
  /** Who it helps, in a few words. */
  forWho?: string;
  /** The decision it supports, phrased as the question someone is asking. */
  decision?: string;
}

export const tools: Tool[] = [
  {
    slug: 'sales-commission-calculator',
    name: 'Sales Commission Calculator',
    category: 'sales-commercial',
    summary: 'Model tiered commission with revenue and gross profit weightings, accelerators and staged payments.',
    status: 'live', level: 2, access: 'free', featured: true, rank: 1, type: 'Calculator',
    keywords: ['commission', 'sales', 'bonus', 'accelerator', 'ote'],
    forWho: 'Sales and finance directors',
    decision: 'What will this plan pay, and is it fair?',
  },
  {
    slug: 'sales-pipeline-forecast',
    name: 'Sales Pipeline Forecasting Tool',
    category: 'sales-commercial',
    summary: 'Turn an opportunity list into a weighted, month-by-month forecast with target coverage and shortfall.',
    status: 'live', level: 2, access: 'free', featured: true, rank: 4, type: 'Model',
    keywords: ['pipeline', 'forecast', 'weighted', 'coverage', 'opportunities'],
    forWho: 'Sales leaders',
    decision: 'Do we have enough pipeline to hit target?',
  },
  {
    slug: 'gross-profit-margin-calculator',
    name: 'Gross Profit and Margin Calculator',
    category: 'sales-commercial',
    summary: 'Gross profit, margin and mark-up side by side, plus discount impact and the price needed to hit a target margin.',
    status: 'live', level: 1, access: 'free', featured: true, rank: 2, type: 'Calculator',
    keywords: ['margin', 'mark-up', 'markup', 'gross profit', 'discount'],
    forWho: 'Anyone setting prices',
    decision: 'Is this price making the margin we need?',
  },
  {
    slug: 'project-pricing-calculator',
    name: 'Project Pricing Calculator',
    category: 'sales-commercial',
    summary: 'Build up project costs, add contingency and price correctly from a target gross margin.',
    status: 'live', level: 2, access: 'free', rank: 5, type: 'Calculator',
    keywords: ['pricing', 'quote', 'project', 'contingency', 'margin'],
    forWho: 'Estimators and commercial managers',
    decision: 'What should we quote for this job?',
  },
  {
    slug: 'revenue-performance-dashboard',
    name: 'Revenue Performance Dashboard',
    category: 'business-performance',
    summary: 'Quarterly targets, actuals, contracted and forecast revenue with year-to-date and full-year RAG status.',
    status: 'live', level: 2, access: 'free', featured: true, rank: 6, type: 'Dashboard',
    keywords: ['revenue', 'targets', 'dashboard', 'rag', 'performance'],
    forWho: 'Directors reporting to a board',
    decision: 'Are we ahead or behind plan, and by how much?',
  },
  {
    slug: 'business-investment-calculator',
    name: 'Business Investment Calculator',
    category: 'finance-investment',
    summary: 'Payback, ROI, net present value and IRR for a capital investment, with sensitivity analysis.',
    status: 'live', level: 2, access: 'free', featured: true, rank: 3, type: 'Model',
    keywords: ['npv', 'irr', 'payback', 'roi', 'investment', 'capex'],
    forWho: 'Finance directors and owners',
    decision: 'Is this investment worth making?',
  },
  {
    slug: 'break-even-calculator',
    name: 'Break-Even Calculator',
    category: 'finance-investment',
    summary: 'Contribution per unit, break-even volume and revenue, and the sales needed to reach a profit target.',
    status: 'live', level: 1, access: 'free', rank: 7, type: 'Calculator',
    keywords: ['break even', 'break-even', 'contribution', 'fixed costs'],
    forWho: 'Owners launching a product or service',
    decision: 'How much do we need to sell to cover costs?',
  },
  {
    slug: 'cash-flow-forecast',
    name: 'Cash Flow Forecasting Tool',
    category: 'finance-investment',
    summary: 'Twelve-month cash forecast with debtor days, VAT timing and capital spend, flagging any shortfall.',
    status: 'live', level: 2, access: 'free', rank: 8, type: 'Model',
    keywords: ['cash flow', 'forecast', 'debtor days', 'vat', 'overdraft'],
    forWho: 'Owners and finance managers',
    decision: 'Will we run short of cash this year?',
  },
  {
    slug: 'employee-cost-calculator',
    name: 'Employee Cost Calculator',
    category: 'people-hr',
    summary: 'The full annual cost of employing someone in the UK, including employer NI and pension, using current HMRC rates.',
    status: 'live', level: 2, access: 'free', featured: true, rank: 2, type: 'Calculator',
    keywords: ['employee cost', 'employer ni', 'national insurance', 'pension', 'salary'],
    forWho: 'HR and finance teams',
    decision: 'What will this hire really cost?',
  },
  {
    slug: 'business-budget-planner',
    name: 'Business Budget Planner',
    category: 'business-performance',
    summary: 'Annual budget by category, phased by month, with actuals, forecast and variance.',
    status: 'live', level: 2, access: 'free', rank: 9, type: 'Planner',
    keywords: ['budget', 'variance', 'forecast', 'planner'],
    forWho: 'Budget holders',
    decision: 'Where are we over or under budget?',
  },

  // ---- Next release (not published until built and verified) ----
  { slug: 'employee-bonus-calculator', name: 'Employee Bonus Calculator', category: 'people-hr', summary: 'Individual and company measures, weightings, thresholds and caps.', status: 'planned', level: 2, access: 'free', rank: 20, type: 'Calculator', keywords: [] },
  { slug: 'business-loan-calculator', name: 'Business Loan Calculator', category: 'finance-investment', summary: 'Repayment schedule, interest cost and overpayment scenarios.', status: 'planned', level: 1, access: 'free', rank: 20, type: 'Calculator', keywords: [] },
  { slug: 'pricing-discount-calculator', name: 'Pricing and Discount Calculator', category: 'sales-commercial', summary: 'Discount impact on margin and minimum viable price.', status: 'planned', level: 1, access: 'free', rank: 20, type: 'Calculator', keywords: [] },
  { slug: 'kpi-dashboard', name: 'Business KPI Dashboard', category: 'business-performance', summary: 'Custom KPIs against target with RAG status.', status: 'planned', level: 2, access: 'free', rank: 20, type: 'Dashboard', keywords: [] },
  { slug: 'project-governance-tool', name: 'Project Governance Tool', category: 'projects-operations', summary: 'Commercial risk and approval thresholds.', status: 'planned', level: 3, access: 'free', rank: 20, type: 'Planner', keywords: [] },
  { slug: 'supplier-evaluation-tool', name: 'Supplier Evaluation Tool', category: 'procurement', summary: 'Weighted scoring and supplier ranking.', status: 'planned', level: 2, access: 'free', rank: 20, type: 'Model', keywords: [] },
  { slug: 'resource-capacity-planner', name: 'Resource and Capacity Planner', category: 'projects-operations', summary: 'Team capacity, allocation and utilisation.', status: 'planned', level: 2, access: 'free', rank: 20, type: 'Planner', keywords: [] },
  { slug: 'marketing-roi-calculator', name: 'Marketing ROI Calculator', category: 'marketing', summary: 'Spend, leads, conversion and acquisition cost.', status: 'planned', level: 1, access: 'free', rank: 20, type: 'Calculator', keywords: [] },
  { slug: 'business-energy-cost-calculator', name: 'Business Energy Cost Calculator', category: 'energy-sustainability', summary: 'Consumption, unit rates and standing charges.', status: 'planned', level: 1, access: 'free', rank: 20, type: 'Calculator', keywords: [] },
  { slug: 'solar-investment-calculator', name: 'Solar Investment Calculator', category: 'energy-sustainability', summary: 'Indicative generation, savings and returns.', status: 'planned', level: 2, access: 'free', rank: 20, type: 'Model', keywords: [] },
];

export const liveTools = tools.filter((t) => t.status === 'live');
export const liveCategories = categories.filter((c) => liveTools.some((t) => t.category === c.id));
export const categoryById = (id: CategoryId) => categories.find((c) => c.id === id)!;
export const toolsIn = (id: CategoryId) => liveTools.filter((t) => t.category === id).sort((a, b) => a.rank - b.rank);
export const toolUrl = (t: Tool) => `/business-tools/${t.category}/${t.slug}/`;
export const categoryUrl = (id: CategoryId) => `/business-tools/${id}/`;
