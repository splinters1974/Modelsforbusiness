import { useState } from 'preact/hooks';

/** Set once the visitor changes an input (not on load or reset). Used only to decide when a tool has
 *  produced a result from the visitor's own figures, for the calculation_complete analytics event. */
let userChanged = false;
export const hasUserChanged = () => userChanged;

/** Tool state with patch updates and reset to example values. */
export function useToolState<T extends object>(defaults: T) {
  const [state, setState] = useState<T>(defaults);
  const set = <K extends keyof T>(key: K) => (v: T[K]) => { userChanged = true; setState((s) => ({ ...s, [key]: v })); };
  const patch = (p: Partial<T>) => { userChanged = true; setState((s) => ({ ...s, ...p })); };
  const reset = () => setState(defaults);
  return { s: state, set, patch, reset, setState };
}

/** Treat blank inputs as zero for calculation while keeping them blank on screen. */
export const z = (n: number | null | undefined) => (typeof n === 'number' && Number.isFinite(n) ? n : 0);

let counter = 0;
export const uid = (p = 'id') => `${p}-${++counter}-${Math.random().toString(36).slice(2, 7)}`;
