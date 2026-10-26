# eraTraveller website upgrade

Planning baseline: 23 October 2026, branch `upgrade`, starting commit `e6625ee`.

This is the original planning baseline. Implementation status and the owner's revised plain-hero requirement are recorded in [UPGRADE_NOTES.md](UPGRADE_NOTES.md).

## Scope

Upgrade this repository using its existing CMS, Supabase integration, and deployment configuration. Follow the requested Leem Holidays content and section structure, with eraTraveller branding, its existing color theme, and its own About Us content. The reference is https://www.leemholidays.com/; the current company website is https://www.eratraveller.com/.

The initial release is planned around package enquiries and WhatsApp. Online payment and confirmed reservations remain an unresolved scope decision.

## Existing foundation

| Area | Repository evidence | Upgrade decision |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite; `src/main.tsx` mounts the client application | Extend the current application |
| Routing and data | TanStack Router and React Query | Keep existing URLs and data services |
| Design | Tailwind CSS 4, Radix/shadcn components, Lucide icons | Reuse accessible primitives and rebuild page layouts |
| Brand | `src/styles.css` documents violet `#2E0A8C` and pink `#EE2262`; actual theme variables use OKLCH | Preserve the existing theme tokens and logo |
| CMS | `/admin` supports packages, destinations, reviews, and gallery uploads | Expand this portal |
| Backend | Supabase client, Auth, database tables, Storage, Edge Function | Reuse the existing project after checking its deployed configuration |
| Email | `notify-admin` Edge Function calls Resend | Extend the existing notification path |
| Hosting | `render.yaml` configures a Render static site with SPA rewrites | Retain this deployment model for the initial upgrade |
| Animation | `Reveal`, `useInView`, counters, carousel components, CSS effects | Extend these; add an animation dependency only if the final interactions require it |

Next.js, Payload, a replacement database, and a new media provider are unnecessary for the agreed reuse approach. TanStack Start packages and server files exist, but the active Vite entry and Render configuration describe a client-rendered SPA. Changes must follow the active entry points.

This review establishes what is in the source checkout. It does not verify the live Supabase schema, Auth settings, Storage policies, Edge Function deployment, or Render environment.

## Homepage and content mapping

| Requested section | Content source and proposed editing |
| --- | --- |
| Video hero | New homepage settings: heading, supporting text, video URL, poster image, and buttons |
| Saudi Arabia, international, and Kerala packages | Existing package records with explicit regional grouping and homepage selections |
| Umrah services | Editable service entry and enquiry action |
| Destination showcase | Existing destination records with curated ordering and uploaded images |
| Day tours | Existing packages with a package type that supports hours or a single day |
| Medical and wellness services | Editable service entries with optional related packages |
| Transportation | Editable vehicle/service entries with capacity, pricing basis, image, and enquiry action |
| About preview and About page | Shared eraTraveller company content; capture the current live About copy before replacing it |
| Gallery | Existing gallery records; add metadata editing, ordering, and regional filters |
| Reviews | Existing approved eraTraveller reviews and moderation workflow |
| Contact and footer | Editable contact details, social links, navigation, and office information |

Use reusable sections that reference package and destination IDs. Editing a package should update every section that displays it. Keep layout and animation code in the frontend, with clearly labelled content fields in the admin portal.

The reference's brand, contacts, testimonials, and company claims must be replaced with eraTraveller information. Package pricing, service availability, and media assets need confirmation during content migration. The repository's current About page is hardcoded; its correspondence to the current live About page has not been verified.

## CMS and data changes

Add versioned, additive SQL migrations after comparing the live schema with the checked-in schema. Existing records and URLs must survive the upgrade.

Proposed additions:

- `site_settings`: company details, contacts, office information, social links, and default SEO fields. Public settings must contain public information only.
- `page_content`: structured hero/About/section content with draft and published revisions. Public reads expose published content only.
- `homepage_sections`: a stable section key, title, introduction, visibility, order, and selected content references.
- `services`: service type, slug, description, media, enquiry action, ordering, and publication status. Add transport-specific fields where needed.
- Package fields for region, package type, currency, and pricing basis; support hourly tours without forcing overnight durations.
- Media metadata for alt text, captions, and ordering; add a hero-media Storage bucket with appropriate file types and upload limits.

Complete the existing editors:

- Package details render itineraries, FAQs, hotels, transportation, and flight information, but the current package editor does not expose these fields. Add structured editors.
- Destination editing currently accepts an image URL. Add an upload picker using existing Storage integration.
- Gallery editing currently provides uploads and deletion. Add title, category, description, destination, ordering, and alt-text editing.
- Contact information and statistics currently live in `src/config/site.ts`; move editable public values behind the settings service with safe defaults.
- Split the large admin route into focused manager components as it is extended.

## Enquiries and permissions

The current Supabase enquiry and ticket services call `notify-admin`. The checked-in Edge Function sends email without inserting enquiry/ticket records. Although tables and a `RequestTable` component exist, the active admin tabs do not display an enquiry inbox.

Implement durable enquiry creation, then notification. Show saved requests in an admin inbox with follow-up status. A notification failure must not discard a saved request or encourage duplicate submissions. Reuse the existing Edge Function and email provider.

The checked-in write policies generally allow any authenticated user and depend on public signup being disabled. Confirm the deployed behavior. Before adding editor accounts or customer login, introduce explicit staff authorization enforced by database and Storage policies. Hiding a dashboard control is not authorization. Public review responses should expose approved review fields without contact information.

## Video, animation, and search

- Build a responsive video hero with a short optimized clip, muted inline playback, poster fallback, pause control, and reduced-motion behavior.
- Extend existing reveal and carousel components for section entrances, card interactions, gallery transitions, and restrained parallax. Content must remain usable when animations are disabled.
- Use properly sized images and defer below-the-fold media. Serve hero media from Storage rather than adding large video files to Git.
- Replace the placeholder sitemap with absolute production URLs and published package URLs. Verify route metadata is actually emitted by the active client entry; route declarations alone do not establish this.
- Assess prerendering for public marketing/package routes if search and social-sharing requirements demand initial HTML metadata. Any server-rendering deployment change needs an explicit design decision.

## Implementation order

1. Establish local configuration, document deployed Supabase/Render behavior, capture the live About copy, and inventory approved content/media.
2. Produce the responsive homepage direction using existing violet/pink tokens; define reusable section and card variants.
3. Add settings/content services and migrations, then extend the current CMS editors and publish workflow.
4. Build the video hero and reference-based homepage sections; connect every editable section to CMS content.
5. Upgrade package/destination/service pages, navigation, gallery, About, contact, and footer.
6. Complete enquiry persistence/inbox, SEO, responsive behavior, and client content entry. When implementation is ready, run appropriate build and functional checks before rollout.

## Open inputs

- Exact About Us text from the current live site.
- Approved hero video and image assets.
- Confirmation of package prices, currencies, and available services.
- Whether the first release needs online payment or enquiry-based booking only.
- The current Supabase schema/environment and Render branch/deployment settings; keep credentials outside committed files.

Only source inspection and this planning document were completed for this baseline. No application code, database, or deployment was changed, and no build or runtime verification was performed.
