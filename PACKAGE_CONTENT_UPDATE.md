# Package Content Update

The admin package editor now supports:
- Included items (one per line)
- Excluded items (one per line)
- Important information (one per line)
- Terms & conditions (one per line)
- Cancellation policy (one per line)
- Multiple package image upload to the `package-images` Supabase Storage bucket

The existing `public.packages` table already contains the required columns:
`included`, `excluded`, `important_info`, `terms`, `cancellation_policy`, and `images`.

No database migration is required if those columns already exist. If you are using the included `supabase/schema.sql`, it already defines them.
