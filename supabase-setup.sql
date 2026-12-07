-- Run this once in Supabase Dashboard > SQL Editor.
-- Public visitors can read products and links. Only allowlisted Supabase Auth users can write.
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

-- Keep this allowlist controlled from the Supabase SQL Editor, not the public website.
create table if not exists public.storefront_admins (
  email text primary key check (email = lower(email))
);
alter table public.storefront_admins enable row level security;
revoke all on public.storefront_admins from anon, authenticated;

-- The store owner is permitted by default; add other verified Supabase Auth emails here.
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

-- Product photos are public to view, but only allowlisted admins may upload.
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
  with check (bucket_id = 'product-images' and (select public.is_storefront_admin()));
