# Content to confirm

Everything on the site written as `{{TODO: ...}}` is listed here. Search the project for `{{TODO` to find each one.
Updated after each build phase.

## Site-wide (`src/lib/site.ts`)
- [ ] Production domain (now `rosiehosts.com`, also in `astro.config.mjs` and `.env.example`)
- [ ] Instagram, Facebook and Messenger URLs (guessed from @rosiehostsbyrosegallo)
- [ ] Email address (footer)
- [ ] Mobile number (footer)
- [ ] Service areas: Metro Manila, Cavite, Tagaytay, Laguna, Batangas. Anything to add or remove?

## Home page
- [ ] Trust strip: events hosted, years on the mic, average rating, venues
- [ ] "Meet Rosie" intro: years of hosting
- [ ] Hero photo shows a client's brand ("Dermalight") on the backdrop. Confirm it's fine to use, or send another on-the-mic photo

## About page (`src/pages/about.astro`)
- [ ] Biggest crowd hosted (story: "company year-enders with {{TODO: biggest crowd}} people")

## Packages (`src/content/packages/*.md`)
- [ ] Package names (Essentials, Signature, VIP) and what each includes
- [ ] Hours for Essentials and Signature
- [ ] Starting price for each package
- [ ] Which package is "Most booked" (Signature badge shows `{{TODO: confirm Most booked}}` until confirmed)

## Testimonials (`src/content/testimonials/*.md`)
- [ ] All 8 are draft sample copy marked `placeholder: true` (quotes, 5-star ratings and places are invented; places show as `{{TODO: place}}`). Replace with real reviews, client names, event type and place, then set `placeholder: false`. Leaving the flag out counts as a placeholder
- [ ] Before launch: filter `placeholder` testimonials out of the home carousel, /reviews and event pages (or show an empty state) so no sample quotes go live

## Reels (`src/content/reels/*.md`)
- [ ] Reel videos or embed URLs (`src:`), titles and cover photos. Covers reuse the 3 brand photos for now

## Photos
- [ ] More event photos: the site reuses the 3 brand-kit photos everywhere. Each event type and the #RosieHosts wall need their own
- [ ] #RosieHosts wall (`src/content/gallery/*.md`): real guest/client posts, captions and permission to repost

## Lead backup (`.env.example`, `src/pages/api/inquiry.ts`)
- [ ] Rosie's inbox for backup lead emails (`LEAD_ALERT_TO`) and a verified Resend sender (`LEAD_ALERT_FROM`, `RESEND_API_KEY`) in Vercel. Until set, a CRM outage shows visitors the Messenger fallback instead of "it's in my inbox"
