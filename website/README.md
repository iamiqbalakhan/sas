# SAS Homecares — Next.js + Tailwind Rebuild

A rebuilt homepage for sashomecares.com, using SAS Homecares' real content
(services, stats, contact info) with a Healthfy-inspired layout — card-based
services grid, stats bar, testimonials, image-led sections — but its own
visual identity so it doesn't read as a copy.

## Design system

- **Colors:** deep teal `#0F3D3E` (trust), warm gold `#C6963F` (accent),
  sage `#E7EFE9` (card bg), cream `#FBF9F5` (page bg)
- **Type:** `Fraunces` (display/headings) + `Inter` (body/UI), loaded via
  `next/font/google` — self-hosted automatically at build time, no
  layout-shift or external font requests at runtime
- **Signature motif:** the "30-minute promise" — SAS's real differentiator
  (30-min average response) — appears as a badge in the hero, a ribbon
  background on cards/CTA, and a rating badge in the Why Us section

## Getting started

```bash
npm install
npm run dev
```

Visit http://localhost:3000. The build was verified locally with
`npm run build` (Google Fonts are unreachable inside my sandbox, so I swapped
in system fonts just to confirm the components/TypeScript/Tailwind compile
cleanly — your real build, which uses `next/font/google`, will fetch
Fraunces + Inter automatically the first time you run `npm run build` or
`npm run dev` with normal internet access).

## Project structure

```
app/
  layout.tsx      → fonts, metadata
  page.tsx         → assembles the homepage
  globals.css      → Tailwind + the "promise-ribbon" signature motif
components/
  Navbar.tsx        → sticky nav, mobile menu
  Hero.tsx          → hero + overlapping stats bar + 30-min badge
  About.tsx
  Services.tsx      → 7 real SAS services, card grid
  WhyUs.tsx
  Testimonials.tsx
  CTA.tsx
  Footer.tsx
tailwind.config.ts  → color/font/shadow tokens
next.config.mjs     → allows images from sashomecares.com + unsplash
```

## What's real vs. placeholder

- **Real:** all services, stats (1000+ patients, 30min, 24/7, 5-star),
  address, phone, email, WhatsApp link — pulled directly from
  sashomecares.com
- **Placeholder — replace before launch:**
  - `components/Testimonials.tsx` — sample reviews; swap in your actual
    Google reviews (consider pulling live via the Google Places API)
  - Images currently point at `sashomecares.com/wp-content/uploads/...` so
    you can see it working immediately with your real photos. Once you
    migrate off WordPress, move these into `/public` and update the
    `src` props (drop the remote domain).

## Next steps to finish the site

1. **Build out the inner pages** — `/about`, `/contact`,
   `/services/[slug]`, `/blogs`, `/book-an-appointment` — reusing
   `Navbar`/`Footer` and the same design tokens.
2. **Booking flow** — the "Book an Appointment" CTA currently links to
   `/book-an-appointment`; wire it to a real form (e.g. a server action
   posting to email/CRM, or embed Calendly).
3. **Blog** — if you want to keep blogs, consider a headless CMS
   (Sanity, Contentful) or MDX files in `app/blogs/`.
4. **Deploy** — push to GitHub, then import into Vercel (this project was
   built to deploy there with zero config). Point your domain
   `sashomecares.com` at the Vercel deployment via DNS once you're ready
   to cut over.

## Commands

```bash
npm run dev     # local dev server
npm run build   # production build
npm run start   # run the production build locally
```
