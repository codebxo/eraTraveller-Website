-- eraTraveller Supabase setup
-- Run this entire file in Supabase SQL Editor.
-- Then create ONE admin user in Authentication > Users.
-- Disable public signups in Authentication > Providers/Settings.

create extension if not exists pgcrypto;

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  destination text not null default '',
  country text not null default '',
  categories text[] not null default '{}',
  days integer not null default 1,
  nights integer not null default 0,
  price numeric not null default 0,
  discount_price numeric,
  rating numeric not null default 0,
  review_count integer not null default 0,
  popularity integer not null default 0,
  created_at timestamptz not null default now(),
  short_description text not null default '',
  overview text not null default '',
  highlights text[] not null default '{}',
  images text[] not null default '{}',
  itinerary jsonb not null default '[]'::jsonb,
  hotel text not null default '',
  transportation text not null default '',
  flight_info text not null default '',
  availability text not null default '',
  included text[] not null default '{}',
  excluded text[] not null default '{}',
  important_info text[] not null default '{}',
  terms text[] not null default '{}',
  cancellation_policy text[] not null default '{}',
  faq jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  homepage_placements jsonb not null default '{}'::jsonb,
  published boolean not null default true
);

create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  country text not null default '',
  image text not null default '',
  package_count integer not null default 0,
  blurb text not null default ''
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image text not null,
  title text not null default '',
  destination text not null default '',
  category text not null default 'Tours',
  description text not null default '',
  created_at timestamptz not null default now()
);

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

-- Align older installations with the profile-photo-only review model.
alter table public.reviews add column if not exists profile_photo_url text;

do $$
begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='reviews' and column_name='photo') then
    execute 'update public.reviews set profile_photo_url = photo where profile_photo_url is null and photo is not null';
  end if;
end $$;

alter table public.reviews drop column if exists travel_photo;
alter table public.reviews drop column if exists photo;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  name text not null,
  phone text not null,
  email text not null,
  request text not null,
  payload jsonb,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

create table if not exists public.ticket_requests (
  id uuid primary key default gen_random_uuid(),
  from_city text,
  to_city text,
  departure_date text,
  return_date text,
  adults integer,
  children integer,
  infants integer,
  trip_type text,
  name text,
  phone text,
  email text,
  special_request text,
  created_at timestamptz not null default now()
);

alter table public.packages enable row level security;
alter table public.destinations enable row level security;
alter table public.gallery enable row level security;
alter table public.reviews enable row level security;
alter table public.enquiries enable row level security;
alter table public.ticket_requests enable row level security;

-- Public read access.
drop policy if exists "public read published packages" on public.packages;
create policy "public read published packages" on public.packages for select using (published = true);

drop policy if exists "public read destinations" on public.destinations;
create policy "public read destinations" on public.destinations for select using (true);

drop policy if exists "public read gallery" on public.gallery;
create policy "public read gallery" on public.gallery for select using (true);

drop policy if exists "public read approved reviews" on public.reviews;
create policy "public read approved reviews" on public.reviews for select using (status = 'approved');

-- Logged-in admin writes. Disable public signup so only your manually-created admin account can authenticate.
drop policy if exists "authenticated package writes" on public.packages;
create policy "authenticated package writes" on public.packages for all to authenticated using (true) with check (true);

drop policy if exists "authenticated gallery writes" on public.gallery;
create policy "authenticated gallery writes" on public.gallery for all to authenticated using (true) with check (true);

drop policy if exists "authenticated destination writes" on public.destinations;
create policy "authenticated destination writes" on public.destinations for all to authenticated using (true) with check (true);

drop policy if exists "public submit reviews" on public.reviews;
create policy "public submit reviews" on public.reviews for insert to anon, authenticated with check (status = 'pending');

drop policy if exists "authenticated review updates" on public.reviews;
create policy "authenticated review updates" on public.reviews
  for update to authenticated
  using (true) with check (true);

drop policy if exists "authenticated review reads" on public.reviews;
create policy "authenticated review reads" on public.reviews
  for select to authenticated
  using (true);

drop policy if exists "authenticated review inserts" on public.reviews;
create policy "authenticated review inserts" on public.reviews
  for insert to authenticated
  with check (true);

create table if not exists public.cms_seed_state (
  id text primary key check (id in ('packages', 'destinations', 'gallery', 'reviews')),
  initialized_at timestamptz not null default now()
);
alter table public.cms_seed_state enable row level security;
drop policy if exists "authenticated manage CMS seed state" on public.cms_seed_state;
create policy "authenticated manage CMS seed state" on public.cms_seed_state
  for all to authenticated using (true) with check (true);
grant select, insert, update on public.cms_seed_state to authenticated;

drop policy if exists "authenticated review deletes" on public.reviews;
create policy "authenticated review deletes" on public.reviews
  for delete to authenticated
  using (true);

drop policy if exists "public insert enquiries" on public.enquiries;
create policy "public insert enquiries" on public.enquiries
  for insert to anon, authenticated
  with check (true);
drop policy if exists "public insert ticket requests" on public.ticket_requests;
create policy "public insert ticket requests" on public.ticket_requests
  for insert to anon, authenticated
  with check (true);

-- Public image bucket.
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

drop policy if exists "public read gallery objects" on storage.objects;
create policy "public read gallery objects" on storage.objects for select using (bucket_id = 'gallery');

drop policy if exists "authenticated upload gallery objects" on storage.objects;
create policy "authenticated upload gallery objects" on storage.objects for insert to authenticated with check (bucket_id = 'gallery');

drop policy if exists "authenticated update gallery objects" on storage.objects;
create policy "authenticated update gallery objects" on storage.objects for update to authenticated using (bucket_id = 'gallery') with check (bucket_id = 'gallery');

drop policy if exists "authenticated delete gallery objects" on storage.objects;
create policy "authenticated delete gallery objects" on storage.objects for delete to authenticated using (bucket_id = 'gallery');

-- Additional request-management and image-upload policies used by the admin dashboard.
alter table public.ticket_requests add column if not exists status text not null default 'New';

-- Admin access to customer enquiries and ticket requests.
drop policy if exists "authenticated enquiry reads" on public.enquiries;
create policy "authenticated enquiry reads" on public.enquiries for select to authenticated using (true);
drop policy if exists "authenticated enquiry updates" on public.enquiries;
create policy "authenticated enquiry updates" on public.enquiries for update to authenticated using (true) with check (true);
drop policy if exists "authenticated enquiry deletes" on public.enquiries;
create policy "authenticated enquiry deletes" on public.enquiries for delete to authenticated using (true);

drop policy if exists "authenticated ticket reads" on public.ticket_requests;
create policy "authenticated ticket reads" on public.ticket_requests for select to authenticated using (true);
drop policy if exists "authenticated ticket updates" on public.ticket_requests;
create policy "authenticated ticket updates" on public.ticket_requests for update to authenticated using (true) with check (true);
drop policy if exists "authenticated ticket deletes" on public.ticket_requests;
create policy "authenticated ticket deletes" on public.ticket_requests for delete to authenticated using (true);

-- Public buckets for package and review photos. Uploads remain admin-only.
insert into storage.buckets (id, name, public) values ('package-images', 'package-images', true)
on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('review-photos', 'review-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "public read package images" on storage.objects;
create policy "public read package images" on storage.objects for select using (bucket_id = 'package-images');
drop policy if exists "authenticated upload package images" on storage.objects;
create policy "authenticated upload package images" on storage.objects for insert to authenticated with check (bucket_id = 'package-images');
drop policy if exists "authenticated delete package images" on storage.objects;
create policy "authenticated delete package images" on storage.objects for delete to authenticated using (bucket_id = 'package-images');

drop policy if exists "public read review photos" on storage.objects;
create policy "public read review photos" on storage.objects for select using (bucket_id = 'review-photos');
drop policy if exists "public upload review photos" on storage.objects;
create policy "public upload review photos" on storage.objects for insert to anon, authenticated with check (bucket_id = 'review-photos');
drop policy if exists "authenticated delete review photos" on storage.objects;
create policy "authenticated delete review photos" on storage.objects for delete to authenticated using (bucket_id = 'review-photos');

-- Private CMS working copies for package, destination, gallery and review lists.
create table if not exists public.cms_collection_drafts (
  collection text primary key check (
    collection in ('packages', 'destinations', 'gallery', 'reviews')
  ),
  body jsonb not null check (jsonb_typeof(body) = 'array'),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_cms_collection_draft()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cms_collection_drafts_updated_at on public.cms_collection_drafts;
create trigger cms_collection_drafts_updated_at
before update on public.cms_collection_drafts
for each row execute function public.touch_cms_collection_draft();

alter table public.cms_collection_drafts enable row level security;
drop policy if exists "authenticated manage CMS collection drafts" on public.cms_collection_drafts;
create policy "authenticated manage CMS collection drafts"
  on public.cms_collection_drafts
  for all to authenticated
  using (true) with check (true);
grant select, insert, update, delete on public.cms_collection_drafts to authenticated;
