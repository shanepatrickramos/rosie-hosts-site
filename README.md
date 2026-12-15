# Rosie Hosts website

The website for **Rosie Hosts by Rose Gallo** (#RosieHosts, @rosiehostsbyrosegallo).
Built with Astro 5, TypeScript and Tailwind CSS v4, hosted on Vercel.

- Brand kit (source of truth): `Rosie Hosts/`
- Brand and voice rules for anyone editing: `CLAUDE.md`
- Facts still to confirm: `CONTENT-TODO.md`
- Every color, font and component on one page: `/styleguide` (hidden from search engines)

---

## 1. Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:4321. Changes appear as you save.

Before you deploy, check that everything still builds (this also catches typos in content files):

```bash
npm run build
```

---

## 2. Edit content (no code needed)

All the words and photos Rosie is likely to change live in **`src/content/`** as Markdown files.
Each file has a block of settings at the top between `---` lines (called frontmatter) and, for some, text below it.

| Folder | What it controls | Shows up on |
| --- | --- | --- |
| `src/content/events/` | One file per event type: card text, hero, "what I do", sample program, linked reel and package | Home, `/events`, `/events/weddings` etc. |
| `src/content/packages/` | Package name, tagline, hours, starting price, inclusions | Home, `/packages`, event pages |
| `src/content/testimonials/` | Client reviews | Home carousel, `/reviews`, event pages |
| `src/content/reels/` | Reel title, cover photo and video link | Home, `/gallery`, event pages, thank-you page |
| `src/content/gallery/` | Photos with captions | `/gallery`, home #RosieHosts wall |
| `src/content/faqs/` | Questions (title) and answers (text below the `---`) | `/faq`, event pages, packages |

Site-wide facts (social links, email, phone, service areas, the trust-strip numbers) are in **`src/lib/site.ts`**.
Package add-ons, the comparison table and booking terms are in **`src/data/packages-extras.ts`**.

**Rules that keep the build happy**
- Keep the setting names exactly as they are (`title:`, `order:` …). Only change the values.
- If a value contains `#` or `:` (like `#RosieHosts`), wrap it in double quotes: `tagline: "The full #RosieHosts night."`
- `order:` decides the order things appear in (1 comes first).
- `eventType:` must be one of `wedding`, `debut`, `birthday`, `corporate`.
- Run `npm run build`. If a file has a mistake, the error names the file and the setting.

### Add a real review
1. Copy any file in `src/content/testimonials/` and rename it, e.g. `bea-debut.md`.
2. Fill in `quote`, `name`, `eventType`, `eventLabel` (e.g. `Debut · Cavite`) and `rating`.
3. Set `placeholder: false`. Only reviews with `placeholder: false` count towards the star rating Google sees.
4. Delete the sample files (`sample-*.md`) once you have enough real ones.

### Add a FAQ
Create a file in `src/content/faqs/` with `question`, `group` (`Booking`, `Pricing`, `On the day` or `Travel`), `order`, and optionally `events: [debut]` to also show it on the debut page. Write the answer below the second `---`.

---

## 3. Swap photos

1. Put the new photo in `src/assets/photos/` (JPG or PNG, at least 1600px on the long side, warm and candid, no black & white).
2. In the content file, change the image setting to the new file name, e.g.
   `image: ../../assets/photos/bea-debut-roses.jpg`
3. Update the `alt` / `imageAlt` text: describe what's happening, e.g. "Rosie cheering as Bea dances with her dad".
4. If a face gets cut off, adjust `imagePosition` / `posterPosition`: `center 20%` shows more of the top, `center 50%` the middle.

Photos are resized and converted to AVIF/WebP automatically. Never put text on a face; the site puts text on a dark fade at the bottom.
The homepage hero photo is set in `src/pages/index.astro` (`heroPhoto`). The About and Meet Rosie photos are imported at the top of their pages.

---

## 4. Add a reel

Each file in `src/content/reels/` is one reel card. Reels never autoplay; they open in a viewer when tapped.

```yaml
---
order: 1
title: Bea's debut highlights
eventType: debut
label: Debut
poster: ../../assets/photos/bea-debut-cover.jpg   # 9:16 cover photo
posterAlt: Rosie hosting Bea's 18 roses
featured: true                                      # show on the home page
kind: video                                         # or: embed
src: /reels/bea-debut.mp4                           # see below
---
```

- **Video file:** put the `.mp4` (H.264, 1080×1920, under ~15 MB) in `public/reels/` and set `src: /reels/<name>.mp4`, `kind: video`.
- **Instagram / Facebook / YouTube:** set `kind: embed` and `src:` to the embed URL (e.g. `https://www.instagram.com/reel/<ID>/embed`).
- **No `src` yet:** the cover opens as a photo, so the slot still works.

---

## 5. The booking form ("Check my date")

The form on `/book` sends inquiries to `/api/inquiry`, which forwards them to a **GoHighLevel inbound webhook**.

1. In GoHighLevel: Automation → Workflows → new workflow → trigger **Inbound Webhook** → copy the webhook URL.
2. In Vercel: Project → Settings → Environment Variables → add `GHL_WEBHOOK_URL` with that URL (Production and Preview) → redeploy.
3. Submit a test inquiry, then map the fields in GoHighLevel (first_name, last_name, phone, email, event_type, event_date, …).

Without `GHL_WEBHOOK_URL` the form still works locally and shows the thank-you page; the inquiry is only written to the server log (Vercel → Logs). Locally, copy `.env.example` to `.env`.

**Backup when the CRM is down.** In production, if the webhook is missing or fails, the raw lead is emailed to Rosie through [Resend](https://resend.com): set `RESEND_API_KEY`, `LEAD_ALERT_TO` (Rosie's inbox) and `LEAD_ALERT_FROM` (a sender on a domain verified in Resend) in Vercel. If neither the webhook nor the email lands, the visitor is told it didn't go through and pointed to Messenger, so no lead is silently lost.

Spam protection: a hidden honeypot field (ignored by password managers) plus server-side validation. Marketing links can carry `utm_*` parameters; they are kept for the visit and sent with the inquiry.

---

## 6. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In [Vercel](https://vercel.com/new), import the repository. The framework (Astro) is detected automatically; no build settings needed.
3. Add the environment variables: `GHL_WEBHOOK_URL`, `SITE_URL` (e.g. `https://rosiehosts.com`) and, for the lead backup email, `RESEND_API_KEY`, `LEAD_ALERT_TO`, `LEAD_ALERT_FROM`.
4. Deploy. Every push to the main branch redeploys; every pull request gets a preview link.
5. Add the domain under Project → Settings → Domains, then update `SITE_URL`, `public/robots.txt` and the fallback in `astro.config.mjs`.

---

## 7. Analytics

Every important click calls one helper, `track(event, data)` in `src/lib/track.ts`:
`cta_check_date`, `inquiry_step`, `inquiry_submit`, `messenger_click`, `reel_play`.
Events go to `window.dataLayer` today. To connect GA4 or the Meta Pixel, add their snippet to `BaseLayout.astro` and forward the events in `track()` (there is a TODO there). Update `/privacy` when you do.

---

## 8. For developers

```
src/
  assets/         logos (kit PNGs) and photos, optimised by astro:assets
  components/
    layout/       Header, MobileMenu, StickyCta, SignOff, Footer
    ui/           brand components (see /styleguide)
    book/         booking form pieces
  content/        Markdown content (schemas in src/content.config.ts)
  data/           structured page data (packages extras)
  layouts/        BaseLayout: head, SEO, JSON-LD, header, sign-off, footer
  lib/            site facts, tracking, SEO/schema helpers, inquiry validation
  pages/          routes; pages/api/inquiry.ts is the only server function
  styles/         tokens.css (copied from the kit) + global.css (Tailwind theme)
```

- **Tokens:** `src/styles/tokens.css` is copied from `Rosie Hosts/tokens.css`. It's the only file with hex values. Tailwind's default palette, spacing, radii and shadows are removed in `global.css`, so off-brand utilities simply don't exist.
- **Grounds:** a section sets `data-ground="champagne|white|ink|rose|photo"` and headings, labels, links, focus rings and sticker edges adapt.
- **Brand rules** are in `CLAUDE.md`. The short version: one rose CTA per section, gold only on VIP, accent italics 1–2 words, hard edges never blurred shadows, Rosie speaks as "I".
- **Open Graph images** are generated at build time by `src/pages/og/[page].png.ts`.
- **Favicons:** `npm run icons` regenerates them from the profile mark.
