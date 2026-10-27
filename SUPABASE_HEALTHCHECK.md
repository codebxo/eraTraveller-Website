# Scheduled Supabase database health check

The GitHub Actions workflow reads at most one published package ID twice daily,
independently of website visitors. It uses the existing public API permissions and
does not insert, update or delete database records. No database migration is needed.

## Activate

1. In this repository's **Settings → Secrets and variables → Actions**, add:
   - `SUPABASE_URL`: the same project URL as `VITE_SUPABASE_URL`.
   - `SUPABASE_ANON_KEY`: the same public anon key as `VITE_SUPABASE_ANON_KEY`.
     Do not use a service-role or secret key.
2. Push `.github/workflows/supabase-healthcheck.yml` and the checker script to `main`.
3. Open **Actions → Supabase database health check → Run workflow**.
4. Confirm the run succeeds and its Summary reports a healthy database read.

Schedule: **03:23 and 15:23 UTC**, equivalent to **08:53 and 20:53 India time**.
Scheduled workflows use the default branch. This checker needs no npm install or
website build. The workflow has read-only repository access and a three-minute limit.

## Failure handling and monitoring

- Each database request times out after 15 seconds.
- Network failures, timeouts, rate limits and server errors retry up to three times,
  with increasing delays. Authentication, permissions and missing-table errors fail
  immediately.
- Unexpected response bodies fail the check, so an unrelated HTTP 200 is not treated
  as a healthy database.
- The Actions log and run Summary show results without printing keys or package IDs.
- Enable GitHub Actions failure notifications for the account responsible for this
  workflow. Notifications depend on that user's GitHub settings; this implementation
  does not configure a separate email, SMS, or missing-run alert service.
- Check the Actions run history to confirm the schedule continues running. GitHub can
  delay scheduled jobs. Public repositories can have schedules disabled after 60 days
  without repository activity. See [GitHub's schedule documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

This generates database activity but is not a guarantee against Free plan inactivity
pausing, and it cannot resume an already paused project. Supabase documents no automatic
inactivity pausing for paid projects. For a production availability commitment, use a
paid plan and independent monitoring. See [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing).

## Local checks

With the existing `.env.local`:

```sh
npm run supabase:healthcheck
```

Check retry behavior and failure handling without contacting the database:

```sh
npm run verify:supabase-healthcheck
```
