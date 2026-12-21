-- IndustrialLab v0.6: aplicar uma única vez num projeto Supabase de desenvolvimento.
-- Depois aplicar 002_cloud.sql. Não inclui chaves ou credenciais.
begin;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 100),
  created_at timestamptz not null default now()
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  project_type text not null check (project_type in ('installation','motor','plc','conveyor','pump','process','custom')),
  schema_version integer not null default 1 check (schema_version = 1),
  -- Armazena os domínios versionados após validação da aplicação.
  modules jsonb not null check (jsonb_typeof(modules) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_owner_updated_idx on public.projects(owner_id,updated_at desc);
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
revoke all on public.profiles,public.projects from anon;
grant select,insert,update,delete on public.profiles,public.projects to authenticated;
create policy profiles_read_own on public.profiles for select to authenticated using (id=(select auth.uid()));
create policy profiles_insert_own on public.profiles for insert to authenticated with check (id=(select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));
create policy profiles_delete_own on public.profiles for delete to authenticated using (id=(select auth.uid()));
create policy projects_read_own on public.projects for select to authenticated using (owner_id=(select auth.uid()));
create policy projects_insert_own on public.projects for insert to authenticated with check (owner_id=(select auth.uid()));
create policy projects_update_own on public.projects for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create policy projects_delete_own on public.projects for delete to authenticated using (owner_id=(select auth.uid()));
create or replace function public.industriallab_touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger projects_touch_updated_at before update on public.projects
for each row execute function public.industriallab_touch_updated_at();
commit;
