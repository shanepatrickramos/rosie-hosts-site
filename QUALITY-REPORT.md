# Quality report

Final pass on the Rosie Hosts site, run against the production build (`npm run build`, served compressed, the way Vercel serves it). Date: 15 December 2026.

## Build
- `npm run build` (`astro check` + `astro build`): 0 errors, 0 warnings, 0 hints across 57 files.
- 16 pages, 13 Open Graph images (1200×630), `sitemap-index.xml`, `robots.txt`, one serverless function (`/api/inquiry`).

## Lighthouse, mobile (Lighthouse 12, simulated throttling)

| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 97 | 100 | 100 | 100 | 2.6 s | 0 | 20 ms |
| `/events/` | 99 | 100 | 100 | 100 | 2.2 s | 0 | 0 |
| `/events/weddings/` | 99 | 100 | 100 | 100 | 2.2 s | 0 | 0 |
| `/events/debuts/` | 99 | 100 | 100 | 100 | 2.1 s | 0 | 0 |
| `/events/birthdays/` | 99 | 100 | 100 | 100 | 2.2 s | 0 | 0 |
| `/events/corporate/` | 97 | 100 | 100 | 100 | 2.5 s | 0 | 0 |
| `/packages/` | 99 | 100 | 100 | 100 | 2.0 s | 0 | 0 |
| `/gallery/` | 99 | 100 | 100 | 100 | 2.0 s | 0 | 0 |
| `/about/` | 99 | 100 | 100 | 100 | 2.0 s | 0 | 0 |
| `/reviews/` | 99 | 100 | 100 | 100 | 2.0 s | 0 | 0 |
| `/faq/` | 99 | 100 | 100 | 100 | 2.0 s | 0 | 0 |
| `/book/` | 99 | 100 | 100 | 100 | 2.0 s | 0 | 40 ms |
| `/privacy/` | 99 | 100 | 100 | 100 | 1.8 s | 0 | 0 |
| `/book/thank-you/` (noindex) | 99 | 100 | 100 | 66* | 2.0 s | 0 | 0 |
| `/styleguide/` (noindex) | 99 | 100 | 100 | 66* | 1.9 s | 0 | 0 |

\* The only failing SEO audit is `is-crawlable`: both pages are `noindex` on purpose.

Targets were Performance ≥ 95, Accessibility 100, Best Practices ≥ 95, SEO 100. Every indexable page meets them.

## Responsive
- Widths 360, 390, 768, 1024 and 1440: horizontal overflow 0 on every page; no broken images; CLS 0.
- Console: no errors on any page (the 404 page logs its own expected 404 status only).
- Full-page screenshots at 390 and 1440 reviewed for every page.

## Accessibility (WCAG 2.2 AA)
- axe-core: no violations on any page at 390 or 1440 after the fixes.
- Keyboard: skip link lands on `main`; mobile menu opens, closes on Esc and returns focus; lightbox opens from the keyboard, arrows move, Esc closes and focus returns to the trigger; accordions, gallery and reviews filter chips (`aria-pressed`, live count), testimonial carousel (arrows, pause; autoplay stays paused while focused) all work.
- Booking form by keyboard: radio cards, date, flexible-date switch, selects; errors are announced in an `aria-live` summary and focus moves to the first invalid field; moving to the next step focuses its heading; submit keeps focus on the button.
- Tap targets: every control in `main` is at least 44 px (inline text links are covered by the WCAG 2.5.8 exception; hidden radios sit behind 44 px+ card labels).
- One `h1` per page, logical heading order, landmarks on every page, alt text on every photo, `prefers-reduced-motion` respected (no reveal or sticker animation when reduced motion is on).
- Contrast: every text/ground pair on the styleguide contrast table passes AA; small rose text uses `rose-600`, label pills are `rose-600` fills, form field borders meet 3:1.

## SEO and structured data
- Unique `<title>` (≤ 60 characters) and meta description (≤ 160) on every page, targeting local intent (wedding host Tagaytay, debut host Cavite, corporate emcee Manila, Taglish emcee).
- Canonical and `og:url` on indexable pages; `noindex` on `/styleguide`, `/book/thank-you`, 404 and the no-JS `/book/fix` page. All internal links and canonicals use the trailing-slash form.
- JSON-LD: LocalBusiness/ProfessionalService + Person on the home page; Service + BreadcrumbList (+ FAQPage) on event pages; FAQPage on `/faq`; ContactPage on `/book`; BreadcrumbList on inner pages. Review and AggregateRating markup only renders from testimonials with `placeholder: false`, so none renders today.
- Sitemap lists every indexable page and excludes styleguide, thank-you, fix, api and og images. `robots.txt` is generated from `SITE_URL`.
- No internal 404s in a crawl from `/`; every in-page anchor resolves.

## Booking flow (`/book` → `/api/inquiry`)
- Tested: prefill via `?event=` and `?package=`; sessionStorage save/restore across reloads and clearing on success; every validation path (missing event type, past date, flexible-date toggle makes the date optional, PH mobile formats accepted and normalised to `+639XXXXXXXXX`, invalid email); Back/Next; progress text; submit busy state; redirect to `/book/thank-you/`; double-submit prevention; network-failure message with the Messenger fallback; no-JS fallback (all fieldsets shown, plain form post, 303 redirect or branded fix page).
- Server: validation mirrors the client, honeypot handled (ignored by password managers, logged without personal details), 8 s webhook timeout, body-size and content-type checks, no secret leakage. If the CRM webhook fails, the lead goes by backup email (Resend); if that fails too, the visitor is told and pointed to Messenger, so no lead is silently lost.
- `track()` events fire: `cta_check_date`, `inquiry_step`, `inquiry_submit`, `messenger_click`, `reel_play`.

## Brand audit
- No raw hex outside `src/styles/tokens.css`; no blurred shadows (hard offset edges only); spacing and radius only from the token scale.
- One rose primary CTA per screen: the header pill and the mobile sticky bar switch to an outline while another rose CTA is in view; the sign-off CTA is off on pages that end on their own CTA.
- Gold only on the VIP package; accent italics 1–2 words per headline; sentence-case headlines and buttons; `#RosieHosts` always in that casing; every page ends on the sticker.
- Voice: first person throughout ("we/our" appears only inside clients' own quotes), no emoji, no corporate filler. Every unconfirmed fact is `{{TODO: ...}}` and listed in `CONTENT-TODO.md`.

## Known limitations (content, not code)
- Only three photos exist, so the same shots repeat across heroes, cards, reel covers and the gallery.
- All eight testimonials are sample copy flagged `placeholder: true`; they show a visible "sample review" marker on the home page and event pages, and the `/reviews` grid shows an empty state until real ones are added.
- Reels have cover photos but no video sources yet; the hero photo shows a client's brand on the backdrop.
- Prices, hours, deposit and policies are `{{TODO}}` until Rosie confirms them. See `CONTENT-TODO.md`.
