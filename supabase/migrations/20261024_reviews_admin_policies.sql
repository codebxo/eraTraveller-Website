-- Let the authenticated CMS read submitted reviews and insert approved
-- legacy testimonials. Public submissions still must remain pending.
drop policy if exists "authenticated review reads" on public.reviews;
create policy "authenticated review reads" on public.reviews
  for select to authenticated
  using (true);

drop policy if exists "authenticated review inserts" on public.reviews;
create policy "authenticated review inserts" on public.reviews
  for insert to authenticated
  with check (true);

-- Record one-time starter imports so intentionally deleted defaults stay gone.
create table if not exists public.cms_seed_state (
  id text primary key check (id in ('packages', 'destinations', 'gallery', 'reviews')),
  initialized_at timestamptz not null default now()
);

alter table public.cms_seed_state enable row level security;
drop policy if exists "authenticated manage CMS seed state" on public.cms_seed_state;
create policy "authenticated manage CMS seed state" on public.cms_seed_state
  for all to authenticated
  using (true) with check (true);
grant select, insert, update on public.cms_seed_state to authenticated;

-- These collections already received their starter import in the prior CMS
-- build. Preserve an intentionally empty collection after this migration.
insert into public.cms_seed_state (id)
values ('packages'), ('destinations'), ('gallery')
on conflict (id) do nothing;
