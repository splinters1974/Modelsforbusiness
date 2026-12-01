# Adding a tool

Every tool follows the same five steps. Don't publish a tool until it meets the launch
checklist at the bottom (brief section 48).

1. **Calculation** — add pure functions to `src/lib/calc/<name>.ts`. No UI code. Document the
   formulas and timing conventions in a comment at the top.
2. **Tests** — add cases to `src/lib/calc/calc.test.ts` with expected values worked by hand
   (show the working in a comment). Run `npm test`.
3. **Component** — create `src/components/tools/<Name>.tsx` using the shared kit:
   `useToolState`, `NumberField`, `ToolLayout`, `Toolbar`, `Stat`, `Explain`, charts, and a
   `report()` function that feeds both CSV export and the printed report.
   Never use inline `style` attributes; the Content Security Policy blocks them in server-rendered
   HTML. Use classes, or SVG attributes for chart geometry.
4. **Register** — add the slug to `src/components/tools/ToolMount.astro` and `registry.ts`.
5. **Catalogue and content** — add the entry in `src/data/catalogue.ts` with `status: 'live'`,
   and its page content (title, description, intro, method, assumptions, FAQs) in
   `src/data/tool-content.ts`. The page, category listing, sitemap and structured data are
   generated automatically. The build fails if a live tool is missing its content or component.

## Launch checklist

- [ ] Clear business purpose and target user
- [ ] Calculations independently verified against worked examples
- [ ] Unit tests pass
- [ ] Sensible example values loaded; Reset returns to them
- [ ] Inputs validated; blank and zero handled
- [ ] Explanation of results and full methodology on the page
- [ ] Disclaimers and any "indicative" labels
- [ ] Checked at 390px and 1366px wide, and printed to A4
- [ ] Customise call to action present
- [ ] Specialist (tax, energy, financial) methodology reviewed by someone qualified
