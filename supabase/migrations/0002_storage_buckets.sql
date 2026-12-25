-- IZZA ECOMMERCE: Supabase Storage Bucket & Policies

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'izza-media',
  'izza-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

drop policy if exists "Public can view IZZA media" on storage.objects;
create policy "Public can view IZZA media"
  on storage.objects for select
  using (bucket_id = 'izza-media');

drop policy if exists "Admins can upload IZZA media" on storage.objects;
create policy "Admins can upload IZZA media"
  on storage.objects for insert
  with check (bucket_id = 'izza-media' and public.is_admin());

drop policy if exists "Admins can update IZZA media" on storage.objects;
create policy "Admins can update IZZA media"
  on storage.objects for update
  using (bucket_id = 'izza-media' and public.is_admin())
  with check (bucket_id = 'izza-media' and public.is_admin());

drop policy if exists "Admins can delete IZZA media" on storage.objects;
create policy "Admins can delete IZZA media"
  on storage.objects for delete
  using (bucket_id = 'izza-media' and public.is_admin());
