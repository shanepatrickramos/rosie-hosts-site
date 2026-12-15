/**
 * Build-time Open Graph card renderer: satori (layout to SVG) + resvg (SVG to PNG).
 * Runs only inside the prerendered endpoint src/pages/og/[page].png.ts, so the
 * fonts and logo are read straight from disk (static .woff files, since satori
 * does not read woff2 or variable fonts).
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import tokens from '../../styles/tokens.json';
import type { OgCard } from './cards';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** Brand colors, read from the kit tokens (never invented here). */
function token(name: string): string {
  const t = tokens.color.tokens.find((c) => c.name === name);
  if (!t || !t.value.startsWith('#')) throw new Error(`OG: missing color token "${name}"`);
  return t.value;
}
const color = {
  rose: token('rosie-rose'),
  ink: token('berry-ink'),
  white: token('white'),
  rose600: token('rose-600'),
  rose800: token('rose-800'),
};

const root = process.cwd();
const fontFile = (pkg: string, file: string) => join(root, 'node_modules', '@fontsource', pkg, 'files', file);

interface Assets {
  fonts: { name: string; data: Buffer; weight: 700 | 800; style: 'normal' }[];
  logo: { src: string; width: number; height: number };
}
let assets: Promise<Assets> | undefined;

function loadAssets(): Promise<Assets> {
  assets ??= (async () => {
    const [fredoka, bricolage, logo] = await Promise.all([
      readFile(fontFile('fredoka', 'fredoka-latin-700-normal.woff')),
      readFile(fontFile('bricolage-grotesque', 'bricolage-grotesque-latin-700-normal.woff')),
      readFile(join(root, 'src/assets/logos/rosiehosts-logo-on-rose.png')),
    ]);
    // PNG IHDR: width/height are big-endian u32 at bytes 16 and 20.
    const w = logo.readUInt32BE(16);
    const h = logo.readUInt32BE(20);
    return {
      fonts: [
        { name: 'Fredoka', data: fredoka, weight: 700, style: 'normal' },
        { name: 'Bricolage Grotesque', data: bricolage, weight: 700, style: 'normal' },
      ],
      logo: { src: `data:image/png;base64,${logo.toString('base64')}`, width: w, height: h },
    };
  })();
  return assets;
}

// Minimal hyperscript for satori's React-like element tree (no JSX in .ts).
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

const MARGIN = 64;
const LOGO_WIDTH = 288;

function card(data: OgCard, logo: Assets['logo']): Node {
  const logoHeight = Math.round((LOGO_WIDTH * logo.height) / logo.width);
  // One element per word so mixed-color runs wrap naturally.
  const words = data.headline.flatMap((run) => [
    ...(run.br ? [{ w: '', ink: false, br: true }] : []),
    ...run.text.split(/\s+/).filter(Boolean).map((w) => ({ w, ink: !!run.ink, br: false })),
  ]);
  // Size by the longest forced line, so short two-liners get the big poster treatment.
  const lines = data.headline.reduce<string[]>((acc, r) => {
    if (r.br || acc.length === 0) acc.push(r.text);
    else acc[acc.length - 1] += ` ${r.text}`;
    return acc;
  }, []);
  const longest = Math.max(...lines.map((l) => l.length));
  // Fredoka Bold averages ~0.58em per character: fit the longest line in the 1072px measure.
  const fit = Math.floor((OG_WIDTH - MARGIN * 2) / (longest * 0.58) / 4) * 4;
  const fontSize = Math.max(72, Math.min(120, fit));

  return h(
    'div',
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      boxSizing: 'border-box', // satori defaults to content-box: keep the card exactly 1200x630
      padding: MARGIN,
      backgroundColor: color.rose,
      fontFamily: 'Bricolage Grotesque',
    },
    [
      h('div', { display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }, [
        h(
          'div',
          {
            display: 'flex',
            backgroundColor: color.white,
            color: color.rose600,
            borderRadius: 999,
            padding: '12px 24px',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            boxShadow: `0 4px 0 ${color.rose800}`,
          },
          data.label.toUpperCase(),
        ),
        h(
          'div',
          {
            display: 'flex',
            flexWrap: 'wrap',
            marginTop: 32,
            maxWidth: OG_WIDTH - MARGIN * 2,
            fontFamily: 'Fredoka',
            fontWeight: 700,
            fontSize,
            lineHeight: 1.02,
            letterSpacing: '-0.01em',
          },
          words.map(({ w, ink, br }) =>
            br
              ? h('div', { flexBasis: '100%', height: 0 }) // forced line break
              : h('span', { color: ink ? color.ink : color.white, marginRight: fontSize * 0.24 }, w),
          ),
        ),
      ]),
      // Footer pinned to the 64px margins so headline wrapping can never push it off the card.
      h('div', {
        position: 'absolute',
        left: MARGIN,
        right: MARGIN,
        bottom: MARGIN,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }, [
        h('img', { width: LOGO_WIDTH, height: logoHeight }, undefined, {
          src: logo.src,
          width: LOGO_WIDTH,
          height: logoHeight,
        }),
        h(
          'div',
          { display: 'flex', color: color.white, fontSize: 28, fontWeight: 700 },
          '@rosiehostsbyrosegallo',
        ),
      ]),
    ],
  );
}

/** Render one card to a 1200x630 PNG. */
export async function renderOgPng(data: OgCard): Promise<Uint8Array> {
  const { fonts, logo } = await loadAssets();
  // satori's types expect a ReactNode; our plain element tree matches its runtime shape.
  const svg = await satori(card(data, logo) as unknown as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH }, font: { loadSystemFonts: false } })
    .render()
    .asPng();
  return new Uint8Array(png);
}
