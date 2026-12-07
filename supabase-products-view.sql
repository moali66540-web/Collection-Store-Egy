-- Run supabase-setup.sql first, then run this file in Supabase SQL Editor.
-- This view exposes the products already synced by the website as one row per product.
-- It is read-only and automatically reflects products added, edited, or removed in the website admin.
-- Do not insert an empty storefront_data row here: the website's first sync uploads its current catalog.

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

-- Optional: run this query to check the products currently synced from the website.
-- select id, name, category, price, images from public.storefront_products order by name;
