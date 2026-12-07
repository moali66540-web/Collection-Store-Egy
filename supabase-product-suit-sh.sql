-- منتج سوت S-H — شغّل هذا الملف في Supabase > SQL Editor بعد تشغيل supabase-setup.sql.
-- يضيف المنتج أو يحدّثه إذا كان موجوداً، ويحافظ على بقية المنتجات وروابط المتجر.
-- بعد رفع الصورة إلى Storage > product-images، استخدم أمر UPDATE في آخر الملف لوضع رابطها العام.

do $$
declare
  product_data jsonb := jsonb_build_object(
    'id', 'suit-sh-001',
    'name', 'سوت S-H',
    'category', 'women',
    'price', 900,
    'description', 'سوت حريمي 3 قطع (جاكت وتوب وإسكيرت) بإطلالة راقية تخطف العين. مناسب للخروجات والشغل والمشاوير المهمة، ويمكن تنسيقه بأكثر من طريقة. خامة الجاكت: جوخ بيدبول مستورد. خامة الإسكيرت: سويدي شمواه مستورد. خامة التوب: شعيرات قطن مستورد عالي الجودة. المقاس: ون سايز، مناسب من 55 إلى 85 كجم.',
    'images', jsonb_build_array()
  );
begin
  insert into public.storefront_data (id, products, links)
  values (1, jsonb_build_array(product_data), '[]'::jsonb)
  on conflict (id) do update
  set products = (
    select coalesce(
      jsonb_agg(
        case
          when item ->> 'id' = product_data ->> 'id' then product_data
          else item
        end
        order by position
      ),
      '[]'::jsonb
    )
    from jsonb_array_elements(coalesce(public.storefront_data.products, '[]'::jsonb))
      with ordinality as existing(item, position)
  ) || case
    when exists (
      select 1
      from jsonb_array_elements(coalesce(public.storefront_data.products, '[]'::jsonb)) as existing(item)
      where item ->> 'id' = product_data ->> 'id'
    ) then '[]'::jsonb
    else jsonb_build_array(product_data)
  end,
  updated_at = now();
end $$;

-- بعد رفع صورة المنتج إلى bucket باسم product-images، استبدل الرابط أدناه بالرابط العام للصورة:
-- update public.storefront_data
-- set products = (
--   select jsonb_agg(
--     case when item ->> 'id' = 'suit-sh-001'
--       then jsonb_set(item, '{images}', jsonb_build_array('PASTE_PUBLIC_IMAGE_URL_HERE'))
--       else item
--     end
--     order by position
--   )
--   from jsonb_array_elements(products) with ordinality as product(item, position)
-- ), updated_at = now()
-- where id = 1;
