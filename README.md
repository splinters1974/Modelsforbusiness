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

**Current: GitHub Pages preview.** `.github/workflows/deploy-pages.yml` runs the tests, builds the
site and publishes it on every push to `main`, at https://splinters1974.github.io/Modelsforbusiness/.
In the repo, Settings > Pages > Source must be **GitHub Actions** (not "Deploy from a branch").

The preview build sets `BASE_PATH=/Modelsforbusiness` so links work under the sub-path, and
`NOINDEX=true` so search engines don't index the preview. Links written in `.astro` and Markdown are
prefixed automatically after the build; links built in TypeScript must use `withBase()` from
`src/lib/paths.ts`.

Limits of GitHub Pages: the enquiry form (Netlify Forms) does not work, and the security headers in
`netlify.toml` are not applied (the per-page Content Security Policy still is).

**Later: Netlify on modelsforbusiness.co.uk.** Netlify builds with `netlify.toml` and the defaults
(base `/`, live domain, indexable). Enable form notifications to the enquiries mailbox after the first deploy.

## Updating statutory rates

Edit `src/lib/rates/uk.ts` each April (and after any Budget). Add a new year object, keep the old
ones, cite the sources, and update the expected values in the employee cost tests.

## Regenerating brand PNGs

```bash
node scripts/brand-png.mjs
```

## IndexNow

`netlify-plugins/indexnow/` runs after every successful production deploy and tells Bing and the other IndexNow search engines (not Google, which doesn't take part) which public pages are new, materially changed or removed. It reads the sitemap, skips noindex pages and pages whose canonical points elsewhere, and never re-sends unchanged pages. Failed sends retry on the next deploy. The result shows in the Netlify deploy log as "IndexNow: ...". Tests: `node --test netlify-plugins/indexnow/selftest.cjs`. The key file is `6dab469ae3172e848c4846643da28677.txt` at the site root; don't delete it.
