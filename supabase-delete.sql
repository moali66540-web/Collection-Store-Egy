-- تحذير: هذا الملف يحذف بيانات وإعدادات متجر Collection Store من Supabase نهائيًا.
-- شغّله فقط من Supabase Dashboard > SQL Editor بعد أخذ نسخة احتياطية.
-- يحذف جدول بيانات المتجر، وقائمة المشرفين، وسياسة الوصول، والدالة المرتبطة.
-- لا يحذف ملفات الصور نفسها من التخزين؛ احذفها من Storage يدويًا إذا أردت ذلك.

begin;

drop policy if exists "Anyone can read storefront data" on public.storefront_data;
drop policy if exists "Authenticated admins can insert storefront data" on public.storefront_data;
drop policy if exists "Authenticated admins can update storefront data" on public.storefront_data;

drop table if exists public.storefront_data;
drop table if exists public.storefront_admins;
drop function if exists public.is_storefront_admin();

drop policy if exists "Anyone can view product images" on storage.objects;
drop policy if exists "Authenticated admins can upload product images" on storage.objects;

commit;
