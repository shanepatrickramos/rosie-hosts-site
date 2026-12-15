# Rosie Hosts website

Marketing site for Rose Gallo, an events host in the Philippines (#RosieHosts, @rosiehostsbyrosegallo).
Goal: turn mobile visitors from IG/FB into "Check my date" inquiries. Built in phases; see the build brief.

## Stack and layout

- Astro 5 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`), Vercel adapter, `@lucide/astro` icons. Islands are vanilla, with one exception: the home hero is a React island (`src/components/ui/helix-ribbon-hero.tsx`, via `@astrojs/react@4`). `components.json` + `src/lib/utils.ts` give the shadcn layout (`@/components/ui`). Keep React to `.tsx` files in that folder.
- `Rosie Hosts/` is the brand kit (source of truth, read-only). `src/styles/tokens.css` is copied from it and is the only file with raw hex.
- `src/styles/global.css`: Tailwind `@theme` mapped to the tokens (default scales are cleared), grounds, `.btn`, `.pill`, `.label`, `.accent`, `.card`.
- `src/components/ui/*`: LabelPill, StickerButton, ArrowLink, SectionHeading, PhotoCard, ReelCard, EventCard, TestimonialCard, PackageCard, StepList, Accordion, Lightbox, Logo, ProfileMark.
- `/styleguide` (noindex) shows every token and component. New components go there first.
- `npm run build` must pass with zero errors. `npm run icons` rebuilds favicons.

## Brand system (non-negotiable)

**Color**
- `rosie-rose` is the hero. Only ONE rose primary CTA per screen/section.
- `champagne` is the main ground (~50%). `berry-ink` is for dark "evening stage" sections (~20%) and all headlines on light.
- `rose-600` for small rose text and links. Never `rosie-rose` for text under 24px (19px bold is the floor for buttons).
- Small label pills are filled `rose-600` so 12px white caps pass AA. Rose grounds carry a headline and one button only, no body copy.
- `gold`: VIP package ONLY, berry-ink text on it, never white. `spotlight`: rare accent, fill only.
- Cards: white with a 1px `champagne-200` border. Text: `text-body`, `text-soft`, `text-muted`, `text-muted-on-ink`.
- Sections set `data-ground="champagne|white|ink|rose|photo"`; components adapt through the `--g-*` variables.

**Type**
- Headlines: Fredoka Bold/SemiBold (`text-big-headline` 44–88px fluid, `text-headline` 34–46px, `text-subhead` 22–28px, `text-card-title` 19px).
- Body: Bricolage Grotesque (`text-lead` 17–19px, `text-base` 16px, `text-small` 14px).
- Accent: Instrument Serif Italic in rosie-rose (`<em class="accent">`), 1–2 words per headline, usually the last. Never in paragraphs.
- Labels: Bricolage Bold, CAPS, 0.16em (`.label`, `.pill`).

**Shape and depth**
- The pill is the brand shape. Sticker treatment: `-4deg` tilt + a HARD offset edge. Never a blurred shadow anywhere.
- Radii 6 / 12 / 16px. Spacing 4, 8, 12, 16, 24, 32, 48, 64px only (other Tailwind spacing steps don't exist).
- No hard-coded hex in components: use theme utilities or `var(--token)`.

**Logo**
- Only the PNGs via `<Logo ground="light|rose|dark">` (already tilted; don't rotate, recolor, stretch or fade). Min 120px wide, else `<ProfileMark>` (32px+). Clear space = pill height.
- Every page ends on the sticker: `BaseLayout` renders the sign-off band.

**Photography**
- Warm, candid, glowing. No B&W, no cold edits, no text over faces: text sits on the dark bottom fade. Corners `rounded-lg`.
- Every image slot must be swappable from content files and go through `astro:assets`.

**Accessibility**
- WCAG 2.2 AA. Visible focus rings, 44px tap targets, semantic landmarks, alt text on every photo, `aria-live` form errors, `prefers-reduced-motion` respected.

## Voice

- Rosie speaks in first person ("I", "me") to "you". Never "we" or "our team".
- Warm, quick, a little cheeky, always in control. English first, natural Taglish where it fits ("Grabe, that first dance!").
- Sentence case for headlines and buttons; CAPS only for small labels. Headline punchlines end with a period.
- No emoji in the site UI. No corporate filler.
- CTAs: primary "Check my date"; secondary "Message me on Messenger", "Watch me host", "See packages".
- Always "#RosieHosts" (capital R and H, no space), tagged with @rosiehostsbyrosegallo.
- Unconfirmed facts (numbers, prices, venues, client names) are written `{{TODO: ...}}` and listed in `CONTENT-TODO.md`.
