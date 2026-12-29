insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('paralax', 'paralax', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Public read catalog images'
  ) then
    create policy "Public read catalog images"
      on storage.objects
      for select
      to public
      using (bucket_id in ('products', 'paralax'));
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Authenticated upload own catalog images'
  ) then
    create policy "Authenticated upload own catalog images"
      on storage.objects
      for insert
      to authenticated
      with check (
        bucket_id in ('products', 'paralax')
        and (storage.foldername(name))[1] = (select auth.uid())::text
      );
  end if;
end
$$;
