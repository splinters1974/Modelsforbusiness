/** Core finance maths shared by several tools. All rates are ratios (0.1 = 10%). */

/** Net present value. cashFlows[0] is today (undiscounted), cashFlows[t] is end of year t. */
export function npv(rate: number, cashFlows: number[]): number {
  return cashFlows.reduce((acc, cf, t) => acc + cf / (1 + rate) ** t, 0);
}

function signChanges(cfs: number[]): number {
  let changes = 0;
  let last = 0;
  for (const cf of cfs) {
    if (cf === 0) continue;
    const s = Math.sign(cf);
    if (last !== 0 && s !== last) changes++;
    last = s;
  }
  return changes;
}

export type IrrResult =
  | { valid: true; value: number }
  | { valid: false; reason: string };

/**
 * Internal rate of return by bisection. Only reported when the cash flows
 * have exactly one change of sign, which guarantees a single IRR exists.
 */
export function irr(cashFlows: number[]): IrrResult {
  const changes = signChanges(cashFlows);
  if (changes === 0) return { valid: false, reason: 'Cash flows never change sign, so there is no rate of return to find.' };
  if (changes > 1)
    return { valid: false, reason: 'Cash flows change sign more than once, so IRR can have several answers. Use NPV instead.' };

  let lo = -0.9999;
  let hi = 10;
  let fLo = npv(lo, cashFlows);
  const fHi = npv(hi, cashFlows);
  if (Math.sign(fLo) === Math.sign(fHi)) return { valid: false, reason: 'IRR is outside the range −100% to 1,000%.' };
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npv(mid, cashFlows);
    if (Math.abs(fMid) < 1e-7 || hi - lo < 1e-9) return { valid: true, value: mid };
    if (Math.sign(fMid) === Math.sign(fLo)) {
      lo = mid;
      fLo = fMid;
    } else hi = mid;
  }
  return { valid: true, value: (lo + hi) / 2 };
}

/**
 * Payback period in years, interpolating within the year the cumulative
 * cash flow turns positive. Returns null if it never pays back.
 */
export function payback(cashFlows: number[]): number | null {
  let cum = cashFlows[0];
  if (cum >= 0) return 0;
  for (let t = 1; t < cashFlows.length; t++) {
    const prev = cum;
    cum += cashFlows[t];
    if (cum >= 0) return t - 1 + -prev / cashFlows[t];
  }
  return null;
}

export const cumulative = (a: number[]) => {
  let c = 0;
  return a.map((x) => (c += x));
};
