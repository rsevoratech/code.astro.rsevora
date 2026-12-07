import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

/** Pages listed for search engines. Utility pages (thank-you, 404) are noindex and left out. */
export const GET: APIRoute = async ({ site }) => {
  const services = await getCollection('services');
  const work = await getCollection('work');
  const paths = [
    '/',
    '/services/',
    ...services.map((entry) => `/services/${entry.id}/`),
    '/work/',
    ...work.map((entry) => `/work/${entry.id}/`),
    '/technology/',
    '/contact/',
    '/privacy/',
  ];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
