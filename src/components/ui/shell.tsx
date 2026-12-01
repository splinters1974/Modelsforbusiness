/** @jsxImportSource preact */
import type { ComponentChildren } from 'preact';

/** Results-side headline figure. */
export function Stat({ label, value, sub, tone, big }: { label: string; value: string; sub?: ComponentChildren; tone?: 'good' | 'warn' | 'bad'; big?: boolean }) {
  return (
    <div class={`stat ${big ? 'stat--big' : ''} ${tone ? `stat--${tone}` : ''}`}>
      <div class="stat-label">{label}</div>
      <div class="stat-value num">{value}</div>
      {sub && <div class="stat-sub">{sub}</div>}
    </div>
  );
}

export function StatRow({ children }: { children: ComponentChildren }) {
  return <div class="stat-row">{children}</div>;
}

export function RagPill({ rag, label }: { rag: 'green' | 'amber' | 'red' | null; label: string }) {
  if (!rag) return <span class="rag rag--none">{label}</span>;
  const word = rag === 'green' ? 'On track' : rag === 'amber' ? 'At risk' : 'Off track';
  return <span class={`rag rag--${rag}`}><span class="rag-dot" aria-hidden="true" />{word}<span class="rag-text">{label}</span></span>;
}

export function Explain({ children }: { children: ComponentChildren }) {
  return <div class="explain">{children}</div>;
}

export function Panel({ title, children, actions }: { title: string; children: ComponentChildren; actions?: ComponentChildren }) {
  return (
    <section class="panel">
      <header class="panel-head"><h3>{title}</h3>{actions}</header>
      <div class="panel-body">{children}</div>
    </section>
  );
}

/** Two-column tool layout: inputs left, results right. */
export function ToolLayout({ inputs, results, toolbar }: { inputs: ComponentChildren; results: ComponentChildren; toolbar: ComponentChildren }) {
  return (
    <div class="tool">
      <div class="tool-bar no-print">{toolbar}</div>
      <div class="tool-grid">
        <div class="tool-inputs" aria-label="Inputs and assumptions">{inputs}</div>
        <div class="tool-results" aria-live="polite" aria-label="Results">{results}</div>
      </div>
    </div>
  );
}

export interface ReportRow { section: string; label: string; value: string }

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const blob = new Blob(['﻿' + rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
}

/** Standard toolbar: reset, CSV export of inputs and results, print/PDF. */
export function Toolbar({ onReset, report, filename, extra }: { onReset: () => void; report: () => ReportRow[]; filename: string; extra?: ComponentChildren }) {
  return (
    <>
      <span class="tool-local">
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 1 1 8 0v2h1v8H3V7h1Zm2 0h4V5a2 2 0 1 0-4 0v2Z" fill="currentColor" /></svg>
        Runs in your browser. Nothing you enter is sent or stored.
      </span>
      <span class="tool-actions">
        {extra}
        <button type="button" class="btn btn--ghost btn--small" onClick={onReset}>Reset</button>
        <button type="button" class="btn btn--ghost btn--small" onClick={() => downloadCsv(`${filename}.csv`, [['Section', 'Item', 'Value'], ...report().map((r) => [r.section, r.label, r.value])])}>Export CSV</button>
        <button type="button" class="btn btn--ghost btn--small" onClick={() => window.print()}>Print or save PDF</button>
      </span>
    </>
  );
}

/** Print-only summary table, rendered at the top of the A4 report. */
export function PrintSummary({ rows }: { rows: ReportRow[] }) {
  const sections = [...new Set(rows.map((r) => r.section))];
  return (
    <div class="print-only print-summary">
      {sections.map((s) => (
        <table class="data-table">
          <caption>{s}</caption>
          <tbody>{rows.filter((r) => r.section === s).map((r) => <tr><th scope="row">{r.label}</th><td class="r">{r.value}</td></tr>)}</tbody>
        </table>
      ))}
    </div>
  );
}
