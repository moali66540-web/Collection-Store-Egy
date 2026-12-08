-- Collection Store Supabase setup
-- Paste this whole file into Supabase Dashboard > SQL Editor and run it.
-- Public visitors can read products and links. Only allowlisted Supabase Auth users can write.
-- Never put a service_role key in the website.

create table if not exists public.storefront_data (
  id smallint primary key check (id = 1),
  products jsonb not null default '[]'::jsonb,
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Keep updated_at current whenever an admin changes the store data.
create or replace function public.set_storefront_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists set_storefront_updated_at on public.storefront_data;
create trigger set_storefront_updated_at
  before update on public.storefront_data
  for each row execute function public.set_storefront_updated_at();

alter table public.storefront_data enable row level security;
grant select on public.storefront_data to anon, authenticated;
grant insert, update on public.storefront_data to authenticated;

-- Store data is publicly readable so the storefront works for all visitors.
drop policy if exists "Anyone can read storefront data" on public.storefront_data;
create policy "Anyone can read storefront data"
  on public.storefront_data for select
  to anon, authenticated
  using (true);

-- Manage the admin allowlist only from the Supabase SQL Editor.
create table if not exists public.storefront_admins (
  email text primary key check (email = lower(email))
);
alter table public.storefront_admins enable row level security;
revoke all on public.storefront_admins from anon, authenticated;

-- The owner is allowlisted by default. Add other verified admin emails here as needed.
insert into public.storefront_admins (email)
values ('manoreda683@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_storefront_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.storefront_admins
    where email = lower(auth.jwt() ->> 'email')
  );
$$;
revoke all on function public.is_storefront_admin() from public;
grant execute on function public.is_storefront_admin() to authenticated;

drop policy if exists "Authenticated admins can insert storefront data" on public.storefront_data;
create policy "Authenticated admins can insert storefront data"
  on public.storefront_data for insert
  to authenticated
  with check (id = 1 and (select public.is_storefront_admin()));

drop policy if exists "Authenticated admins can update storefront data" on public.storefront_data;
create policy "Authenticated admins can update storefront data"
  on public.storefront_data for update
  to authenticated
  using (id = 1 and (select public.is_storefront_admin()))
  with check (id = 1 and (select public.is_storefront_admin()));

-- Public, read-only products view. It reflects the latest products in storefront_data.
create or replace view public.storefront_products
with (security_invoker = true)
as
select
  coalesce(nullif(product ->> 'id', ''), 'product-' || product_number::text) as id,
  product ->> 'name' as name,
  product ->> 'category' as category,
  case
    when coalesce(product ->> 'price', '') ~ '^[-+]?[0-9]+([.][0-9]+)?$'
      then (product ->> 'price')::numeric
    else null
  end as price,
  product ->> 'description' as description,
  case
    when jsonb_typeof(product -> 'images') = 'array' then product -> 'images'
    when coalesce(product ->> 'image', '') <> '' then jsonb_build_array(product ->> 'image')
    else '[]'::jsonb
  end as images,
  product as product_data
from public.storefront_data as storefront
cross join lateral jsonb_array_elements(
  case
    when jsonb_typeof(storefront.products) = 'array' then storefront.products
    else '[]'::jsonb
  end
) with ordinality as items(product, product_number)
where storefront.id = 1;
grant select on public.storefront_products to anon, authenticated;

-- Product photos are public to view; only allowlisted admins may upload or manage them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 8388608,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Anyone can view product images" on storage.objects;
create policy "Anyone can view product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated admins can upload product images" on storage.objects;
create policy "Authenticated admins can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and (select public.is_storefront_admin()));

drop policy if exists "Authenticated admins can update product images" on storage.objects;
create policy "Authenticated admins can update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_storefront_admin()))
  with check (bucket_id = 'product-images' and (select public.is_storefront_admin()));

drop policy if exists "Authenticated admins can delete product images" on storage.objects;
create policy "Authenticated admins can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_storefront_admin()));

-- Do not insert an empty storefront_data row here: on first sync the website admin
-- uploads the current local catalog. Public visitors can read it once it is synced.
