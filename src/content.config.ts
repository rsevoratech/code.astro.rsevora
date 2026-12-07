import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Services: one Markdown file per service in src/content/services/. The file name is the URL (/services/<name>/).
 * The body (Markdown) is shown as the "Overview" on the service page.
 */
const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    /** Order on the homepage and the services page. */
    order: z.number(),
    /** Icon name, see src/components/ServiceIcon.astro. */
    icon: z.enum(['code', 'building', 'phone', 'cart', 'cloud', 'chart', 'link', 'shield', 'server']),
    /** One or two sentences for cards. */
    summary: z.string(),
    /** Page headline, with the part in `accent` shown in red. */
    heading: z.string(),
    accent: z.string(),
    lede: z.string(),
    deliverables: z.array(z.string()).min(3),
    outcomes: z.array(z.object({ title: z.string(), text: z.string() })).min(2),
    examples: z.array(z.string()).min(2),
    technologies: z.array(z.string()).min(2),
  }),
});

/** Case studies: one Markdown file per project in src/content/work/. The body is the full story. */
const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    industry: z.string(),
    services: z.array(z.string()),
    summary: z.string(),
    /** Live site, if public. */
    url: z.url().optional(),
    challenge: z.string(),
    solution: z.string(),
    result: z.string(),
    technologies: z.array(z.string()),
    /** Which built-in preview to draw until a real screenshot is added. */
    preview: z.enum(['silverfox', 'goatd', 'generic']).default('generic'),
  }),
});

export const collections = { services, work };
