/** @jsxImportSource preact */
import { withBase } from '../lib/paths';
import { useMemo, useState } from 'preact/hooks';

export interface LibraryItem {
  slug: string;
  name: string;
  summary: string;
  url: string;
  category: string;
  categoryName: string;
  tone: string;
  type: string;
  access: string;
  rank: number;
  keywords: string[];
}

/**
 * Server-rendered by Astro, so the full list is in the static HTML for search
 * engines and no-JS visitors. Once hydrated it adds search, filters and sort.
 */
export default function ToolLibrary({ items, categories }: { items: LibraryItem[]; categories: { id: string; name: string; tone?: string }[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState<'popular' | 'az'>('popular');
  const types = [...new Set(items.map((i) => i.type))].sort();

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items
      .filter((i) => cat === 'all' || i.category === cat)
      .filter((i) => type === 'all' || i.type === type)
      .filter((i) => !term || [i.name, i.summary, i.categoryName, ...i.keywords].join(' ').toLowerCase().includes(term))
      .sort((a, b) => (sort === 'az' ? a.name.localeCompare(b.name) : a.rank - b.rank));
  }, [q, cat, type, sort, items]);

  return (
    <div class="lib">
      <div class="lib-controls" role="search">
        <div class="nf lib-search">
          <label class="nf-label" for="lib-q">Search tools</label>
          <input id="lib-q" class="nf-select" type="search" placeholder="e.g. margin, commission, NPV" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
        </div>
        <div class="nf">
          <label class="nf-label" for="lib-type">Type</label>
          <select id="lib-type" class="nf-select" value={type} onChange={(e) => setType((e.target as HTMLSelectElement).value)}>
            <option value="all">All types</option>
            {types.map((t) => <option value={t}>{t}</option>)}
          </select>
        </div>
        <div class="nf">
          <label class="nf-label" for="lib-sort">Sort by</label>
          <select id="lib-sort" class="nf-select" value={sort} onChange={(e) => setSort((e.target as HTMLSelectElement).value as 'popular' | 'az')}>
            <option value="popular">Most used</option>
            <option value="az">A to Z</option>
          </select>
        </div>
      </div>
      <div class="lib-chips" role="group" aria-label="Filter by category">
        {[{ id: 'all', name: 'All' }, ...categories].map((c) => (
          <button type="button" class={`chip ${'tone' in c && c.tone ? `tone-${c.tone}` : ''} ${cat === c.id ? 'is-on' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>
        ))}
      </div>
      <p class="lib-count" role="status">{shown.length} tool{shown.length === 1 ? '' : 's'}</p>
      {shown.length === 0 ? (
        <div class="note">No tools match that search. <a href={withBase('/contact/')}>Tell us what you're looking for</a>: if it's useful to others, we may build it.</div>
      ) : (
        <ul class="lib-list">
          {shown.map((i) => (
            <li class={`tone-${i.tone}`}>
              <a href={withBase(i.url)} class="lib-item">
                <span class="lib-name">{i.name}</span>
                <span class="lib-sum">{i.summary}</span>
                <span class="lib-meta"><span class="tag tag--free">{i.access === 'free' ? 'Free' : 'Premium'}</span> {i.type} · <span class="lib-cat">{i.categoryName}</span></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
