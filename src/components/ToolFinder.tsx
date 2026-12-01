/** @jsxImportSource preact */
import { withBase } from '../lib/paths';
import { useState } from 'preact/hooks';

/**
 * "Find the right tool for your business": a four-question, rules-based
 * recommender. No external services; nothing leaves the browser.
 */

type Opt = { id: string; label: string };
const Q: { key: 'improve' | 'current' | 'goal' | 'users'; q: string; opts: Opt[] }[] = [
  { key: 'improve', q: 'What are you trying to improve?', opts: [
    { id: 'sales', label: 'Sales performance' }, { id: 'profit', label: 'Profitability' }, { id: 'planning', label: 'Financial planning' },
    { id: 'reporting', label: 'Business reporting' }, { id: 'ops', label: 'Operational efficiency' }, { id: 'people', label: 'Employee performance' },
    { id: 'customer', label: 'Customer engagement' }, { id: 'projects', label: 'Project management' },
  ] },
  { key: 'current', q: 'How do you manage this currently?', opts: [
    { id: 'excel', label: 'Excel spreadsheet' }, { id: 'manual', label: 'Manual process' }, { id: 'software', label: 'Existing software' },
    { id: 'mixed', label: 'A mix of systems' }, { id: 'none', label: 'No established process' },
  ] },
  { key: 'goal', q: 'What would you like to achieve?', opts: [
    { id: 'time', label: 'Save time' }, { id: 'accuracy', label: 'Improve accuracy' }, { id: 'visibility', label: 'Increase visibility' },
    { id: 'standard', label: 'Standardise a process' }, { id: 'cx', label: 'Improve customer experience' }, { id: 'cost', label: 'Reduce costs' },
    { id: 'decisions', label: 'Better decisions' },
  ] },
  { key: 'users', q: 'Who will use the tool?', opts: [
    { id: 'me', label: 'Just me' }, { id: 'team', label: 'A small team' }, { id: 'dept', label: 'A department' },
    { id: 'all', label: 'The whole business' }, { id: 'external', label: 'External customers' }, { id: 'clients', label: 'Multiple clients' },
  ] },
];

interface Tool { name: string; url: string }
const T: Record<string, Tool> = {
  commission: { name: 'Sales Commission Calculator', url: '/business-tools/sales-commercial/sales-commission-calculator/' },
  pipeline: { name: 'Sales Pipeline Forecasting Tool', url: '/business-tools/sales-commercial/sales-pipeline-forecast/' },
  margin: { name: 'Gross Profit and Margin Calculator', url: '/business-tools/sales-commercial/gross-profit-margin-calculator/' },
  project: { name: 'Project Pricing Calculator', url: '/business-tools/sales-commercial/project-pricing-calculator/' },
  revenue: { name: 'Revenue Performance Dashboard', url: '/business-tools/business-performance/revenue-performance-dashboard/' },
  investment: { name: 'Business Investment Calculator', url: '/business-tools/finance-investment/business-investment-calculator/' },
  breakeven: { name: 'Break-Even Calculator', url: '/business-tools/finance-investment/break-even-calculator/' },
  cashflow: { name: 'Cash Flow Forecasting Tool', url: '/business-tools/finance-investment/cash-flow-forecast/' },
  employee: { name: 'Employee Cost Calculator', url: '/business-tools/people-hr/employee-cost-calculator/' },
  budget: { name: 'Business Budget Planner', url: '/business-tools/business-performance/business-budget-planner/' },
};

const BY_AREA: Record<string, string[]> = {
  sales: ['pipeline', 'commission', 'revenue'],
  profit: ['margin', 'project', 'breakeven'],
  planning: ['cashflow', 'budget', 'investment'],
  reporting: ['revenue', 'budget', 'pipeline'],
  ops: ['employee', 'budget', 'project'],
  people: ['commission', 'employee'],
  customer: ['project', 'margin'],
  projects: ['project', 'investment'],
};

export function recommend(a: Record<string, string>) {
  const tools = (BY_AREA[a.improve] ?? []).map((k) => T[k]);
  const services: { title: string; text: string; href: string }[] = [];
  if (a.current === 'excel') services.push({ title: 'Spreadsheet transformation', text: 'Your spreadsheet already holds the logic. We can rebuild it as a protected, tested browser tool.', href: '/spreadsheet-transformation/' });
  if (a.users === 'external' || a.goal === 'cx') services.push({ title: 'Customer-facing calculator', text: 'A quote, savings or ROI calculator on your own website, in your branding.', href: '/bespoke-solutions/' });
  if (a.users === 'clients') services.push({ title: 'White-labelled tools', text: 'Tools you can use with several clients under your own brand. Licensing agreed per arrangement.', href: '/contact/?type=whitelabel' });
  if (['dept', 'all'].includes(a.users) || a.current === 'mixed' || a.goal === 'standard')
    services.push({ title: 'Bespoke business application', text: 'Something used across a team needs your rules built in and one consistent method.', href: '/bespoke-solutions/' });
  if (a.improve === 'reporting' || a.goal === 'visibility') services.push({ title: 'Management dashboard', text: 'Targets, actuals and forecast in one place, with clear status.', href: '/bespoke-solutions/' });
  if (services.length === 0) services.push({ title: 'Start with a free tool', text: 'For one person and a clear question, a free tool may be all you need. If it nearly fits, we can customise it.', href: '/business-tools/' });
  return { tools, services: services.slice(0, 2) };
}

export default function ToolFinder() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Record<string, string>>({});
  const done = step >= Q.length;
  const r = done ? recommend(a) : null;
  const choose = (k: string, id: string) => { setA({ ...a, [k]: id }); setStep(step + 1); };

  return (
    <div class="finder">
      <div class="finder-progress" aria-hidden="true">{Q.map((_, i) => <i class={i < step ? 'on' : ''} />)}</div>
      {!done ? (
        <fieldset class="finder-q">
          <legend><span class="finder-n">Question {step + 1} of {Q.length}</span>{Q[step].q}</legend>
          <div class="finder-opts">
            {Q[step].opts.map((o) => <button type="button" class="chip" onClick={() => choose(Q[step].key, o.id)}>{o.label}</button>)}
          </div>
          {step > 0 && <button type="button" class="finder-back" onClick={() => setStep(step - 1)}>← Back</button>}
        </fieldset>
      ) : (
        <div class="finder-result" role="status">
          <h3>Our suggestions</h3>
          <div class="grid grid--2">
            <div>
              <p class="finder-h">Free tools to try now</p>
              <ul>{r!.tools.map((t) => <li><a href={withBase(t.url)}>{t.name}</a></li>)}</ul>
            </div>
            <div>
              <p class="finder-h">Services that may fit</p>
              {r!.services.map((s) => <p><a href={withBase(s.href)}><strong>{s.title}</strong></a><br /><span class="nf-hint">{s.text}</span></p>)}
            </div>
          </div>
          <div class="btn-row mt-5">
            <a class="btn btn--primary" href={withBase('/contact/')}>Discuss Your Requirements</a>
            <button type="button" class="btn btn--ghost" onClick={() => { setA({}); setStep(0); }}>Start again</button>
          </div>
        </div>
      )}
    </div>
  );
}
