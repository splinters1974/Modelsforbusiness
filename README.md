# Models for Business

Practical tools. Better business decisions.

Website and free business tools platform for **modelsforbusiness.co.uk**.

## Quick start

Requires Node.js 22 (current LTS).

```bash
npm install
npm run dev       # http://localhost:4321
npm test          # calculation unit tests
npm run build     # type-check and build static site to dist/
npm run preview   # serve the built site
```

## Structure

```
src/
  data/            site settings, prices, tool catalogue, tool page content
  lib/calc/        calculation engine (pure functions + tests)
  lib/rates/       UK statutory rates, versioned by tax year with sources
  components/ui/   shared tool kit: inputs, charts, results, toolbar
  components/tools/ one component per tool
  pages/           routes (tool and category pages are generated from the catalogue)
  content/insights/ articles (Markdown)
  styles/          design system (global.css) and tool styles (tools.css)
public/brand/      logo files (SVG and PNG)
docs/              decisions, architecture notes, how to add a tool
```

## Key documents

- `docs/DECISIONS.md` — proposition, design direction, roadmap, risks and decisions needing approval
- `docs/ADDING-A-TOOL.md` — the process and launch checklist for new tools

## Deployment

Netlify builds from the repository using `netlify.toml` (`npm run build`, publish `dist`).
Security headers are set there; the Content Security Policy is generated per page by Astro.
The enquiry form uses Netlify Forms: enable form notifications to the enquiries mailbox in the
Netlify dashboard after the first deploy.

## Updating statutory rates

Edit `src/lib/rates/uk.ts` each April (and after any Budget). Add a new year object, keep the old
ones, cite the sources, and update the expected values in the employee cost tests.

## Regenerating brand PNGs

```bash
node scripts/brand-png.mjs
```
