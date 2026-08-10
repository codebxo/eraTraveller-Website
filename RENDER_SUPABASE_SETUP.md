# eraTraveller - Render Free + Supabase setup

## Render Static Site
Build Command:
npm install && npm run build

Publish Directory:
dist

The project is a client-side Vite/TanStack Router SPA. Configure a Render rewrite:
`/*` -> `/index.html` with status 200.

## Environment Variables
VITE_SUPABASE_URL=<Supabase Project URL>
VITE_SUPABASE_ANON_KEY=<Supabase publishable/anon key>

Do not expose the Supabase service_role/secret key in VITE_* variables.

## Admin
Open `/admin`. Create the admin user in Supabase Authentication > Users.

## Database
Run `supabase/schema.sql` in Supabase SQL Editor. The policy syntax has been corrected so update/delete are separate policies and unsupported CREATE POLICY IF NOT EXISTS statements are replaced with DROP + CREATE.
