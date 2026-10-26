-- Private CMS working copies for package, destination, gallery, and review lists.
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
