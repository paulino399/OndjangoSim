-- Depois de 001_foundation.sql, aplicar uma única vez num projeto Supabase de desenvolvimento.
begin;
alter table public.projects add constraint projects_id_owner_unique unique (id,owner_id);
create table public.project_shares (
 project_id uuid not null,
 owner_id uuid not null default auth.uid(),
 recipient_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(project_id,recipient_id),
 foreign key(project_id,owner_id) references public.projects(id,owner_id) on delete cascade,
 check(owner_id<>recipient_id)
);
alter table public.project_shares enable row level security;
revoke all on public.project_shares from anon;
grant select,insert,delete on public.project_shares to authenticated;
create policy shares_read on public.project_shares for select to authenticated
 using (owner_id=(select auth.uid()) or recipient_id=(select auth.uid()));
create policy shares_insert on public.project_shares for insert to authenticated
 with check (owner_id=(select auth.uid()));
create policy shares_delete on public.project_shares for delete to authenticated
 using (owner_id=(select auth.uid()));
create policy projects_shared_read on public.projects for select to authenticated
 using (exists(select 1 from public.project_shares s where s.project_id=projects.id and s.recipient_id=(select auth.uid())));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('industriallab-backups','industriallab-backups',false,5242880,array['application/json'])
on conflict (id) do nothing;
create policy backups_read on storage.objects for select to authenticated
 using (bucket_id='industriallab-backups' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy backups_insert on storage.objects for insert to authenticated
 with check (bucket_id='industriallab-backups' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy backups_update on storage.objects for update to authenticated
 using (bucket_id='industriallab-backups' and (storage.foldername(name))[1]=(select auth.uid())::text)
 with check (bucket_id='industriallab-backups' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy backups_delete on storage.objects for delete to authenticated
 using (bucket_id='industriallab-backups' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
