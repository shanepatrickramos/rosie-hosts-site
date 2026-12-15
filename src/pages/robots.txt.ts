import type { APIRoute } from 'astro';

// Built from `site` (SITE_URL in astro.config.mjs) so the Sitemap line always matches the canonical host.
// /styleguide and /book/thank-you are NOT disallowed: crawlers must fetch them to see their meta noindex.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site).href;
  const body = ['# #RosieHosts — robots.txt', '', 'User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${sitemap}`, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
