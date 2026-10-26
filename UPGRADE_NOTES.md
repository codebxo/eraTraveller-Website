# Upgrade implementation

Implemented on the existing `upgrade` branch using React, TypeScript, Vite, TanStack Router/Query, Tailwind CSS, Supabase and Render. The existing violet/pink theme variables and logo are preserved. Animation uses the existing CSS and Intersection Observer foundation; no additional animation framework is required.

## Run locally

```bash
npm install
npm run dev
```

The public website has a built-in catalogue for disconnected local previews. To use existing business data and admin login, copy `.env.example` to `.env.local` and supply the existing Supabase URL and public anon key. Leave `VITE_API_BASE_URL` blank when using Supabase directly. Local credentials are ignored by Git.

## Website

- Responsive hero video served from `public/hero.mp4`, with the existing hero photo and violet theme as its poster/fallback. It plays muted and inline, and stays on the poster for visitors who prefer reduced motion.
- Responsive sticky navigation, region dropdown, mobile menu, contact actions and footer.
- A journey planner for package search, flight enquiries and visa assistance.
- Saudi Arabia, international, Kerala and day-tour collections, with working region links, scroll controls and loading/error/empty states.
- Umrah feature, expanding destination showcase, three wellness cards, eight transportation services, About preview, statistics, gallery and reviews.
- Redesigned package listings/details, destinations, gallery, About, contact, reviews and flight request pages.
- Search, region/destination/category filters, price sorting, gallery lightbox and contextual service enquiries.
- Reduced-motion support, keyboard focus styles, skip navigation and accessible mobile/gallery dialogs.

## Motion refinement

- Word-by-word heading reveals, directional section entrances, staggered package/service cards and image masks for gallery tiles.
- Scroll-linked About and Umrah photography on desktop, with static images on smaller screens and for reduced-motion visitors.
- Saudi and day-tour package rails advance one card every 5.5 seconds when they overflow. They pause on hover, keyboard focus, interaction, offscreen sections and hidden browser tabs, with explicit pause/play controls.
- A continuous review strip reuses the approved review content. Repeated copies are hidden from assistive technology; short collections repeat enough cards to prevent gaps. Pause/play and hover controls stop the strip, and keyboard focus switches to a manually scrollable list. Reduced-motion visitors get a static, scrollable list.
- Destination details animate with their expanding panel, gallery filters replay image entrances, and lightbox photos animate when changed. The lightbox includes animated zoom, thumbnails and an optional slideshow with progress and pause controls.
- The navigation gently compacts on scroll and shows page progress. Buttons, the journey planner, About page and footer have matching transitions.
- Uses the existing CSS, React and browser APIs for runtime animation. Playwright is a development dependency for browser verification; no CMS fields or database migrations are needed for this animation pass.

## International and Kerala sections from the visual reference

The international collection now uses a dedicated full-width travel board with a dark violet gradient, a centred heading and four pinned photo cards. The Kerala collection uses a staggered photo collage, destination tags, a photographic violet backdrop and a second airplane travelling in the opposite direction. Package names, photos, descriptions, durations and prices still come from the published CMS catalogue. The complete collection remains available through the section's explore link.

The white airplane follows an SVG flight path as the section scrolls. Its position and rotation use the actual path tangent, adjusted for the section's screen dimensions. A dashed trail is revealed up to the airplane and retracts when scrolling backwards. Photo cards rise, rotate and settle in response to scroll position. Adjacent photos have opposite resting angles and sway gently while visible. Hover or tap flips a card to show its package details and booking link. Enter opens a card, Escape closes it and returns focus, and each section provides a pause button. Wide layouts use four columns, intermediate layouts use two and tablet/mobile use one column. Smaller screens limit the tilt; reduced-motion settings use an instant details switch and static cards. The homepage gallery also exposes its region filters, and the contact controls include a back-to-top button.

Run `npm run verify:motion` on Node 22.12 or later for five deterministic checks of progress bounds, reverse scrolling, card positions, responsive flight angles and path endpoints.

Run `npm run verify:motion:browser` for actual Chromium checks at 1880, 1440, 768, 390 and 320 pixels. It verifies both routes, scroll movement and reversal, SVG alignment, dashed trails, image loading, overflow, mouse/touch/keyboard card flips, focus restoration, reduced motion, gallery filters/zoom/thumbnails/slideshow, review movement/pause, package autoplay, destination expansion, back-to-top and package navigation. It saves screenshots and a JSON report to the ignored `.preview/motion/` directory. The browser test serves a fixture of the actual homepage with local images and in-memory package data; it does not read or write the live CMS. It uses an installed Chromium if available; otherwise run `npx playwright install chromium`. `CHROME_PATH` can select an existing browser executable.

Current verification: all five motion checks, TypeScript, targeted ESLint, the production build and content-state renders passed. The expanded Chromium suite passed at all five widths, including real touch emulation on mobile. Reference screenshots were captured after its layout settled, and the local screenshot frames were inspected. Browser tests found and fixed stale airplane positioning during header resizing and gallery tiles that could remain clipped after filtering.

The actual website on `http://localhost:5173/` was also inspected on desktop and mobile. It rendered without runtime errors or horizontal overflow. Its public catalogue currently returns **zero published packages**, so the public package sections correctly show empty states. No catalogue rows were restored or published during this animation work.

To inspect the populated animation design without changing the CMS, open `http://localhost:5173/scripts/motion-preview.html#international-packages` while the Vite development server is running. This local-only preview uses sample package data and the catalogue's original photos; its forms and uploads are disabled. Automated interaction tests use bundled images so they do not depend on external photo servers. The HTML is not a production build entry. Source, screenshots and audit results for the reference, component checks, actual page and populated preview are kept in the ignored `.preview/reference/`, `.preview/motion/`, `.preview/local/` and `.preview/local-preview/` directories.

The existing repository's About paragraphs are retained in the initial CMS content. Correspondence with the current live About page has not been independently verified because that website was inaccessible through the available research tools.

## CMS

The existing `/admin` portal now includes homepage ordering/visibility/text, About, services, site contacts/social links, editable statistics and an enquiry inbox. Existing package/destination/gallery/review editing is retained, with destination uploads, gallery metadata, package itineraries, FAQs and travel details added.

Homepage, About, settings and service content share a private draft with an explicit publish action. Package, gallery, destination and review collections have their own Save Draft and Publish controls. Enquiries and ticket requests save before email delivery is attempted.

Apply `supabase/migrations/20261023_site_content.sql` to the existing Supabase project to enable the new content editor. Full instructions are in [CMS_UPGRADE_SETUP.md](CMS_UPGRADE_SETUP.md). The migration has not been run against the live database. The public site uses defaults while the new content table is absent, and the editor explains the missing setup.

Existing Supabase records take precedence over the local starter catalogue. The added regional trips do not automatically overwrite or modify the live database. Check content, images, prices and availability before publishing packages.

## Build and routing

The existing TanStack Vite plugin now generates routes and splits page components. The admin implementation is lazy-loaded. Route-managed document metadata is rendered through `HeadContent`; canonical links and the static sitemap use the production domain. The sitemap lists public landing pages; it does not claim that preview-only package slugs exist in the live database. The deployment remains the existing Render static site with SPA rewrites.

## Verification

- Production Vite build and TypeScript checks passed during integration.
- The motion refinement passed TypeScript, targeted ESLint, a production build and the expanded Chromium verification at five desktop/tablet/mobile sizes.
- In-memory renders of the updated homepage, About and gallery routes passed. Review strips with zero, one, two and three entries rendered successfully and exposed each original review exactly once to assistive technology.
- An in-memory route render checked `/`, filtered `/tours`, a package detail, destinations, gallery, About, contact, ticketing, reviews and admin without route error pages.
- Source checks confirmed the original brand color values and absence of hero media.
- Initial sandbox restrictions blocked browser execution; after browser/server access was enabled, real Chromium scrolling, hover/touch, keyboard and visual checks completed.
- Live Supabase login, publishing, uploads, enquiry persistence and email delivery require the existing deployment configuration and should be checked against that project before production rollout.

No live database changes, production deployment or Git push were performed.
