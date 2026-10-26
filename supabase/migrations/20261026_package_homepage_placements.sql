-- Explicit homepage placement replaces the old country/duration rules.
-- Existing public card order is retained. Other packages stay in the catalogue.
begin;
alter table public.packages add column if not exists homepage_placements jsonb;

with candidates as (
  select p.id, p.created_at, s.section
  from public.packages p
  cross join lateral (
    select 'saudi' as section where p.country ~* 'saudi'
    union all select 'international' where p.country !~* 'saudi|india' and p.days > 1
    union all select 'kerala' where concat(p.destination, ' ', p.title) ~* 'kerala|munnar|wayanad|kumarakom|varkala|alleppey'
    union all select 'day-tours' where p.days <= 1
  ) s
), ranked as (
  select c.*, row_number() over (partition by section order by p.published desc, c.created_at desc, c.id) as position
  from candidates c join public.packages p on p.id = c.id
), placements as (
  select id, jsonb_object_agg(section, position) as body from ranked
  where section not in ('international', 'kerala') or position <= 4
  group by id
)
update public.packages p
set homepage_placements = coalesce((select body from placements where id = p.id), '{}'::jsonb)
where p.homepage_placements is null;

alter table public.packages alter column homepage_placements set default '{}'::jsonb;
alter table public.packages alter column homepage_placements set not null;
alter table public.packages drop constraint if exists packages_homepage_placements_check;
alter table public.packages add constraint packages_homepage_placements_check check (
  jsonb_typeof(homepage_placements) = 'object'
  and homepage_placements - array['saudi', 'international', 'kerala', 'day-tours'] = '{}'::jsonb
);

-- Saved CMS drafts must retain the same assignments when reopened/published.
do $$ begin
  if to_regclass('public.cms_collection_drafts') is not null then
    update public.cms_collection_drafts d
    set body = coalesce((
      select jsonb_agg(
        case when jsonb_typeof(item->'homepage_placements') = 'object' then item
        else item || jsonb_build_object('homepage_placements', coalesce(p.homepage_placements, '{}'::jsonb)) end
        order by ordinal
      )
      from jsonb_array_elements(d.body) with ordinality as draft(item, ordinal)
      left join public.packages p on p.slug = item->>'slug'
    ), '[]'::jsonb)
    where d.collection = 'packages';
  end if;
end $$;
commit;
