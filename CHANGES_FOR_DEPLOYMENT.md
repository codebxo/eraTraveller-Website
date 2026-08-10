# eraTraveller updated build

This ZIP is a modified version of the uploaded project, not the original ZIP.

## Main changes
- Homepage destinations now derive from published packages when the destinations table is empty.
- Homepage destination carousel has visible cards, arrows, and an empty-state message.
- Fixed Review submission field mapping to Supabase snake_case columns.
- Review photo upload now uses the `review-photos` bucket.
- Fixed Ticket submission mapping (`from_city`, `to_city`, etc.) and added ticket status.
- Added admin management for Quote/Enquiry requests.
- Added admin Ticket Management with status changes and delete.
- Added admin Review Management with approve/reject/feature/delete.
- Added admin Destination Management.
- Added RLS policies for admin request management.
- Added Supabase storage buckets/policies for package images and review photos.
- Footer WhatsApp is now an icon + WhatsApp label instead of the phone number.
- Removed `vite-tsconfig-paths`; Vite native `resolve.tsconfigPaths` is enabled.

## Supabase step
Run the complete `supabase/schema.sql` in the Supabase SQL Editor. It is written with `if not exists` / `drop policy if exists` statements so it can be re-run.

## Render
Commit/push the contents of this project to the Git branch connected to Render, then redeploy.
