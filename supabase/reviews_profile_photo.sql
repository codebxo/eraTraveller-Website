-- eraTraveller: profile-photo-only review migration
-- Run this if you only want to migrate the reviews table without running the full schema.sql.

create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  profile_photo_url text,
  rating integer not null default 5 check (rating between 1 and 5),
  text text not null,
  package_name text not null default '',
  destination text not null default '',
  travel_date text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reviews add column if not exists profile_photo_url text;

-- Preserve an old profile photo if the old column was used.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='reviews' and column_name='photo') then
    execute 'update public.reviews set profile_photo_url = photo where profile_photo_url is null and photo is not null';
  end if;
end $$;

alter table public.reviews drop column if exists travel_photo;
alter table public.reviews drop column if exists photo;

alter table public.reviews enable row level security;

-- Public can read approved reviews only.
drop policy if exists "public read approved reviews" on public.reviews;
create policy "public read approved reviews" on public.reviews for select using (status = 'approved');

-- Visitors can submit pending reviews.
drop policy if exists "public submit reviews" on public.reviews;
create policy "public submit reviews" on public.reviews for insert to anon, authenticated with check (status = 'pending');

-- Authenticated admin can moderate reviews.
drop policy if exists "authenticated review updates" on public.reviews;
create policy "authenticated review updates" on public.reviews for update to authenticated using (true) with check (true);

drop policy if exists "authenticated review deletes" on public.reviews;
create policy "authenticated review deletes" on public.reviews for delete to authenticated using (true);

-- One public bucket for profile photos. No other review-photo bucket is required by the frontend.
insert into storage.buckets (id, name, public)
values ('review-photos', 'review-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "public read review photos" on storage.objects;
create policy "public read review photos" on storage.objects for select using (bucket_id = 'review-photos');

drop policy if exists "public upload review photos" on storage.objects;
create policy "public upload review photos" on storage.objects for insert to anon, authenticated with check (bucket_id = 'review-photos');

drop policy if exists "authenticated delete review photos" on storage.objects;
create policy "authenticated delete review photos" on storage.objects for delete to authenticated using (bucket_id = 'review-photos');
