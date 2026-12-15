// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// {{TODO: confirm the production domain}} — also set SITE_URL in Vercel.
const site = process.env.SITE_URL ?? 'https://rosiehosts.com';

export default defineConfig({
  site,
  output: 'static',
  build: { inlineStylesheets: 'always' }, // one less render-blocking request on mobile // pages are prerendered; /api/* opts out with `prerender = false`
  adapter: vercel(),
  integrations: [
    react(), // only for src/components/ui/*.tsx islands (the home hero)
    sitemap({
      filter: (page) => !/\/(styleguide|book\/thank-you|api)\b/.test(page),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
