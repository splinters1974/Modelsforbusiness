/** @jsxImportSource preact */
import { projectCalc } from '../lib/calc/project';
import { gbp, pct } from '../lib/format';
import { NumberField } from './ui/fields';
import { useToolState, z } from './ui/hooks';

/** A small, fully working quotation tool shown in the homepage hero. */
export default function HeroDemo() {
  const { s, set } = useToolState({ cost: 48000 as number | null, overheads: 0.1 as number | null, margin: 0.25 as number | null });
  const r = projectCalc({ lines: [{ id: 'a', label: 'Costs', amount: z(s.cost) }], overheadRate: z(s.overheads), contingencyRate: 0, targetMargin: Math.min(0.95, z(s.margin)), vatRate: 0.2 });
  const ok = r.totalCost > 0 && z(s.margin) < 0.95;
  const max = Math.max(r.price, r.naivePrice, 1);
  const w = (v: number) => Math.max(0, Math.min(100, (v / max) * 100));

  return (
    <div class="demo" aria-label="Live example: quotation price check">
      <div class="demo-bar">
        <span class="demo-dots" aria-hidden="true"><i /><i /><i /></span>
        <span class="demo-title">Quote Check</span>
        <span class="demo-live"><i aria-hidden="true" /> Live example</span>
      </div>
      <div class="demo-body">
        <div class="demo-inputs">
          <NumberField label="Project cost" kind="gbp" value={s.cost} onChange={set('cost')} min={0} />
          <NumberField label="Overheads" kind="pct" value={s.overheads} onChange={set('overheads')} min={0} max={100} />
          <NumberField label="Target margin" kind="pct" value={s.margin} onChange={set('margin')} min={0} max={90} />
        </div>
        <div class="demo-out">
          <div class="demo-price">
            <span>Quote at</span>
            <strong class="num">{ok ? gbp(r.price) : '–'}</strong>
            <span class="demo-sub">{ok ? `${gbp(r.grossProfit)} gross profit` : 'Enter a cost and a margin under 90%'}</span>
          </div>
          {ok && (
            <div class="demo-compare">
              <div class="demo-row">
                <span>Priced on margin</span>
                <svg class="demo-track" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="10" fill="#F4F6F8" /><rect class="demo-fill" width={w(r.price)} height="10" fill="#008F83" /></svg>
                <span class="num">{pct(z(s.margin), 0)}</span>
              </div>
              <div class="demo-row">
                <span>Cost + {pct(z(s.margin), 0)}</span>
                <svg class="demo-track" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="10" fill="#F4F6F8" /><rect class="demo-fill" width={w(r.naivePrice)} height="10" fill="#D99A24" /></svg>
                <span class="num">{pct(r.naiveMargin, 0)}</span>
              </div>
              <p class="demo-note">Adding {pct(z(s.margin), 0)} to cost would under-quote by <strong>{gbp(r.price - r.naivePrice)}</strong>.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
