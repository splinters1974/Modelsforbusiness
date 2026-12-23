// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import baseLinks from './src/integrations/base-links.mjs';

// https://astro.build/config
export default defineConfig({
  // Defaults are for the live domain. The GitHub Pages workflow overrides them:
  // SITE_URL=https://splinters1974.github.io BASE_PATH=/Modelsforbusiness
  site: process.env.SITE_URL ?? 'https://modelsforbusiness.co.uk',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  integrations: [preact(), sitemap({ filter: (page) => !page.includes('/thank-you/') }), baseLinks()],
  build: { format: 'directory' },
  experimental: {
    // Generates a hash-based Content Security Policy for every page,
    // covering Astro's own island hydration scripts.
    // Hash-based CSP for every page: scripts and styles must be ours.
    // No inline style attributes are used anywhere, so none are needed.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
        "font-src 'self' data:",
        "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
      // Google Analytics 4 (gtag.js) is the only outside script
      scriptDirective: { resources: ["'self'", 'https://www.googletagmanager.com'] },
    },
  },
});
