import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** Topics drive the colour of each guide card and the filters on /guides/. */
export const guideTopics = {
  Commission: 'mint',
  Pricing: 'sand',
  'Buying a tool': 'sage',
  Spreadsheets: 'slate',
  'People costs': 'clay',
  Forecasting: 'sky',
} as const;

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    /** Optional page title for search results, when it should differ from the on-page headline. */
    seoTitle: z.string().optional(),
    description: z.string(),
    /** One or two sentences that answer the question in the title. Shown first and used by answer engines. */
    answer: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.enum(Object.keys(guideTopics) as [keyof typeof guideTopics, ...(keyof typeof guideTopics)[]]),
    featured: z.boolean().optional(),
    relatedTool: z.string().optional(),
    relatedService: z.object({ label: z.string(), href: z.string(), text: z.string() }).optional(),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  }),
});

export const collections = { guides };
