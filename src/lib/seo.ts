/**
 * JSON-LD helpers. Pass results to <BaseLayout jsonLd={...} />.
 * Rule: Review / AggregateRating only from REAL reviews (testimonials with placeholder: false).
 */
import { site } from './site';

export interface Crumb { name: string; path: string }

const SITE = () => import.meta.env.SITE ?? 'https://rosiehosts.com';
const abs = (path: string) => new URL(path, SITE()).toString();

export const ids = {
  business: () => abs('/#business'),
  person: () => abs('/#rose-gallo'),
};

/** Rose Gallo, the person behind the brand. */
export function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': ids.person(),
    name: site.person,
    alternateName: 'Rosie',
    jobTitle: 'Events host and emcee',
    knowsLanguage: ['en', 'fil'],
    url: abs('/about'),
    sameAs: [site.instagram, site.facebook],
    worksFor: { '@id': ids.business() },
  };
}

export interface RatingInput { ratingValue: number; reviewCount: number }

/** The business. Add `rating` ONLY when it is computed from real reviews. */
export function businessSchema(rating?: RatingInput) {
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'ProfessionalService'],
    '@id': ids.business(),
    name: `${site.name} by ${site.person}`,
    alternateName: site.hashtag,
    description: 'Bubbly, bilingual events host for weddings, debuts, birthdays and corporate events in the Philippines.',
    url: abs('/'),
    image: abs('/og/home.png'),
    logo: abs('/favicon-512.png'),
    founder: { '@id': ids.person() },
    areaServed: [...site.areas.map((name) => ({ '@type': 'Place', name })), { '@type': 'Country', name: 'Philippines' }],
    address: { '@type': 'PostalAddress', addressCountry: 'PH', addressRegion: 'Metro Manila' }, // {{TODO: confirm base city}}
    priceRange: '₱₱', // {{TODO: confirm}}
    sameAs: [site.instagram, site.facebook],
    knowsLanguage: ['en', 'fil'],
    ...(rating && rating.reviewCount > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.ratingValue, reviewCount: rating.reviewCount, bestRating: 5 } }
      : {}),
  };
}

/** One hosting service (per event type page). */
export function serviceSchema(opts: { name: string; serviceType: string; description: string; path: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: abs(opts.path),
    provider: { '@id': ids.business() },
    areaServed: site.areas.map((name) => ({ '@type': 'Place', name })),
    availableLanguage: ['English', 'Filipino'],
  };
}

/** FAQPage from question/answer pairs. `answer` may contain HTML. */
export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer },
    })),
  };
}

/** Real reviews only. */
export function reviewSchemas(reviews: { name: string; quote: string; rating: number }[]) {
  return reviews.map((r) => ({
    '@context': 'https://schema.org',
    '@type': 'Review',
    itemReviewed: { '@id': ids.business() },
    author: { '@type': 'Person', name: r.name },
    reviewBody: r.quote,
    reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
  }));
}

export function breadcrumbSchema(crumbs: Crumb[], base: URL) {
  const all = [{ name: 'Home', path: '/' }, ...crumbs];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: new URL(c.path, base).toString(),
    })),
  };
}
