# Package image upload change

This version adds direct package-image uploads in Admin > Packages > Add/Edit package.

## Supabase one-time step

Run the updated `supabase/schema.sql` in Supabase SQL Editor. It creates the public `package-images` bucket and authenticated upload/update/delete policies.

## Render

No new environment variables are required. Keep:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

After replacing the project files, commit/push to the branch connected to Render and redeploy.

## Usage

1. Open `/admin`.
2. Sign in.
3. Open Packages > Add package.
4. Click **Choose photos**.
5. Select one or multiple images.
6. Confirm the thumbnails appear.
7. Click **Save**.

The images are uploaded to Supabase Storage and their public URLs are automatically saved in the package `images` column.
