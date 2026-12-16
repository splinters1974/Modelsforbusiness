# Stage 1: proposition, design direction and decisions for approval

## Decisions made (1 December 2026)

Following the competitor assessment (13 sites, report delivered separately):

| # | Decision | Outcome |
|---|---|---|
| 1 | Repositioning | **Approved.** Lead with commercial decision applications (flagship solutions). Bespoke work stays prominent; free calculators kept but shown as a small part of the site. |
| 2 | Pricing | **Approved.** £295 tier removed. Commercial Model Review £495 (credited within 60 days); focused tools from £1,250; spreadsheet transformation from £1,950; flagship applications from £3,500; Commercial Performance Hub from £4,500; multi-user applications quoted. Support £39 / £95 / £195 a month. To be tested on the first three clients. |
| 3 | Founder visibility | **Not at this stage.** Site stays anonymous; credibility rests on working demos and the review offer. |
| 4 | First flagships | **Approved.** Commission and Incentive Designer, then Quote Margin Guard. Both built as working demos. |
| 5 | mikemelling.com / methodandmeasure.co.uk | Awaiting confirmation of intended competitors. |

Consequences recorded here:
- Navigation: Solutions added first; "Business Tools" renamed "Free Tools"; Contact moved out of the top menu (the header button goes to it).
- Estimator weights revised to the new price structure (`src/lib/calc/estimate.ts`). The £6,000 base for a bespoke application is an estimator assumption only, not a published price.
- Generic tools from the original list of 20 (loan, pricing and discount, marketing ROI, energy cost, solar) are no longer planned.

---


This answers the ten items in section 52 of the brief. Stage 1 has been built on the
`stage-1-foundation` branch so the direction can be judged on a working site rather
than on paper. Nothing is deployed to production until the decisions in section 10 are made.

---

## 1. The business proposition

Models for Business sells **commercial judgement packaged as software**. The customer is
not buying a calculator; they are buying a decision they can trust (a price that protects
margin, a commission plan that pays for the right behaviour, a forecast that separates
won from hoped-for).

Three revenue streams, in order of how soon they can pay:

| Stream | Role | Realistic timing |
|---|---|---|
| Bespoke development (from £295 to £2,500+) | Core income in year one | First projects within months, if enquiries come |
| Hosting and support (£19 to £99/month) | Recurring base built project by project | Grows slowly with each client |
| Premium tools and subscriptions | Longer-term upside | Not before the free tools show real usage |

The free tools are the marketing engine: they earn search traffic, prove quality, and
create "customise this" conversations.

## 2. Competitive positioning

The space between Excel, off-the-shelf software and agency development is real. The fair
version of the brief's comparison table is on the site in prose (spreadsheet transformation
page) rather than as a table, because a table that scores yourself "Yes" on everything reads
as marketing. Honest observations:

- **Free calculator sites** (generic calculator portals, accounting software vendors' tools, banks)
  will outrank a new site on head terms like "break-even calculator" for a long time.
  Our angle is UK-specific, commercially framed tools with real explanation, aimed at long-tail
  and intent-rich searches ("price project from target margin", "commission accelerator calculator").
- **No-code builders** (calculator widget platforms, spreadsheet-to-app tools) are the real
  substitute for small bespoke jobs. Our defence is the commercial input, not the build.
- **Freelance developers** can build the same thing. The differentiator is that we know which
  numbers matter. That must come through in every proposal, not just the website.

## 3. Visual identity (built)

- **Direction:** "commercial ledger". Light, ruled hairlines instead of floating cards, square
  corners (3px), tabular numerals, section index labels (01, 02...). It should feel like a
  well-made management report, not a SaaS landing page.
- **Type:** Manrope (headings, numbers) and IBM Plex Sans (body), self-hosted, no Google Fonts call.
- **Colour:** the brief's palette as given. Red, amber and green are used only for data meaning,
  and RAG status always carries words ("On track", "At risk", "Off track").
- **Logo:** a circle (whole business) containing three ascending bars (performance) joined by a
  teal trend line with nodes (connected data, decisions). Files in `public/brand/`: SVG mark and
  wordmark (normal, reversed, mono) and transparent PNGs at 32, 180, 192, 512 and 1024px.
  **The wordmark SVG uses live text**; have it outlined in a design tool before print use.

## 4. Three homepage concepts

**A. "Working product" (built).** The hero is a live quotation tool that shows the margin vs
mark-up error in pounds. Proves capability in the first five seconds and is genuinely useful.

**B. "Problem-led".** Hero is a single question ("What's the spreadsheet you're worried
about?") with five problem tiles that route to the right tool or service. Stronger for
Journey B (business problem, no idea of solution); weaker proof.

**C. "Before and after".** The spreadsheet transformation comparison becomes the hero. Most
distinctive and aimed squarely at the strongest commercial proposition, but narrows the
first impression to one service.

Recommendation: keep **A**. If spreadsheet transformation turns out to drive most enquiries,
test **C** as the hero later. The before/after block is already a reusable component.

## 5. Sitemap (as built)

```
/                                   Home (all 11 sections)
/business-tools/                    Searchable, filterable library + "Find the right tool"
/business-tools/{category}/         Only categories with live tools are published (4 of 8)
/business-tools/{category}/{tool}/  10 tool pages
/bespoke-solutions/
/spreadsheet-transformation/
/pricing/                           Includes the project cost estimator (brief s.39)
/how-it-works/
/about/
/insights/  /insights/{slug}/       3 articles
/frequently-asked-questions/
/contact/   /thank-you/
/privacy-policy/ /terms-of-use/ /cookie-policy/ /accessibility/ /calculator-disclaimer/
```

**Change from the brief:** the procurement, energy, marketing and projects categories are
**not published** until they contain a live tool. Empty category pages would be thin content
and contradict "no unfinished functionality". They appear automatically once a tool is added.

## 6. Technical architecture

- **Astro 5 + TypeScript**, static output. Every page is plain HTML; tools hydrate as islands.
- **Preact** rather than React for the interactive parts: same component model, about a tenth
  of the size, which matters for page speed on 10+ tool pages.
- **No charting library.** Charts are small SVG components written for this site (bar, stacked
  bar, line, waterfall, bullet, tornado). Reason: consistent styling, accessible data tables
  on every chart, no large dependency, and they print crisply.
- **All calculations run in the browser.** Nothing is sent or stored. Sensitive values never
  go into URLs or analytics.
- **Content Security Policy:** hash-based, generated by Astro on every page. No inline style
  attributes are used anywhere (charts draw with SVG geometry instead), so the policy can stay strict.
- **Netlify** hosting, forms via Netlify Forms (no backend), security headers in `netlify.toml`.
- **No database, no accounts, no payments** at launch, as the brief instructs.

## 7. Reusable application framework

Every tool is built from the same parts, in `src/components/ui/`:

- `NumberField`: currency, percentage, integer and decimal input that never fights the
  user while typing, formats on blur, distinguishes blank from zero, validates min/max.
- `ToolLayout` / `Toolbar`: inputs left, results right, stacked on mobile; Reset, Export CSV,
  Print/PDF, and the "runs in your browser" notice.
- `Stat`, `RagPill`, `Explain`, `Panel`: consistent results presentation.
- Charts: every chart has a title, legend, tooltip and a "View data" table.
- `PrintSummary`: each tool supplies one list of report rows which drives the CSV export
  and the A4 printed report, so the two always match.
- Calculations live separately in `src/lib/calc/` as pure functions with unit tests.

Adding a tool: see `docs/ADDING-A-TOOL.md`. White-labelling later means swapping the
brand tokens in `global.css` and the logo component; the tools themselves don't change.

## 8. Prioritised roadmap

| Stage | Contents | Gate to proceed |
|---|---|---|
| **1 (this branch)** | Site, design system, 10 tools, estimator, tool finder, 3 articles, legal drafts | Your approval of direction and the decisions below |
| 2: Launch | Legal review, analytics, Search Console, real contact mailbox, Netlify production, keyword research to re-prioritise tool content | Pages reviewed, rates verified |
| 3: Prove demand | 4 to 6 more articles, Business Efficiency Calculator (s.40), Employee Bonus and Pricing/Discount tools, first case study once a real client agrees | Measurable search impressions and first enquiries |
| 4: First flagship | Commission and Incentive Designer or Project Pricing and Profitability Tool, chosen by usage data | 3 paying customers (s.51) |
| 5: Platform | Accounts, saved models, Supabase, Stripe, white-label config | Customers asking to save and share work, and a defined subscription offer |

## 9. Material risks and omissions

1. **The main brief was cut off.** It ends mid-way through section 24 ("Secure...") and the
   supplement starts at section 36, so sections 24 (remainder) to 35 were never provided. If those
   contain requirements, they are not in this build.
2. **Employment conflict.** You are currently a full-time director elsewhere. Check your employment
   contract for outside-business, conflict-of-interest and IP clauses before launch, and keep all tools
   independent of any employer's methods, data and branding (energy tools especially).
3. **Pricing economics.** £295 for a "simple calculator" is under £50/hour once scoping, calls,
   revisions and testing are counted. It works as a door-opener, not as a business. Track real hours
   on the first five jobs before committing to the published prices.
4. **SEO expectations.** Head terms are owned by large sites. Expect months, not weeks, and expect
   long-tail UK terms to deliver first. The target terms in the brief have not been checked against real
   search volume data; that needs a keyword tool.
5. **Legal pages are drafts** with placeholders (entity, address, ICO registration, retention period).
   You will need to pay the ICO data protection fee if you process enquiry data.
6. **Support plan inclusions** are proposals. Response times, notice periods and what "maintenance"
   covers must be written into an agreement before anyone pays.
7. **Netlify Forms** has usage limits on the free plan (check the current allowance) and processes data in the US.
   Fine for launch; review if volumes grow.
8. **Statutory rates** (employer NI, pensions) need checking every April and after each Budget.
   They are in one versioned file, `src/lib/rates/uk.ts`, with sources.
9. **Accessibility** has been built in (labels, data tables for charts, keyboard use, no colour-only
   meaning) but not independently audited.
10. **Testing:** calculations have unit tests. Browser (end-to-end) tests are not yet in the repo; they
    were run manually for this stage and should be automated in stage 2.

## 10. Decisions needed from you

| # | Decision | Recommendation |
|---|---|---|
| 1 | Approve the visual direction and logo concept | Approve, then have the wordmark outlined |
| 2 | Legal entity, address, company number, VAT status | Needed for legal pages and invoices |
| 3 | Confirm published prices after the risk in 9.3 | Keep, but label as "from" and review after 5 jobs |
| 4 | Define support plan inclusions and response targets | Write a one-page service schedule |
| 5 | Analytics | Plausible or Fathom (cookieless, UK GDPR-friendly, no banner) |
| 6 | Approve the cost estimator weights (`src/lib/calc/estimate.ts`) | Adjust after first real quotes |
| 7 | Publish only categories with live tools | Yes (as built) |
| 8 | Contact mailbox `enquiries@modelsforbusiness.co.uk` and Netlify form notifications | Set up before launch |
| 9 | Merge `stage-1-foundation` into `main` (triggers Netlify deploy if connected) | Only after 2, 5 and 8 |
| 10 | Provide brief sections 24 to 35 if they exist | Needed before stage 2 scoping |

## Colour system (December 2026)

Lattice was used as a reference for *how* colour is used, not which colours. The principles taken: soft colour fields behind product screenshots, one colour family per subject area, and alternating tinted bands so long pages have rhythm. Lattice's own palette, shapes and illustrations were not copied.

- Six tint families sit around the navy and teal: mint, sky, sand, clay, sage, slate (`global.css`). Each has a 50 (field), 100 (shape) and 600 (text and rules, 4.5:1 or better on its 50).
- Each tool category has a tone (`catalogue.ts`): Sales and commercial = mint, Finance = sky, Business performance = sand, People = clay, Projects = sage, Procurement = slate. Cards, chips, tool page headers and the method band follow it.
- Each built example has its own tone (`examples.ts`).
- Red, amber and green stay reserved for data status. Navy and teal stay the brand and button colours.

## Copy and search pass (December 2026)

- Voice: "we", plain and warm, contractions allowed. No slogans built on "X, not Y", no stock phrases ("solution", "whether you", "robust").
- "Bespoke" kept in headings and navigation for UK feel; "custom" used in body copy, titles and FAQs for search reach.
- Search priority is buyers: bespoke, spreadsheet, review, pricing and solution pages carry Service and FAQPage schema and open with a direct answer (what it is, who it's for, starting price).
- Each free tool has a "How do I calculate..." FAQ with a worked example, for answer engines.
- public/llms.txt lists tools, services and prices. **Update it when prices change.**

## Guides (December 2026)

- Insights renamed to Guides (/guides/). /insights/* redirects with a 301 in netlify.toml.
- Every guide has a short answer (frontmatter `answer`), a worked example, FAQs (FAQPage schema), a related free tool and a related paid service.
- Topics and colours are set in src/content.config.ts. A topic appears on /guides/ once it has a guide.
- Written from general commercial experience. No employers, real schemes or client case studies are named.
- The pricing guide ("How much does a custom business calculator cost?") quotes prices by hand. **Update it when prices change**, along with public/llms.txt.

## Commercial growth brief, Phase 1 (16 December 2026)

Decisions from the owner, taken one by one before building:

- **Analytics: none for now.** Enquiries are counted by Netlify Forms and search by Search Console. Key buttons carry `data-track` attributes (`call-request`, `next-step`, `flagship-demo`, `customise`, `enquiry-submit`) so a cookieless tool can be added later without touching templates.
- **Discovery calls: no booking tool.** Visitors choose "Request a free 20-minute call" on the enquiry form and we reply by email to agree a time. The site promises a reply within one working day; keep that promise or remove the line.
- **Anonymity: kept.** The site says "we" and describes the experience without a name. The owner introduces himself in the email reply.
- **Support plans:** Hosted £39 (no hours), Supported £95 (1 hour a month), Managed £195 (2 hours a month plus a quarterly 45-minute review). Unused hours do not carry over. Extra work £85 an hour in 30-minute blocks, quoted first; over 4 hours quoted separately. Minimum term 3 months, then monthly with 1 month's notice. These must be written into the service schedule before the first plan is sold.
- **Builds include two rounds of changes** within the agreed scope (new, proposed by Claude to meet the brief's "no unlimited revisions" requirement; confirm with the owner).
- **Sector pages: all three** (construction and engineering, facilities management, manufacturing), in Phase 2. Owner to check his employment contract's outside-interests clause.
- **Legacy URLs:** three `/business-tools/pricing-profitability/` tool URLs redirect to their current pages. `/case-studies/` returns 410 Gone until genuine case studies exist.
- **Calculator calls to action** come from `src/data/next-steps.ts`, one per tool, pointing at the product that continues what the visitor has just done. The build fails if a live tool has no entry.
