-- Run this once in Supabase Dashboard > SQL Editor.
-- Public visitors can read products and links. Only authenticated Supabase users can write.
-- Never add a service_role key to the website.

create table if not exists public.storefront_data (
  id smallint primary key check (id = 1),
  products jsonb not null default '[]'::jsonb,
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.storefront_data enable row level security;
grant select on public.storefront_data to anon, authenticated;
grant insert, update on public.storefront_data to authenticated;

drop policy if exists "Anyone can read storefront data" on public.storefront_data;
create policy "Anyone can read storefront data"
  on public.storefront_data for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admins can insert storefront data" on public.storefront_data;
create policy "Authenticated admins can insert storefront data"
  on public.storefront_data for insert
  to authenticated
  with check (id = 1);

drop policy if exists "Authenticated admins can update storefront data" on public.storefront_data;
create policy "Authenticated admins can update storefront data"
  on public.storefront_data for update
  to authenticated
  using (id = 1)
  with check (id = 1);

-- Product photos uploaded by the integration are publicly readable, but only signed-in users can upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Anyone can view product images" on storage.objects;
create policy "Anyone can view product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated admins can upload product images" on storage.objects;
create policy "Authenticated admins can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');
