/**
 * Open Graph images: /og/{key}.png, 1200x630, generated at build time.
 * BaseLayout points og:image here via its `og` prop.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { ogCards, ogKeys, type OgKey } from '../../lib/og/cards';
import { renderOgPng } from '../../lib/og/render';

export const prerender = true;

export const getStaticPaths = (() => ogKeys.map((page) => ({ params: { page } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const key = params.page as OgKey;
  const card = ogCards[key];
  if (!card) return new Response('Not found', { status: 404 });
  const png = await renderOgPng(card);
  return new Response(png as BodyInit, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
