# Content to confirm

Everything on the site written as `{{TODO: ...}}` is listed here, grouped by page. Search the project for `{{TODO` to find each one (about 90 hits, many of them the same fact repeated). Tick a box once the real value is in.

**Before launch, the must-dos:** domain and social URLs, package prices and hours, deposit and policies, email and mobile, real reviews (or leave the sample ones out), and a legal read of the privacy notice.

## Site-wide
- [ ] Production domain (now `rosiehosts.com`): `astro.config.mjs`, `.env.example`, `SITE_URL` in Vercel. `robots.txt` and the sitemap follow it automatically
- [ ] Instagram, Facebook and Messenger URLs, guessed from @rosiehostsbyrosegallo (`src/lib/site.ts`)
- [ ] Email address and mobile number for the footer (`src/lib/site.ts`)
- [ ] Service areas: Metro Manila, Cavite, Tagaytay, Laguna, Batangas. Anything to add or remove? (`src/lib/site.ts`)
- [ ] Base city for the business listing in search results, and the `₱₱` price range (`src/lib/seo.ts`)

## Home (`/`)
- [ ] Trust strip: events hosted, years on the mic, average rating, venues (`src/lib/site.ts`)
- [ ] "Meet Rosie" intro: years of hosting (`src/pages/index.astro`)
- [ ] The hero photo shows a client's brand ("Dermalight") on the backdrop. OK to use, or send another on-the-mic photo?

## About (`/about/`)
- [ ] The first hosting story (how Rosie got the mic)
- [ ] Number of events hosted, and the biggest crowd
- [ ] Three fun facts: pre-show ritual, favorite game or funniest moment, farthest venue
- [ ] Captions for the two behind-the-scenes photos: event and venue

## Events (`/events/*`)
- [ ] The hero labels name a place per event type (Tagaytay, Cavite, Laguna, Manila). Confirm or change (`src/content/events/*.md`, `heroLabel`)
- [ ] The sample programs are typical flows written by me. Replace with Rosie's own if she has a standard run of show

## Packages (`/packages/`, `src/content/packages/*.md`, `src/data/packages-extras.ts`)
- [ ] Package names (Essentials, Signature, VIP) and what each includes
- [ ] Hours of hosting for Essentials and Signature
- [ ] Starting price for each package
- [ ] Which package is "Most booked" (the Signature badge shows `{{TODO: confirm Most booked}}` until confirmed)
- [ ] Add-on prices: overtime rate per hour, out-of-town fee, rehearsal fee, custom games fee
- [ ] Booking terms: deposit amount or %, balance due date, reschedule policy, cancellation and refund policy, out-of-town travel and accommodation policy

## FAQ (`/faq/`, `src/content/faqs/*.md`)
- [ ] Starting price (`rates.md`)
- [ ] Deposit, balance due date, rescheduling, cancellation and refund policy (`deposit-reschedule.md`)
- [ ] Overtime rate per hour (`overtime.md`)
- [ ] Travel: fee for nearby provinces, out-of-town travel and accommodation (`travel-fee.md`). The answer also says there is no travel fee within Metro Manila. True?
- [ ] Arrival lead time on the day (`arrival.md`)
- [ ] Typical booking lead time (`how-far-ahead.md`) and the deadline for final details (`what-i-need.md`)
- [ ] Facts written as statements that need a yes: 24-hour reply time; example games (shoe game, kilig quiz); travel examples (Pampanga, La Union, Visayas)

## Booking (`/book/`, `/book/thank-you/`)
- [ ] Budget ranges in the form (placeholders 15,000 / 25,000 / 40,000). They should line up with the package prices (`src/lib/inquiry.ts`)
- [ ] Deposit amount or % in "What happens next" (`src/components/book/NextSteps.astro`, `src/pages/book/thank-you.astro`)
- [ ] "I reply within 24 hours" appears across the site. Keep, or change the promise?

## Reviews (`/reviews/`, `src/content/testimonials/*.md`)
- [ ] All 8 testimonials are draft sample copy marked `placeholder: true`: quotes, 5-star ratings and places are invented. Replace with real reviews (quote, client name, event type and place), then set `placeholder: false`. A file without the flag counts as a placeholder
- [ ] Until then: the home carousel and event pages show the samples with a visible "sample review" marker; the /reviews grid shows only real reviews (now an empty state that points to Facebook). Decide whether to keep the samples on the home page at launch
- [ ] Video testimonial: the .mp4 or embed URL, the clients' names and the venue
- [ ] Google review link (the Facebook page is the stand-in), average rating and number of reviews
- [ ] Rating and Review markup for search engines turns on by itself once real reviews exist

## Reels (`src/content/reels/*.md`)
- [ ] Reel videos or embed URLs (`src:`), titles and cover photos. Covers reuse the 3 brand photos for now

## Gallery and photos (`src/content/gallery/*.md`, `src/assets/photos/`)
- [ ] More event photos: the site reuses the 3 brand-kit photos everywhere, so the same shot repeats. Each event type and the #RosieHosts wall need their own
- [ ] #RosieHosts wall: real guest and client posts, captions, credits and permission to repost
- [ ] Each gallery entry has a `ratio` and `position` crop in its file. Adjust once real photos are in

## Privacy notice (`/privacy/`)
- [ ] Rosie to review the whole notice, ideally with a lawyer or a DPO adviser, before launch
- [ ] Last-updated date
- [ ] DTI business name and business address
- [ ] Privacy contact email, and the response time for data-rights requests
- [ ] Retention periods: inquiries that never book, and clients
- [ ] Confirm GoHighLevel's data location and that a data processing agreement is in place
- [ ] Update the analytics section once GA4 and the Meta Pixel are installed

## Set-up in Vercel (`.env.example`, `README.md`)
- [ ] `GHL_WEBHOOK_URL`: the GoHighLevel inbound webhook for inquiries
- [ ] Lead backup email: Rosie's inbox (`LEAD_ALERT_TO`), a verified Resend sender (`LEAD_ALERT_FROM`) and `RESEND_API_KEY`. Until set, a CRM outage shows visitors the Messenger fallback instead of "it's in my inbox"
- [ ] GA4 and Meta Pixel IDs (`src/lib/track.ts`)

## Not public (no action needed for launch)
- `/styleguide` sample cards and code comments use `{{TODO}}` as example data
