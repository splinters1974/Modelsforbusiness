/** @jsxImportSource preact */
import { useId, useState } from 'preact/hooks';
import { gbpShort } from '../../lib/format';

/**
 * Dependency-free SVG charts. Every chart:
 * - has a visible title and an accessible name
 * - offers its data as a table ("View data") for screen readers and checking
 * - uses colour for meaning only (series colours from the brand palette)
 */

export const SERIES = {
  navy: '#14283F',
  teal: '#008F83',
  slate: '#8FA3B6',
  light: '#C9D3DC',
  good: '#24834A',
  warn: '#D99A24',
  bad: '#C44040',
};

type Fmt = (n: number) => string;

function niceScale(min: number, max: number, ticks = 5) {
  if (min === max) { max = min + 1; }
  const span = max - min;
  const step0 = span / ticks;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const norm = step0 / mag;
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const vals: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) vals.push(Math.round(v / step) * step);
  return { lo, hi, vals };
}

interface Frame { w: number; h: number; l: number; r: number; t: number; b: number }
const F: Frame = { w: 640, h: 300, l: 64, r: 16, t: 16, b: 44 };

function DataTable({ caption, headers, rows }: { caption: string; headers: string[]; rows: (string | number)[][] }) {
  return (
    <details class="chart-data">
      <summary>View data</summary>
      <table class="data-table">
        <caption class="sr-only">{caption}</caption>
        <thead><tr>{headers.map((h, i) => <th class={i ? 'r' : ''} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr>{r.map((c, i) => (i ? <td class="r">{c}</td> : <th scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </details>
  );
}

function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <ul class="chart-legend" aria-hidden="true">
      {items.map((i) => (
        <li>
          <svg class="sw" width="16" height="12" viewBox="0 0 16 12">
            {i.dashed ? <line x1="0" x2="16" y1="6" y2="6" stroke={i.color} stroke-width="2" stroke-dasharray="4 2" /> : <rect x="2" y="1" width="12" height="10" fill={i.color} />}
          </svg>
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function YAxis({ scale, y, fmt, f }: { scale: ReturnType<typeof niceScale>; y: (v: number) => number; fmt: Fmt; f: Frame }) {
  return (
    <g class="axis">
      {scale.vals.map((v) => (
        <g>
          <line x1={f.l} x2={f.w - f.r} y1={y(v)} y2={y(v)} class={v === 0 ? 'grid grid--zero' : 'grid'} />
          <text x={f.l - 8} y={y(v)} dy="0.32em" text-anchor="end">{fmt(v)}</text>
        </g>
      ))}
    </g>
  );
}

export interface BarSeries { label: string; values: number[]; color: string }

/** Grouped or stacked bar chart for period comparisons. Handles negatives. */
export function BarChart({ title, categories, series, fmt = gbpShort, stacked = false, refLine, yLabel, colorFor }: {
  title: string; categories: string[]; series: BarSeries[]; fmt?: Fmt; stacked?: boolean;
  refLine?: { values: number[]; label: string }; yLabel?: string;
  /** Optional per-bar colour override (e.g. RAG). */
  colorFor?: (seriesIdx: number, catIdx: number) => string | undefined;
}) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const f = F;
  const totals = categories.map((_, c) => (stacked ? series.reduce((s, x) => s + Math.max(0, x.values[c] ?? 0), 0) : Math.max(...series.map((x) => x.values[c] ?? 0))));
  const mins = categories.map((_, c) => (stacked ? series.reduce((s, x) => s + Math.min(0, x.values[c] ?? 0), 0) : Math.min(...series.map((x) => x.values[c] ?? 0))));
  const all = [...totals, ...mins, 0, ...(refLine?.values ?? [])];
  const scale = niceScale(Math.min(...all), Math.max(...all));
  const y = (v: number) => f.t + ((scale.hi - v) / (scale.hi - scale.lo)) * (f.h - f.t - f.b);
  const band = (f.w - f.l - f.r) / categories.length;
  const inner = band * 0.7;
  const bw = stacked ? inner : inner / series.length;

  return (
    <figure class="chart" aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} class="chart-title">{title}</figcaption>
      {series.length > 1 || refLine ? <Legend items={[...series.map((s) => ({ label: s.label, color: s.color })), ...(refLine ? [{ label: refLine.label, color: SERIES.navy, dashed: true }] : [])]} /> : null}
      <div class="chart-wrap">
        <svg viewBox={`0 0 ${f.w} ${f.h}`} role="img" aria-label={title} onMouseLeave={() => setHover(null)}>
          {yLabel && <text class="axis-label" x={12} y={f.t + (f.h - f.t - f.b) / 2} transform={`rotate(-90 12 ${f.t + (f.h - f.t - f.b) / 2})`} text-anchor="middle">{yLabel}</text>}
          <YAxis scale={scale} y={y} fmt={fmt} f={f} />
          {categories.map((cat, c) => {
            const x0 = f.l + band * c + (band - inner) / 2;
            let posBase = 0;
            let negBase = 0;
            return (
              <g onMouseEnter={() => setHover(c)} onFocus={() => setHover(c)}>
                <rect x={f.l + band * c} y={f.t} width={band} height={f.h - f.t - f.b} fill={hover === c ? 'rgba(20,40,63,0.04)' : 'transparent'} />
                {series.map((s, si) => {
                  const v = s.values[c] ?? 0;
                  let top: number;
                  let bottom: number;
                  if (stacked) {
                    if (v >= 0) { bottom = posBase; top = posBase + v; posBase = top; }
                    else { top = negBase; bottom = negBase + v; negBase = bottom; }
                  } else { top = Math.max(0, v); bottom = Math.min(0, v); }
                  const x = stacked ? x0 : x0 + bw * si;
                  return <rect x={x + 1} width={Math.max(1, bw - 2)} y={y(top)} height={Math.max(0, y(bottom) - y(top))} fill={colorFor?.(si, c) ?? s.color} />;
                })}
                {refLine && <line x1={x0 - 4} x2={x0 + inner + 4} y1={y(refLine.values[c])} y2={y(refLine.values[c])} class="ref" />}
                <text class="axis" x={f.l + band * c + band / 2} y={f.h - f.b + 18} text-anchor="middle">{cat}</text>
              </g>
            );
          })}
        </svg>
        {hover !== null && (
          <div class="chart-tip" style={{ left: `${((f.l + band * hover + band / 2) / f.w) * 100}%` }}>
            <strong>{categories[hover]}</strong>
            {series.map((s) => <span><i style={{ background: s.color }} />{s.label}: {fmt(s.values[hover] ?? 0)}</span>)}
            {refLine && <span><i class="dash" />{refLine.label}: {fmt(refLine.values[hover])}</span>}
          </div>
        )}
      </div>
      <DataTable caption={title} headers={['', ...series.map((s) => s.label), ...(refLine ? [refLine.label] : [])]} rows={categories.map((c, i) => [c, ...series.map((s) => fmt(s.values[i] ?? 0)), ...(refLine ? [fmt(refLine.values[i])] : [])])} />
    </figure>
  );
}

export interface LineSeries { label: string; values: (number | null)[]; color: string; dashed?: boolean; area?: boolean }

/** Line chart for trends, cumulative performance and cash balances. */
export function LineChart({ title, categories, series, fmt = gbpShort, xLabel, yLabel, threshold, markX }: {
  title: string; categories: string[]; series: LineSeries[]; fmt?: Fmt; xLabel?: string; yLabel?: string;
  threshold?: { value: number; label: string; color?: string };
  markX?: { index: number; label: string };
}) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const f = { ...F, b: xLabel ? 56 : 44 };
  const vals = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  const scale = niceScale(Math.min(0, ...vals, threshold?.value ?? 0), Math.max(...vals, threshold?.value ?? 0, 1));
  const y = (v: number) => f.t + ((scale.hi - v) / (scale.hi - scale.lo)) * (f.h - f.t - f.b);
  const step = categories.length > 1 ? (f.w - f.l - f.r) / (categories.length - 1) : 0;
  const x = (i: number) => f.l + step * i;
  const every = Math.ceil(categories.length / 12);
  const path = (v: (number | null)[]) => v.map((p, i) => (p === null ? '' : `${i === 0 || v[i - 1] === null ? 'M' : 'L'}${x(i)},${y(p)}`)).join(' ');

  return (
    <figure class="chart" aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} class="chart-title">{title}</figcaption>
      <Legend items={[...series.map((s) => ({ label: s.label, color: s.color, dashed: s.dashed })), ...(threshold ? [{ label: threshold.label, color: threshold.color ?? SERIES.bad, dashed: true }] : [])]} />
      <div class="chart-wrap">
        <svg viewBox={`0 0 ${f.w} ${f.h}`} role="img" aria-label={title} onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const svg = e.currentTarget as SVGSVGElement;
            const r = svg.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * f.w;
            setHover(Math.max(0, Math.min(categories.length - 1, Math.round((px - f.l) / (step || 1)))));
          }}>
          {yLabel && <text class="axis-label" x={12} y={f.t + (f.h - f.t - f.b) / 2} transform={`rotate(-90 12 ${f.t + (f.h - f.t - f.b) / 2})`} text-anchor="middle">{yLabel}</text>}
          <YAxis scale={scale} y={y} fmt={fmt} f={f} />
          {threshold && <line x1={f.l} x2={f.w - f.r} y1={y(threshold.value)} y2={y(threshold.value)} stroke={threshold.color ?? SERIES.bad} stroke-dasharray="5 4" stroke-width="1.5" />}
          {markX && (
            <g>
              <line x1={x(markX.index)} x2={x(markX.index)} y1={f.t} y2={f.h - f.b} stroke={SERIES.slate} stroke-dasharray="3 3" />
              <text class="axis" x={x(markX.index) + 4} y={f.t + 10}>{markX.label}</text>
            </g>
          )}
          {series.filter((s) => s.area).map((s) => (
            <path d={`${path(s.values)} L${x(s.values.length - 1)},${y(Math.max(0, scale.lo))} L${x(0)},${y(Math.max(0, scale.lo))} Z`} fill={s.color} opacity="0.08" />
          ))}
          {series.map((s) => <path d={path(s.values)} fill="none" stroke={s.color} stroke-width="2.25" stroke-dasharray={s.dashed ? '6 4' : undefined} stroke-linejoin="round" />)}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={f.t} y2={f.h - f.b} stroke={SERIES.light} />}
          {hover !== null && series.map((s) => (s.values[hover] !== null ? <circle cx={x(hover)} cy={y(s.values[hover] as number)} r="4" fill="#fff" stroke={s.color} stroke-width="2" /> : null))}
          {categories.map((c, i) => (i % every === 0 || i === categories.length - 1 ? <text class="axis" x={x(i)} y={f.h - f.b + 18} text-anchor="middle">{c}</text> : null))}
          {xLabel && <text class="axis-label" x={f.l + (f.w - f.l - f.r) / 2} y={f.h - 8} text-anchor="middle">{xLabel}</text>}
        </svg>
        {hover !== null && (
          <div class="chart-tip" style={{ left: `${(x(hover) / f.w) * 100}%` }}>
            <strong>{categories[hover]}</strong>
            {series.map((s) => <span><i style={{ background: s.color }} />{s.label}: {s.values[hover] === null ? '–' : fmt(s.values[hover] as number)}</span>)}
          </div>
        )}
      </div>
      <DataTable caption={title} headers={['', ...series.map((s) => s.label)]} rows={categories.map((c, i) => [c, ...series.map((s) => (s.values[i] === null ? '–' : fmt(s.values[i] as number)))])} />
    </figure>
  );
}

/** Waterfall: builds from a start value through additions to a total. */
export function Waterfall({ title, steps, fmt = gbpShort, totalLabel = 'Total' }: { title: string; steps: { label: string; value: number }[]; fmt?: Fmt; totalLabel?: string }) {
  const id = useId();
  const f = { ...F, b: 64 };
  let run = 0;
  const bars = steps.map((s) => {
    const start = run;
    run += s.value;
    return { ...s, start, end: run };
  });
  const total = run;
  const scale = niceScale(Math.min(0, ...bars.map((b) => Math.min(b.start, b.end))), Math.max(total, ...bars.map((b) => Math.max(b.start, b.end))));
  const y = (v: number) => f.t + ((scale.hi - v) / (scale.hi - scale.lo)) * (f.h - f.t - f.b);
  const n = bars.length + 1;
  const band = (f.w - f.l - f.r) / n;
  const bw = band * 0.62;
  const wrapLabel = (s: string) => {
    const words = s.split(' ');
    if (words.length < 2 || s.length < 12) return [s];
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  };
  return (
    <figure class="chart" aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} class="chart-title">{title}</figcaption>
      <div class="chart-wrap">
        <svg viewBox={`0 0 ${f.w} ${f.h}`} role="img" aria-label={title}>
          <YAxis scale={scale} y={y} fmt={fmt} f={f} />
          {bars.map((b, i) => {
            const x = f.l + band * i + (band - bw) / 2;
            const top = y(Math.max(b.start, b.end));
            const h = Math.abs(y(b.start) - y(b.end));
            return (
              <g>
                <rect x={x} y={top} width={bw} height={Math.max(1, h)} fill={i === 0 ? SERIES.navy : b.value < 0 ? SERIES.bad : SERIES.teal}><title>{`${b.label}: ${fmt(b.value)}`}</title></rect>
                {i < bars.length && <line x1={x + bw} x2={x + band} y1={y(b.end)} y2={y(b.end)} stroke={SERIES.slate} stroke-dasharray="2 2" />}
                {wrapLabel(b.label).map((l, k) => <text class="axis" x={x + bw / 2} y={f.h - f.b + 16 + k * 13} text-anchor="middle">{l}</text>)}
              </g>
            );
          })}
          <rect x={f.l + band * bars.length + (band - bw) / 2} y={y(total)} width={bw} height={Math.abs(y(0) - y(total))} fill={SERIES.navy} />
          <text class="axis axis--strong" x={f.l + band * bars.length + band / 2} y={f.h - f.b + 16} text-anchor="middle">{totalLabel}</text>
        </svg>
      </div>
      <DataTable caption={title} headers={['Item', 'Amount', 'Running total']} rows={[...bars.map((b) => [b.label, fmt(b.value), fmt(b.end)]), [totalLabel, fmt(total), fmt(total)]]} />
    </figure>
  );
}

/** Bullet chart: actual (bar) against target (marker) with qualitative bands. */
export function Bullet({ label, actual, target, fmt, bands = [0.9, 1] }: { label: string; actual: number; target: number; fmt: Fmt; bands?: number[] }) {
  const max = Math.max(actual, target) * 1.15 || 1;
  const p = (v: number) => Math.min(100, Math.max(0, (v / max) * 100));
  const ratio = target > 0 ? actual / target : 0;
  const color = ratio >= (bands[1] ?? 1) ? SERIES.good : ratio >= (bands[0] ?? 0.9) ? SERIES.warn : SERIES.bad;
  return (
    <div class="bullet" role="img" aria-label={`${label}: ${fmt(actual)} against target ${fmt(target)}`}>
      <div class="bullet-head"><span>{label}</span><span class="num">{fmt(actual)} <span class="muted">/ {fmt(target)}</span></span></div>
      <svg class="bullet-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="0" width="100" height="10" fill="#EEF2F5" />
        <rect x="0" y="0" width={p(target * (bands[0] ?? 0.9))} height="10" fill="#E1E7ED" />
        <rect x="0" y="2.5" width={p(actual)} height="5" fill={color} />
        <rect x={p(target) - 0.4} y="0" width="0.8" height="10" fill={SERIES.navy} />
      </svg>
    </div>
  );
}

/** Horizontal diverging bars for sensitivity (tornado). */
export function Tornado({ title, rows, fmt = gbpShort }: { title: string; rows: { label: string; low: number; high: number; loLabel: string; hiLabel: string }[]; fmt?: Fmt }) {
  const id = useId();
  const max = Math.max(1, ...rows.flatMap((r) => [Math.abs(r.low), Math.abs(r.high)]));
  const sorted = [...rows].sort((a, b) => Math.abs(b.high - b.low) - Math.abs(a.high - a.low));
  const pos = (v: number) => 50 + (v / max) * 48;
  return (
    <figure class="chart" aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} class="chart-title">{title}</figcaption>
      <div class="tornado">
        {sorted.map((r) => (
          <div class="tornado-row">
            <span class="tornado-label">{r.label}</span>
            <svg class="tornado-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
              <rect x="0" y="0" width="100" height="10" fill="#F4F6F8" />
              {[r.low, r.high].map((v) => (
                <rect x={Math.min(50, pos(v))} y="2" width={Math.abs(pos(v) - 50)} height="6" fill={v < 0 ? SERIES.bad : SERIES.good} />
              ))}
              <rect x="49.8" y="0" width="0.4" height="10" fill={SERIES.navy} />
            </svg>
            <span class="tornado-vals num">{fmt(Math.min(r.low, r.high))} / +{fmt(Math.max(r.low, r.high))}</span>
          </div>
        ))}
      </div>
      <DataTable caption={title} headers={['Driver', 'Change in NPV (adverse)', 'Change in NPV (favourable)']} rows={sorted.map((r) => [r.label, `${r.loLabel}: ${fmt(r.low)}`, `${r.hiLabel}: ${fmt(r.high)}`])} />
    </figure>
  );
}
