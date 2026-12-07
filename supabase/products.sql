-- جدول المنتجات لمتجر Collection Store Egy
-- شغّل هذا الملف في Supabase Dashboard > SQL Editor.
-- ارفع صور المنتجات إلى Supabase Storage، ثم خزّن رابط الصورة في image_url.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  price numeric(10, 2) not null check (price >= 0),
  description text,
  created_at timestamptz not null default now()
);
