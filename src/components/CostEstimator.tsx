/** @jsxImportSource preact */
import { withBase } from '../lib/paths';
import { APP_TYPES, CHARTS, COMPLEXITY, estimate, INPUTS, OUTPUTS, type EstimateInput } from '../lib/calc/estimate';
import { gbp } from '../lib/format';
import { FieldGroup, SelectField, Toggle } from './ui/fields';
import { useToolState } from './ui/hooks';

const opts = <T extends Record<string, { label: string }>>(o: T) => Object.entries(o).map(([value, v]) => ({ value: value as keyof T & string, label: v.label }));

const DEFAULTS: EstimateInput = {
  type: 'advanced', inputs: 'some', complexity: 'moderate', outputs: 'few', charts: 'few',
  branding: true, exports: true, storage: false, accounts: false, integrations: 0, support: 'basic',
};

export default function CostEstimator() {
  const { s, set } = useToolState(DEFAULTS);
  const r = estimate(s);
  const summary = [
    APP_TYPES[s.type].label, `${INPUTS[s.inputs].label} inputs`, COMPLEXITY[s.complexity].label, OUTPUTS[s.outputs].label, `Charts: ${CHARTS[s.charts].label}`,
    s.branding && 'Branding', s.exports && 'Report export', s.storage && 'Data storage', s.accounts && 'User accounts',
    s.integrations > 0 && `${s.integrations} integration(s)`, s.support !== 'none' && `Support: ${s.support}`,
  ].filter(Boolean).join('; ');
  const href = withBase(`/contact/?type=estimate&estimate=${encodeURIComponent(`${gbp(r.low)} to ${gbp(r.high)}${r.quoteOnly ? ' plus scoped items' : ''}`)}&spec=${encodeURIComponent(summary)}`);

  return (
    <div class="tool est">
      <div class="tool-grid">
        <div class="tool-inputs">
          <FieldGroup title="What do you need?">
            <SelectField label="Type of application" value={s.type} onChange={set('type')} options={opts(APP_TYPES)} />
            <div class="fg-body fg-body--2">
              <SelectField label="Number of inputs" value={s.inputs} onChange={set('inputs')} options={opts(INPUTS)} />
              <SelectField label="Calculation complexity" value={s.complexity} onChange={set('complexity')} options={opts(COMPLEXITY)} />
              <SelectField label="Reporting outputs" value={s.outputs} onChange={set('outputs')} options={opts(OUTPUTS)} />
              <SelectField label="Interactive charts" value={s.charts} onChange={set('charts')} options={opts(CHARTS)} />
            </div>
          </FieldGroup>
          <FieldGroup title="Extras">
            <Toggle label="Your company branding" checked={s.branding} onChange={set('branding')} />
            <Toggle label="Printable / PDF report export" checked={s.exports} onChange={set('exports')} />
            <Toggle label="Save data between sessions" checked={s.storage} onChange={set('storage')} />
            <Toggle label="User accounts and sign-in" checked={s.accounts} onChange={set('accounts')} />
            <SelectField label="Connections to other systems" value={String(s.integrations) as '0'} onChange={(v) => set('integrations')(Number(v))} options={[{ value: '0', label: 'None' }, { value: '1', label: 'One' }, { value: '2', label: 'Two' }, { value: '3', label: 'Three or more' }] as { value: '0'; label: string }[]} />
          </FieldGroup>
          <FieldGroup title="After launch">
            <SelectField label="Hosting and support" value={s.support} onChange={set('support')} options={[{ value: 'none', label: 'None, we will host it ourselves' }, { value: 'basic', label: 'Basic hosting and maintenance' }, { value: 'enhanced', label: 'Enhanced business support' }, { value: 'advanced', label: 'Advanced application support' }]} />
          </FieldGroup>
        </div>
        <div class="tool-results" aria-live="polite">
          <div class="stat-row">
            <div class="stat stat--big">
              <div class="stat-label">Indicative development cost</div>
              <div class="stat-value num">{gbp(r.low)} to {gbp(r.high)}</div>
              <div class="stat-sub">Excluding VAT{r.quoteOnly ? ', before scoped items below' : ''}</div>
            </div>
            {r.monthly > 0 && <div class="stat"><div class="stat-label">Hosting and support</div><div class="stat-value num">from {gbp(r.monthly)}/month</div></div>}
          </div>
          {r.quoteOnly && (
            <div class="alert">
              <strong>Quoted separately:</strong> {r.scoped.join(', ')}. These need security and architecture decisions that depend on your requirements, so we price them once we understand what's involved.
            </div>
          )}
          <div class="explain">
            <p>This is an <strong>indicative range, not a quotation</strong>. The final price depends on the detail of your calculations, how much we can reuse from existing tools, and what you need it to connect to. You'll get a fixed price in writing before any work starts.</p>
          </div>
          <div class="btn-row">
            <a class="btn btn--primary" href={href}>Send these requirements</a>
          </div>
          <p class="nf-hint">Your selections are added to the enquiry form so you don't have to repeat them. Nothing is sent until you submit the form.</p>
        </div>
      </div>
    </div>
  );
}
