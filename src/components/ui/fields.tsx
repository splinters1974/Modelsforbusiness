/** @jsxImportSource preact */
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';

type Kind = 'gbp' | 'pct' | 'number' | 'int';

interface NumberFieldProps {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  kind?: Kind;
  hint?: string;
  min?: number;
  max?: number;
  required?: boolean;
  /** Visually compact version for tables. */
  compact?: boolean;
  ariaLabel?: string;
}

/**
 * Number input that never fights the user while they type.
 * - Holds the raw text while focused; formats only on blur.
 * - Distinguishes blank (null) from zero.
 * - Percentages are entered as percentages (25) and stored as ratios (0.25).
 */
export function NumberField({ label, value, onChange, kind = 'number', hint, min, max, required = true, compact, ariaLabel }: NumberFieldProps) {
  const id = useId();
  const scale = kind === 'pct' ? 100 : 1;
  const display = (v: number | null) => {
    if (v === null || !Number.isFinite(v)) return '';
    const n = Math.round(v * scale * 1e6) / 1e6;
    if (kind === 'gbp') return n.toLocaleString('en-GB', { maximumFractionDigits: 2 });
    if (kind === 'int') return n.toLocaleString('en-GB', { maximumFractionDigits: 0 });
    return String(n);
  };
  const [text, setText] = useState(display(value));
  const [error, setError] = useState<string | null>(null);
  // The last value this field emitted. If the value prop changes to anything
  // else (Reset, scenario change), the field resyncs even while focused.
  const emitted = useRef<number | null>(value);

  useEffect(() => {
    if (value !== emitted.current) {
      emitted.current = value;
      setText(display(value));
      setError(null);
    }
  }, [value]);

  const parse = (t: string): { v: number | null; err: string | null; blank?: boolean } => {
    const clean = t.replace(/[£,%\s]/g, '');
    if (clean === '') return { v: null, err: required ? 'Enter a value' : null, blank: true };
    if (!/^-?\d*\.?\d*$/.test(clean) || clean === '-' || clean === '.') return { v: null, err: 'Enter a number' };
    const n = Number(clean);
    if (kind === 'int' && !Number.isInteger(n)) return { v: null, err: 'Enter a whole number' };
    if (min !== undefined && n < min) return { v: null, err: `Minimum is ${min}${kind === 'pct' ? '%' : ''}` };
    if (max !== undefined && n > max) return { v: null, err: `Maximum is ${max}${kind === 'pct' ? '%' : ''}` };
    return { v: n / scale, err: null };
  };

  const emit = (v: number | null) => {
    emitted.current = v;
    onChange(v);
  };

  const onInput = (e: Event) => {
    const t = (e.target as HTMLInputElement).value;
    setText(t);
    const { v, err, blank } = parse(t);
    setError(err);
    // Blank is a real state (shown as blank, calculated as zero). Invalid text is not emitted.
    if (!err || blank) emit(v);
  };

  const onBlur = () => {
    const { err, blank } = parse(text);
    if (err && !blank) {
      // Revert unusable text to the last good value rather than leave a mismatch.
      setText(display(value));
      setError(null);
    } else if (!err) setText(display(value));
  };

  const prefix = kind === 'gbp' ? '£' : null;
  const suffix = kind === 'pct' ? '%' : null;
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;

  return (
    <div class={`nf ${compact ? 'nf--compact' : ''}`}>
      {!compact && <label for={id} class="nf-label">{label}</label>}
      <div class={`nf-box ${error ? 'nf-box--err' : ''}`}>
        {prefix && <span class="nf-affix" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          class="nf-input"
          type="text"
          inputMode={kind === 'int' ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={text}
          aria-label={ariaLabel ?? (compact ? label : undefined)}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={[error ? errId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined}
          onInput={onInput}
          onBlur={onBlur}
        />
        {suffix && <span class="nf-affix nf-affix--end" aria-hidden="true">{suffix}</span>}
      </div>
      {hint && !compact && <span id={hintId} class="nf-hint">{hint}</span>}
      {error && <span id={errId} class="nf-err" role="alert">{error}</span>}
    </div>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options, hint }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; hint?: string }) {
  const id = useId();
  return (
    <div class="nf">
      <label for={id} class="nf-label">{label}</label>
      <select id={id} class="nf-select" value={value} onChange={(e) => onChange((e.target as HTMLSelectElement).value as T)}>
        {options.map((o) => <option value={o.value}>{o.label}</option>)}
      </select>
      {hint && <span class="nf-hint">{hint}</span>}
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label class="nf-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} />
      <span>{label}</span>
    </label>
  );
}

export function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  const group = useId();
  return (
    <fieldset class="seg">
      <legend class="nf-label">{label}</legend>
      <div class="seg-row">
        {options.map((o) => (
          <label class={`seg-opt ${o.value === value ? 'is-on' : ''}`}>
            <input type="radio" name={group} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} class="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FieldGroup({ title, children, aside }: { title: string; children: ComponentChildren; aside?: ComponentChildren }) {
  return (
    <fieldset class="fg">
      <legend class="fg-title">{title}{aside}</legend>
      <div class="fg-body">{children}</div>
    </fieldset>
  );
}
