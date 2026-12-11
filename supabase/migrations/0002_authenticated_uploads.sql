-- ============================================================
-- BIUST Insight - open uploads to every signed-in user
-- Run after 0001_init.sql.
-- ============================================================
--
-- Uploads are still created through the `uploadDocument` server action, which
-- validates the module code, category and file size before writing. These
-- policies make sure the action also works when it falls back to the caller's
-- session (i.e. when SUPABASE_SERVICE_ROLE_KEY is not configured).
--
-- Update/delete remain restricted to admins in 0001_init.sql.

drop policy if exists "Admins insert courses" on public.courses;
drop policy if exists "Authenticated insert courses" on public.courses;
create policy "Authenticated insert courses" on public.courses
  for insert to authenticated with check (true);

drop policy if exists "Admins insert documents" on public.documents;
drop policy if exists "Authenticated insert documents" on public.documents;
create policy "Authenticated insert documents" on public.documents
  for insert to authenticated with check (true);

drop policy if exists "Admins upload course content" on storage.objects;
drop policy if exists "Authenticated upload course content" on storage.objects;
create policy "Authenticated upload course content" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'course-content');
