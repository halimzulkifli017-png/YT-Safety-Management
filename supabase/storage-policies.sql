-- Supabase Storage policies for PDF buckets (run in Supabase SQL Editor)
--
-- First, create two PRIVATE buckets in Supabase Dashboard:
--   1) user-reports
--   2) admin-files
--
-- Then run this SQL.

-- USER REPORTS BUCKET:
-- Upload path must be: {user_id}/{uuid}.pdf
drop policy if exists "user-reports insert own folder" on storage.objects;
create policy "user-reports insert own folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'user-reports'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "user-reports read own or admin" on storage.objects;
create policy "user-reports read own or admin"
on storage.objects for select
to authenticated
using (
  bucket_id = 'user-reports'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin(auth.uid())
  )
);

-- ADMIN FILES BUCKET:
drop policy if exists "admin-files read authed" on storage.objects;
create policy "admin-files read authed"
on storage.objects for select
to authenticated
using (bucket_id = 'admin-files');

drop policy if exists "admin-files insert admin" on storage.objects;
create policy "admin-files insert admin"
on storage.objects for insert
to authenticated
with check (bucket_id = 'admin-files' and public.is_admin(auth.uid()));

