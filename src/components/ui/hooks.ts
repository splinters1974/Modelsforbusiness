import { useState } from 'preact/hooks';

/** Tool state with patch updates and reset to example values. */
export function useToolState<T extends object>(defaults: T) {
  const [state, setState] = useState<T>(defaults);
  const set = <K extends keyof T>(key: K) => (v: T[K]) => setState((s) => ({ ...s, [key]: v }));
  const patch = (p: Partial<T>) => setState((s) => ({ ...s, ...p }));
  const reset = () => setState(defaults);
  return { s: state, set, patch, reset, setState };
}

/** Treat blank inputs as zero for calculation while keeping them blank on screen. */
export const z = (n: number | null | undefined) => (typeof n === 'number' && Number.isFinite(n) ? n : 0);

let counter = 0;
export const uid = (p = 'id') => `${p}-${++counter}-${Math.random().toString(36).slice(2, 7)}`;
