const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const gbp2 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num0 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const num1 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });

const ok = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n);

/** £12,345 (or £12,345.67 with pence=true). Returns an en dash for missing values. */
export const gbp = (n: number | null | undefined, pence = false) => (ok(n) ? (pence ? gbp2 : gbp0).format(n) : '–');
/** Compact £ for chart axes: £1.2m, £350k */
export const gbpShort = (n: number) => {
  const a = Math.abs(n);
  const s = n < 0 ? '−' : '';
  if (a >= 1e6) return `${s}£${num1.format(a / 1e6)}m`;
  if (a >= 1e3) return `${s}£${num0.format(a / 1e3)}k`;
  return `${s}£${num0.format(a)}`;
};
/** Ratio to percentage: 0.234 -> "23.4%" */
export const pct = (r: number | null | undefined, dp = 1) =>
  ok(r) ? `${new Intl.NumberFormat('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(r * 100)}%` : '–';
export const num = (n: number | null | undefined, dp = 0) =>
  ok(n) ? new Intl.NumberFormat('en-GB', { maximumFractionDigits: dp, minimumFractionDigits: 0 }).format(n) : '–';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const round = (n: number, dp = 2) => Math.round(n * 10 ** dp) / 10 ** dp;
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
