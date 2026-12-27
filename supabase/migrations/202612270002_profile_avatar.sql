begin;

-- O nome já está em profiles.full_name. As políticas existentes isolam os perfis.
alter table public.profiles add column avatar_id uuid;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('vesteview-avatars','vesteview-avatars',false,524288,array['image/jpeg']);

create policy vv_avatar_read on storage.objects for select to authenticated
using (bucket_id='vesteview-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

create policy vv_avatar_create on storage.objects for insert to authenticated
with check (bucket_id='vesteview-avatars'
  and (storage.foldername(name))[1]=(select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]jpg$');

create policy vv_avatar_delete on storage.objects for delete to authenticated
using (bucket_id='vesteview-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

notify pgrst, 'reload schema';
commit;
