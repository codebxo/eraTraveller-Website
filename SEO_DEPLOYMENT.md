# SEO publishing notes

The production build generates HTML for every public page and currently published tour. It also creates matching canonical URLs, page descriptions, logo-only social cards, travel agency and tour schema, `robots.txt`, `sitemap.xml`, and `404.html`. The build reads the public catalogue from the configured Supabase or REST API; a failed request stops the build instead of shipping an incomplete sitemap.

Set `VITE_SITE_URL` to the chosen public website origin if it differs from `https://www.eratraveller.com`. Use the same origin for all canonical tags and sitemap entries.

New and changed tours need a production build and deploy before direct links, search snippets, and the sitemap reflect the change. The current host is a static site, so publishing in the content studio alone does not create a new HTML file.

The Render and Vercel configs serve generated page files directly. If the Render service has a dashboard-managed `/*` → `/index.html` rewrite from the previous single-page app, remove it; that old rule turns unknown URLs into homepage responses. Render retains dashboard rules that are absent from a Blueprint, so verify the rules in the dashboard after syncing this Blueprint.

After deployment, check the live sitemap URL in Google Search Console and re-scrape a public page in each social platform when updating share cards.
