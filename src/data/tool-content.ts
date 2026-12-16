/**
 * Supporting content for each tool page. Original, plain UK English.
 * `method` and answers may contain simple inline HTML.
 */

export interface ToolContent {
  title: string; // <title> tag
  description: string; // meta description
  intro: string;
  whoFor: string;
  method: { heading: string; body: string }[];
  assumptions: string[];
  faqs: { q: string; a: string }[];
  customise: string; // what a bespoke version could add
  related?: string; // insight slug
  sources?: { label: string; url: string }[];
}

export const toolContent: Record<string, ToolContent> = {
  'gross-profit-margin-calculator': {
    title: 'Gross Profit and Margin Calculator (with Mark-up)',
    description: 'Work out gross profit, margin and mark-up side by side, test discounts, and find the price you need for a target margin. Free, no sign-up.',
    intro: 'Margin and mark-up describe the same profit against different bases, and mixing them up is one of the most expensive mistakes in pricing. This calculator shows both, then tests what a discount really costs you and what price hits your target margin.',
    whoFor: 'Business owners, sales managers and anyone setting or approving prices.',
    method: [
      { heading: 'Gross profit', body: '<code>Gross profit = selling price − direct cost</code>' },
      { heading: 'Margin and mark-up', body: '<code>Margin = gross profit ÷ selling price</code>. <code>Mark-up = gross profit ÷ cost</code>. A 25% margin is a 33.3% mark-up; a 25% mark-up is only a 20% margin.' },
      { heading: 'Price for a target margin', body: '<code>Price = cost ÷ (1 − target margin)</code>. Adding the margin percentage to cost under-prices every time.' },
      { heading: 'Discount impact', body: 'The extra volume needed to keep the same gross profit after a discount is <code>original profit ÷ discounted profit − 1</code>.' },
    ],
    assumptions: ['All figures exclude VAT.', 'Direct cost means costs that vary with the sale. Overheads are not included.'],
    faqs: [
      { q: 'How do you calculate margin from cost and selling price?', a: 'Take the cost away from the selling price to get gross profit, then divide that by the selling price. A job that sells for £1,000 and costs £750 makes £250 gross profit, which is a 25% margin (and a 33.3% mark-up).' },
      { q: 'What is a good gross margin?', a: 'It depends entirely on the sector. Software and professional services often run above 60%; distribution and construction can be below 20%. Compare against your own history and direct competitors, not a general benchmark.' },
      { q: 'Why does a small discount need so much more volume?', a: 'Because the discount comes straight out of profit, not out of price. On a 30% margin, a 10% discount removes a third of your profit on each sale.' },
    ],
    customise: 'A custom version, built around your business, could hold your product list and cost prices, apply customer-specific discounts and flag any quote that falls below your minimum margin.',
    related: 'margin-vs-mark-up',
  },
  'break-even-calculator': {
    title: 'Break-Even Calculator UK: Units, Revenue and Margin of Safety',
    description: 'Find your break-even point in units and revenue, the sales needed for a profit target, and your margin of safety. Free online calculator with chart.',
    intro: 'Break-even tells you the volume of sales at which revenue exactly covers costs. Below it you lose money; above it every sale adds profit. It is the quickest test of whether a product, service or new venture can work.',
    whoFor: 'Business owners, finance managers and anyone building a business case for a new product or service.',
    method: [
      { heading: 'Contribution', body: '<code>Contribution per unit = price − variable cost per unit</code>. This is what each sale contributes towards fixed costs.' },
      { heading: 'Break-even', body: '<code>Break-even units = fixed costs ÷ contribution per unit</code>. Break-even revenue is that number multiplied by price.' },
      { heading: 'Target profit', body: '<code>Units needed = (fixed costs + target profit) ÷ contribution per unit</code>.' },
      { heading: 'Margin of safety', body: '<code>(expected units − break-even units) ÷ expected units</code>: how far sales can fall before you make a loss.' },
    ],
    assumptions: ['Price and variable cost per unit stay the same at all volumes.', 'Fixed costs do not change within the range shown. In reality they step up as you grow.', 'Break-even units are rounded up to the next whole unit.'],
    faqs: [
      { q: 'How do I work out my break-even point?', a: 'Divide your fixed costs by the contribution each sale makes, which is price minus variable cost. With £60,000 of fixed costs and £40 of contribution per unit, you break even at 1,500 units.' },
      { q: 'What counts as a fixed cost?', a: 'Anything you pay regardless of how much you sell in the period: rent, salaried staff, insurance, software subscriptions, loan repayments.' },
      { q: 'Can I use this for a service business?', a: 'Yes. Treat a unit as a billable hour, day or job, and the variable cost as the direct cost of delivering it.' },
    ],
    customise: 'A custom version, built around your business, could model several products with different contributions, step changes in fixed costs, and volume-based pricing.',
  },
  'project-pricing-calculator': {
    title: 'Project Pricing Calculator: Price from Target Margin',
    description: 'Build up project costs with overheads and contingency, then price correctly from your target gross margin. Shows cost overrun sensitivity. Free.',
    intro: 'Most project losses start at the quote. This tool builds up your costs, adds overheads and contingency, and sets the selling price from your target gross margin, the right way round. It then shows what happens to your margin if costs overrun.',
    whoFor: 'Commercial managers, estimators and directors of project-based businesses: construction, engineering, installation, consultancy, events.',
    method: [
      { heading: 'Cost build-up', body: '<code>Overheads = direct costs × overhead rate</code>. <code>Contingency = (direct costs + overheads) × contingency rate</code>.' },
      { heading: 'Selling price', body: '<code>Price = total cost ÷ (1 − target margin)</code>. This guarantees the margin you asked for. Adding the margin % to cost does not.' },
      { heading: 'Sensitivity', body: 'The overrun chart assumes the contingency is not spent and shows the margin at your quoted price if direct costs and overheads come in 5% to 20% higher than estimated.' },
    ],
    assumptions: ['All figures exclude VAT unless you switch the VAT display on (standard rate, 20%).', 'Overheads are recovered as a percentage of direct cost.'],
    faqs: [
      { q: 'How do I price a project to make a 25% margin?', a: 'Divide the total cost by 0.75 (that is, 1 minus the margin). A project costing £30,000 should be priced at £40,000, giving £10,000 profit, which is 25% of the price. Adding 25% to cost gives £37,500, which is only a 20% margin.' },
      { q: 'Should contingency be included in the cost or the margin?', a: 'In the cost, priced separately and controlled separately. If contingency is hidden in the margin it tends to get negotiated away.' },
      { q: 'How much contingency should I add?', a: 'It should reflect the real risk in the project. Fixed-price work with unknowns, such as refurbishment or new technology, warrants more than repeat work you have delivered many times.' },
    ],
    customise: 'A custom version, built around your business, could hold your labour rates and supplier prices, apply approval thresholds by margin and value, and produce a branded quotation.',
    related: 'margin-vs-mark-up',
  },
  'sales-commission-calculator': {
    title: 'Sales Commission Calculator UK: Tiered, with Accelerators',
    description: 'Model tiered sales commission with revenue and gross profit weightings, thresholds, accelerators, caps and staged payments. Free, fully editable.',
    intro: 'A good commission plan is simple enough for a salesperson to work out in their head, and sturdy enough that it never pays for the wrong behaviour. This calculator lets you build and test a plan: thresholds, accelerators above target, caps and a split between revenue, gross profit and team performance.',
    whoFor: 'Sales directors, finance directors and HR teams designing or checking a commission scheme.',
    method: [
      { heading: 'Attainment', body: 'Each measure is scored as <code>actual ÷ target</code>.' },
      { heading: 'Payout curve', body: 'Attainment is converted to a payout using banded rates. Every 1% of attainment inside a band pays <code>rate × 1%</code> of on-target commission (OTC). Below the threshold a measure pays nothing. Each measure is capped.' },
      { heading: 'Weighting', body: '<code>Commission = OTC × Σ (weight × payout for each measure)</code>.' },
      { heading: 'Payment stages', body: 'The total is split between the amount paid when the sale is invoiced and the amount held until the customer pays.' },
    ],
    assumptions: ['Once a measure passes its threshold, it pays from zero attainment (the threshold is a gate, not a deduction).', 'The same payout curve applies to every measure.', 'Commission is shown before tax and employer National Insurance.'],
    faqs: [
      { q: 'How is sales commission calculated?', a: "Most plans start with an on-target commission figure. Each measure, such as revenue or gross profit, is scored as actual divided by target, turned into a payout using the plan's thresholds and rates, then weighted and added up. This calculator works through each step and shows you the working." },
      { q: 'Should commission be paid on revenue or gross profit?', a: 'Paying on revenue alone rewards discounting. Including gross profit protects margin. Many businesses blend the two, as this calculator does by default.' },
      { q: 'What is an accelerator?', a: 'A higher rate paid on performance above target, so the last pound sold above plan earns more than the first. It rewards over-performance without raising the cost of hitting plan.' },
      { q: 'Do I need a cap?', a: 'A cap limits exposure on windfall deals the salesperson did little to influence. Set it too low and top performers stop selling once they hit it.' },
    ],
    customise: 'A custom version, built around your business, could handle your actual plan rules, multiple roles, quarterly true-ups, clawbacks and a statement for each salesperson.',
  },
  'sales-pipeline-forecast': {
    title: 'Sales Pipeline Forecasting Tool (Weighted Pipeline)',
    description: 'Turn your opportunity list into a weighted monthly and quarterly sales forecast, with target coverage and shortfall. Import and export CSV. Free.',
    intro: 'A pipeline report is only useful if it separates what you have won from what you hope to win. This tool weights each open opportunity by its probability, keeps contracted revenue separate, and shows month by month whether you have enough pipeline to hit target.',
    whoFor: 'Sales leaders, business owners and finance teams who need a forecast they can defend.',
    method: [
      { heading: 'Weighted value', body: '<code>Weighted value = opportunity value × probability</code>. Lost opportunities are excluded.' },
      { heading: 'Contracted revenue', body: 'Opportunities at Won count at full value and are shown separately. They are not probability-weighted pipeline.' },
      { heading: 'Forecast and shortfall', body: '<code>Forecast = contracted + weighted open pipeline</code>. <code>Shortfall = target − forecast</code>.' },
      { heading: 'Coverage', body: '<code>Coverage = unweighted open pipeline ÷ (target − contracted)</code>. Around 3× is a common rule of thumb, but your own historic win rate is a better guide.' },
      { heading: 'Scenarios', body: 'Cautious reduces every open probability by 25%; optimistic raises it by 15% (capped at 100%).' },
    ],
    assumptions: ['Revenue is recognised in the expected close month.', 'Only opportunities closing within the 12-month period are counted.', 'Stage probabilities are defaults. Overwrite them with your own conversion rates.'],
    faqs: [
      { q: 'How do you calculate a weighted pipeline forecast?', a: "Multiply each open opportunity's value by its chance of being won, add those up, then add the revenue you've already won. A £100,000 opportunity at 40% counts as £40,000 in the forecast." },
      { q: 'Where should stage probabilities come from?', a: 'Ideally from your own history: of the opportunities that reached each stage, what share were won? Defaults are a starting point, not evidence.' },
      { q: 'Is my CSV uploaded anywhere?', a: 'No. The file is read by your browser and never leaves your device.' },
    ],
    customise: 'A custom version, built around your business, could connect to your CRM export, apply your own stage rules and conversion rates, and produce a weekly forecast pack.',
  },
  'revenue-performance-dashboard': {
    title: 'Revenue Performance Dashboard: Targets vs Actuals',
    description: 'Track quarterly revenue against target with actual, contracted and forecast revenue, year-to-date variance and red, amber, green status. Free demo.',
    intro: 'Directors need three answers: where are we against plan, how much of the year is secured, and how big is the gap? This dashboard answers all three from a handful of figures, with clear red, amber and green status that always says what it means.',
    whoFor: 'Managing directors, commercial and sales directors, and finance teams preparing board or management reports.',
    method: [
      { heading: 'Year to date', body: 'Completed quarters use actual revenue. <code>Variance = actual − target</code> for those quarters.' },
      { heading: 'Outlook', body: 'Future quarters use <code>contracted + forecast</code>. Secured revenue is actual plus contracted only.' },
      { heading: 'Status', body: 'Green at or above 100% of target; amber between the threshold you set and 100%; red below the threshold.' },
    ],
    assumptions: ['Forecast should already be risk-adjusted (for example, a weighted pipeline).', 'Quarterly targets need not be equal.'],
    faqs: [
      { q: 'How do you track revenue against target?', a: "Compare actual revenue with target for the quarters already finished. Then, for the rest of the year, add revenue that's signed and revenue you expect, to see the likely full-year result and the size of any gap." },
      { q: 'Why separate contracted from forecast revenue?', a: 'Contracted revenue is signed; forecast is not. Mixing them makes a weak year look safe until it\'s too late to do anything about it.' },
      { q: 'Can this connect to my accounts system?', a: 'This public version uses figures you enter. A custom version can import from your accounting or CRM system.' },
    ],
    customise: 'A custom version, built around your business, could cover multiple teams, regions or products, monthly reporting, gross profit alongside revenue, and a board-ready PDF.',
  },
  'business-investment-calculator': {
    title: 'Business Investment Calculator UK: NPV, IRR and Payback',
    description: 'Appraise a capital investment with payback, ROI, net present value and IRR, including inflation and sensitivity analysis. Free online tool.',
    intro: 'New equipment, software or an energy project should be judged on the value it creates over its life, as well as how quickly it pays back. This calculator gives you payback, return on investment, net present value and internal rate of return, with a sensitivity chart showing which assumptions matter most.',
    whoFor: 'Finance directors, business owners and managers preparing an investment case.',
    method: [
      { heading: 'Cash flow timing', body: 'Capital cost is paid at the start (year 0). Each year\'s savings, less operating cost, are treated as arriving at the end of that year. Residual value is added in the final year.' },
      { heading: 'Inflation', body: 'Year <i>t</i> savings = year 1 savings × (1 + savings inflation)<sup>t−1</sup>. Operating costs escalate the same way at their own rate.' },
      { heading: 'Net present value', body: '<code>NPV = Σ cash flow<sub>t</sub> ÷ (1 + discount rate)<sup>t</sup></code>. Positive NPV means the investment beats your required return.' },
      { heading: 'Internal rate of return', body: 'The discount rate at which NPV is zero. Only shown when cash flows change sign exactly once; otherwise IRR can have several answers and is not reliable.' },
      { heading: 'Payback and ROI', body: 'Payback interpolates within the year the cumulative cash turns positive. <code>ROI = (total net return − capital cost) ÷ capital cost</code>.' },
    ],
    assumptions: ['Tax, capital allowances and financing costs are not modelled.', 'Figures are nominal (inflation included), so the discount rate should be a nominal rate too.'],
    faqs: [
      { q: 'How do you calculate NPV for a business investment?', a: "Discount each year's net cash flow back to today's money using your discount rate, then add them up, counting the upfront cost as a negative. For example, £10,000 spent today that returns £4,000 a year for three years has an NPV of about £308 at an 8% discount rate." },
      { q: 'What discount rate should I use?', a: 'Your cost of capital or the return you could earn elsewhere at similar risk. Many smaller businesses use 6% to 12%; use higher rates for riskier projects.' },
      { q: 'Why does IRR sometimes show "not meaningful"?', a: 'If cash flows switch between negative and positive more than once, for example a mid-life refurbishment, there can be more than one IRR. NPV is still valid.' },
    ],
    customise: 'A custom version, built around your business, could add tax and capital allowances, financing, multiple options side by side, risk scoring and a professional investment report.',
  },
  'cash-flow-forecast': {
    title: '12-Month Cash Flow Forecast Tool',
    description: 'Forecast monthly cash for 12 months with debtor days, supplier terms, quarterly VAT and capital spend. Flags shortfalls and tests a downside case. Free.',
    intro: 'Profitable businesses still run out of cash. This forecast turns your sales and costs into monthly bank balances, allowing for when customers actually pay, when suppliers are paid and when VAT is due, and tests a downside case alongside.',
    whoFor: 'Owners and finance managers of small and medium-sized businesses.',
    method: [
      { heading: 'Receipts', body: 'Sales (plus VAT if registered) are received after your debtor days, rounded to whole months. Money already owed is collected evenly over the same period.' },
      { heading: 'Payments', body: 'Cost of sales (plus VAT) is paid after your creditor days. Overheads are paid in the month. Capital spend carries VAT.' },
      { heading: 'VAT', body: 'VAT is accrued on invoice date and paid quarterly, in the month after each quarter ends. Overheads are treated as outside VAT. A net reclaim is received the same way.' },
      { heading: 'Downside', body: 'Sales reduced by the percentage you set and customers paying later by the days you set.' },
    ],
    assumptions: ['Corporation tax, PAYE timing, loan repayments and dividends are not modelled.', 'Standard VAT accounting on invoices (not cash accounting).', 'Debtor and creditor days are rounded to the nearest 30.'],
    faqs: [
      { q: 'How do I make a cash flow forecast?', a: "Start with today's bank balance. For each month, add the cash you expect to receive and take away what you expect to pay, based on when money actually moves rather than when invoices are raised. Each month's closing balance becomes the next month's opening balance." },
      { q: 'Why does my balance look healthy and then drop?', a: 'Often VAT. You hold VAT collected from customers until the quarterly return, which flatters the balance until it is paid.' },
      { q: 'How far ahead should I forecast?', a: 'Thirteen weeks in detail for day-to-day control, and twelve months to see seasonal pressure and plan funding.' },
    ],
    customise: 'A custom version, built around your business, could import from your accounting system, model loans, PAYE and corporation tax, and roll forward each month with actuals.',
  },
  'employee-cost-calculator': {
    title: 'Employee Cost Calculator UK 2026/27 (Employer NI and Pension)',
    description: 'Work out the full cost of employing someone in the UK for 2026/27: salary, employer National Insurance, pension, benefits, recruitment and cost per day.',
    intro: 'Salary is only part of what an employee costs. Employer National Insurance, pension contributions, benefits, recruitment and equipment typically add 15% to 30%. This calculator uses current HMRC and Pensions Regulator rates to show the full annual cost, the monthly cost and the cost per productive day.',
    whoFor: 'Business owners, HR managers and finance teams planning headcount or pricing people\'s time.',
    method: [
      { heading: 'Employer National Insurance', body: 'Class 1 secondary contributions at 15% on salary plus bonus above the £5,000 secondary threshold (2026/27). Class 1A at 15% on taxable benefits.' },
      { heading: 'Pension', body: 'Employer contribution on qualifying earnings (between £6,240 and £50,270 in 2026/27) or on full pay. The legal minimum employer contribution on qualifying earnings is 3%.' },
      { heading: 'One-off costs', body: 'Recruitment and equipment are spread evenly over the expected time in role.' },
      { heading: 'Productive days', body: '<code>Working days per week × 52 − holiday − sickness and training</code>.' },
    ],
    assumptions: ['Standard employee (NI category A), annual earnings basis.', 'Employment Allowance is not deducted because it applies per employer.', 'Reliefs for under-21s, apprentices under 25 and veterans, and salary sacrifice, are not modelled.'],
    faqs: [
      { q: 'How much does an employee cost on top of salary?', a: 'For a UK employee on £30,000 to £50,000 with a 3% to 5% employer pension, employer NI and pension alone add roughly 15% to 18% (2026/27 rates). Recruitment, equipment and benefits take the total higher.' },
      { q: 'Are these rates up to date?', a: 'Rates are version-controlled by tax year and checked against HMRC and The Pensions Regulator. The tax year in use is shown in the calculator.' },
    ],
    customise: 'A custom version, built around your business, could cost a whole team or department, compare locations and roles, and feed a workforce plan or pricing model.',
    sources: [
      { label: 'HMRC: Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027' },
      { label: 'The Pensions Regulator: Earnings thresholds', url: 'https://www.thepensionsregulator.gov.uk/employers/new-employers/im-an-employer-who-has-to-provide-a-pension/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds' },
    ],
  },
  'business-budget-planner': {
    title: 'Business Budget Planner: Budget vs Actual and Forecast',
    description: 'Plan an annual budget by line, phase it monthly or quarterly, and track actuals, forecast and variance. Free online budget planner with export.',
    intro: 'A budget earns its keep when it tells you early that something is off. This planner phases each line across the year, compares actuals with the budget for the same months, and rolls forward a full-year forecast so you can see the outcome while there is still time to act.',
    whoFor: 'Business owners, finance managers and budget holders.',
    method: [
      { heading: 'Phasing', body: 'Each line\'s annual budget is spread across 12 months using the profile you choose: even, front-loaded, summer peak or a stronger final quarter.' },
      { heading: 'Budget to date', body: 'The sum of the phased budget for the months elapsed, so seasonal lines are compared fairly.' },
      { heading: 'Forecast', body: 'Unless you enter your own, <code>forecast = actual to date + remaining phased budget</code>.' },
      { heading: 'Variance', body: 'Shown as favourable (+) or adverse (−): more revenue or less cost is favourable.' },
    ],
    assumptions: ['Actuals are entered as a year-to-date total per line.', 'Figures exclude VAT.'],
    faqs: [
      { q: 'How do you calculate budget variance?', a: 'Variance is the actual figure minus the budget for the same period. For income, coming in above budget is favourable. For costs, spending less than budget is favourable.' },
      { q: 'How often should I update a budget forecast?', a: 'Monthly, as soon as the month\'s actuals are known. A forecast that\'s a quarter out of date is a history lesson, not a forecast.' },
    ],
    customise: 'A custom version, built around your business, could handle cost centres, monthly actuals imported from your accounts, budget-holder sign-off and a management report pack.',
  },
};
