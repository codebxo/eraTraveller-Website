-- Additive upgrade. Apply once to the existing eraTraveller Supabase project.
-- Uses the existing private-admin model: public signups MUST remain disabled.
begin;

create table if not exists public.site_content (
  id text primary key check (id in ('draft', 'published')),
  body jsonb not null check (jsonb_typeof(body) = 'object'),
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);

create or replace function public.touch_site_content()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  new.revision = old.revision + 1;
  return new;
end;
$$;

drop trigger if exists site_content_revision on public.site_content;
create trigger site_content_revision before update on public.site_content
for each row execute function public.touch_site_content();

alter table public.site_content enable row level security;
drop policy if exists "public read published content" on public.site_content;
create policy "public read published content" on public.site_content for select to anon using (id = 'published');
drop policy if exists "admin manage site content" on public.site_content;
create policy "admin manage site content" on public.site_content for all to authenticated using (true) with check (true);
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;

commit;
