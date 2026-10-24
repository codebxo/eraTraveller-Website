# Website content studio setup

The upgrade extends the existing React, Supabase and Render application. It does not introduce another CMS or hosting provider.

## Apply the database addition

1. Open the existing eraTraveller project in Supabase.
2. In SQL Editor, run `supabase/migrations/20261023_site_content.sql`.
3. Run `supabase/migrations/20261024_reviews_admin_policies.sql` so authenticated administrators can view and insert CMS reviews. It also creates the one-time starter-import marker used to keep intentionally deleted defaults from returning. Public review submissions still remain pending until approved.
4. Run `supabase/migrations/20261025_collection_drafts.sql` to enable private Save Draft and Publish workflows for packages, destinations, gallery photos and reviews.
5. Keep public Auth signups disabled. This project uses its existing model in which manually created authenticated users are website administrators. Do not use these same permissions for customer accounts.
6. Ensure the existing `enquiries` and `ticket_requests` tables and their policies from the project's original setup are present. The existing ticket request setup includes a `status` text column with default `New`.
7. Confirm the `gallery` bucket exists and authenticated administrators can upload to it. The new About and service image selectors reuse this bucket; no video bucket is needed at this stage.

These migrations are additive. They do not replace existing packages, destinations, reviews, customer requests, images or Auth users. Do not rerun the old baseline schema as a substitute for the new migrations.

The migration has been prepared in source. It has not been applied to the live Supabase project by this upgrade.

## Connect the application

Continue using the existing environment variables:

```text
VITE_SUPABASE_URL=<existing project URL>
VITE_SUPABASE_ANON_KEY=<existing publishable/anon key>
```

Set them in the existing Render environment and in an uncommitted `.env.local` file for local development. Keep service role keys out of `VITE_*` variables and out of Git.

The public website remains usable with its built-in content when Supabase is absent or the new content table has not been added. The admin portal shows a connection or database setup message rather than pretending to save changes. Package, gallery, destination and review records still use the existing Supabase tables.

## Homepage card placement update

Apply `supabase/migrations/20261026_package_homepage_placements.sql` once after the earlier migrations. It adds explicit section assignments and card positions to packages, carries existing assignments into the new field, and updates any saved package draft. It does not publish hidden packages or recreate deleted ones. The International and Kerala photo boards keep their first four cards; other packages remain available in the full catalogue.

Until this update is applied, existing public packages keep their former placement. Tour packages in the CMS displays a setup message and blocks publishing if the new column is unavailable. This migration has not been applied to your live Supabase project by this source change.

1. In **Homepage**, each section shows its familiar name and the actual website heading. **Manage tour cards** opens Tour packages filtered to that section. Other sections link to their own content module.
2. In **Tour packages → Add package / Edit**, use **Where should this card appear?** to choose one or more homepage sections. Country, destination and duration describe the trip; they no longer decide its section.
3. Set the card position, or filter the package list to a section and use the up/down arrows. Moving a card shifts its neighbours into the correct positions.
4. Leave all sections unchecked to keep a package on **All tour packages** only. Removing or deleting a card does not bring a starter card back.
5. **Save draft** in the package editor stores the edit privately. **Publish** makes the package visible and applies the current tour package collection draft, including its section assignments. **Hide from website** removes its public visibility. The list distinguishes the current live state from draft visibility.
6. International holidays and Kerala holidays each have four photo-card slots. Publishing explains how to fix an overfilled board rather than silently hiding extra cards. A hidden homepage section remains hidden even if its packages are published.

The section title/visibility draft and the tour package draft are independent: publish section heading changes in Homepage, and package/card changes in Tour packages.

## Editing and publishing

Visit `/admin` and sign in using an existing administrator account.

- **Homepage:** edit section titles and introductions, show or hide sections, and change their order.
- **About your company:** update the shared company story and upload its image. The initial story retains the existing repository's paragraphs.
- **Services:** manage Umrah, medical/wellness and transportation cards, descriptions, imagery and enquiry/price text.
- **Tour packages:** manage existing package records and images, plus itineraries, FAQs, accommodation, transport, flight and availability details.
- **Destinations:** manage the existing destination collection and upload its images directly.
- **Photo gallery:** upload supported images up to 5 MB each, edit titles, destinations, categories and captions, or delete photos.
- **Traveller reviews:** edit, approve/reject, feature or delete entries. The three legacy testimonials are imported once if missing.
- **Enquiry inbox:** view saved trip and flight requests, filter by name/status, paginate, update follow-up status and delete requests. Refresh reloads the current inbox query.
- **Site settings:** update shared company contacts, social links, tagline and company highlight statistics. Existing published content automatically inherits the original statistics until you edit and publish them.

Homepage, About, services and site settings share one draft. **Save draft** keeps the public version unchanged. **Publish** saves that draft and updates the public version atomically in one database request. Packages, destinations, gallery photos and reviews each have their own draft, with the same Save Draft and Publish controls. **Refresh** reloads the selected collection and restores its saved draft; if there are unsaved edits, it asks before discarding them. The public content hook refreshes within its normal query lifecycle (one-minute cache), and publishing immediately updates the current browser's query cache. Enquiries remain operational records, so their status and deletion actions take effect immediately.

The hero video is a static public asset at `public/hero.mp4`, so it is not editable in the CMS. Replace that file to update the film; the hero uses the existing hero photo and violet theme as its poster/fallback.

## Importing the starter catalogue

In **Tour packages**, choose **Import starter catalogue** to copy missing starter packages into the existing database. The action fetches current slugs first, asks for confirmation and imports only missing records. Existing packages are never overwritten, and repeated clicks do not create duplicates.

Imported packages are **hidden drafts** (`published: false`). Review each package's prices, availability, itinerary, inclusions and images, choose its homepage sections, and click **Publish**. The importer resets rating and review counts to zero; starter content does not establish real customer reviews. Public regional sections will show these packages only after they are published.

Run the import from your deployed website so any bundled image references belong to the production build. Replace starter images with your approved uploaded media during review. This action does not run automatically during deployment or migration, and no packages have been inserted into the live database by this source change.

## Enquiries and email

Trip and flight forms now insert a customer request before invoking the existing `notify-admin` Edge Function. If email fails, the saved request remains available in the inbox and the visitor receives a successful submission result. With no configured backend, forms report that online requests are unavailable instead of returning a fake success.

Continue using the existing Edge Function's secrets:

```text
RESEND_API_KEY
RESEND_FROM_EMAIL
ADMIN_NOTIFICATION_EMAIL
```

Verify the sender domain/address in Resend and deploy the existing function through the project's normal process if it is not already deployed. This change does not require a new email provider.

## Release checks

Before switching production to `upgrade`, confirm an administrator can save a private draft, publish it, and see the update on a separate signed-out browser. Confirm signed-out visitors cannot read the draft or update website content. Submit a real enquiry and flight request, then check both the inbox and notification delivery. Confirm existing package, destination, review and image management still work with the deployed policies.

If customer login or public signup is introduced later, replace the current authenticated-user administrator policies with explicit staff authorization first.
