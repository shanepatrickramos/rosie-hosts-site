/**
 * Content collections: everything Rosie edits lives in src/content as Markdown.
 * Each file's frontmatter is validated here, so a typo fails the build instead of the page.
 * Image paths are relative to the Markdown file and are optimised automatically.
 */
import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const eventTypes = ['wedding', 'debut', 'birthday', 'corporate'] as const;
const eventType = z.enum(eventTypes);

const events = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z.object({
      type: eventType,
      order: z.number(),
      title: z.string(), // "Weddings"
      cardLabel: z.string(), // sticker on the card
      promise: z.string(), // one-line promise on the home card
      image: image(),
      imageAlt: z.string(),
      imagePosition: z.string().default('center 25%'),
      // Event page (Phase 3)
      heroLabel: z.string().optional(), // "WEDDING · TAGAYTAY"
      headline: z.string().optional(),
      headlineAccent: z.string().optional(),
      intro: z.string().optional(),
      whatIDo: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
      timeline: z.array(z.object({ time: z.string(), title: z.string(), text: z.string().optional() })).default([]),
      reel: reference('reels').optional(),
      package: reference('packages').optional(),
      seoTitle: z.string().optional(),
      seoDescription: z.string().optional(),
    }),
});

const packages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/packages' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    tagline: z.string(),
    hours: z.string(),
    priceFrom: z.string(), // "₱{{TODO}}" until confirmed
    inclusions: z.array(z.string()),
    variant: z.enum(['default', 'featured', 'gold']).default('default'),
    badge: z.string().optional(),
  }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/testimonials' }),
  schema: z.object({
    order: z.number().default(99),
    quote: z.string(),
    name: z.string(),
    eventType: eventType,
    eventLabel: z.string(), // "Wedding · Tagaytay"
    rating: z.number().min(1).max(5).default(5),
    featured: z.boolean().default(false),
    /**
     * Draft sample copy. Placeholders never feed Review schema. Fails safe: a file without the flag
     * is treated as a placeholder. Set `placeholder: false` only once it's a real, confirmed review.
     */
    placeholder: z.boolean().default(true),
  }),
});

const reels = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/reels' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().default(99),
      title: z.string(),
      eventType: eventType,
      label: z.string(),
      poster: image(),
      posterAlt: z.string(),
      posterPosition: z.string().default('center 20%'),
      /** .mp4 URL (kind: video) or an embed URL (kind: embed). Leave out until the reel is ready. */
      src: z.string().optional(),
      kind: z.enum(['video', 'embed']).default('video'),
      featured: z.boolean().default(false),
    }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/gallery' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().default(99),
      image: image(),
      alt: z.string(),
      /** moment → people → sign-off */
      caption: z.string(),
      eventType: eventType,
      /** show on the home page #RosieHosts wall */
      wall: z.boolean().default(false),
      credit: z.string().optional(), // "@guesthandle"
      /** gallery crop shape (tablet up; phones get a taller crop) */
      ratio: z.enum(['1/1', '4/5', '3/4', '2/3']).optional(),
      /** CSS object-position: which part of the photo stays in view */
      position: z.string().default('center 30%'),
      /** short caption under the photo in the home hero's closing grid (default: the file name) */
      heroTitle: z.string().optional(),
    }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/faqs' }),
  schema: z.object({
    order: z.number().default(99),
    question: z.string(),
    group: z.enum(['Booking', 'Pricing', 'On the day', 'Travel']),
    /** also show on these event pages */
    events: z.array(eventType).default([]),
  }),
});

export const collections = { events, packages, testimonials, reels, gallery, faqs };
