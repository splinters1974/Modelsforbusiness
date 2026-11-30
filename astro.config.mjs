// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://modelsforbusiness.co.uk',
  trailingSlash: 'always',
  integrations: [preact(), sitemap({ filter: (page) => !page.includes('/thank-you/') })],
  build: { format: 'directory' },
  experimental: {
    // Generates a hash-based Content Security Policy for every page,
    // covering Astro's own island hydration scripts.
    // Hash-based CSP for every page: scripts and styles must be ours.
    // No inline style attributes are used anywhere, so none are needed.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
    },
  },
});
