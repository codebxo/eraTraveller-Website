
# eraTraveller Admin + Supabase

## 1. Create Supabase project
Create a free Supabase project.

## 2. Create the database
Open **SQL Editor** and run:

`supabase/schema.sql`

## 3. Create the admin login
In **Authentication → Users**, create your administrator user with an email and password.
For security, disable public email/password sign-ups after creating the admin user.

## 4. Add Render environment variables
In your Render Static Site, add:

- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase publishable/anon key

Never put the Supabase **service_role** key in this website.

## 5. Admin URL
After deployment open:

`https://YOUR-DOMAIN/admin`

Sign in with the Supabase admin user.

## 6. Packages
The Packages tab lets you:
- add packages
- edit packages
- publish/unpublish
- mark featured
- change prices
- change descriptions
- change highlights
- add image URLs

## 7. Gallery
The Gallery tab lets you upload JPG/PNG/WebP/AVIF images to Supabase Storage and delete them.

Uploaded gallery images are stored in the public `gallery` bucket.

## 8. Public website
When Supabase is configured, the public website reads published packages, destinations and gallery items from Supabase. If the environment variables are missing, the existing demo/mock content remains available.

## Render
Keep this as a Render Static Site:

Build:
`npm install && npm run build`

Publish:
`dist`
