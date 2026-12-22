-- TaskFlow database setup for Supabase.
-- Run this once in the Supabase SQL editor for a new project.
-- Existing projects should run migrations/0002_optional_features.sql.
--
-- The FastAPI backend uses the server-only secret key, which bypasses RLS.
-- RLS is still enabled, with no policies, so direct table access with the
-- public key is denied. All list and item access must go through the API.

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  created_at timestamptz default now(),
  share_token uuid unique
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists on delete cascade,
  text text not null,
  done boolean not null default false,
  due_date date,
  position bigint not null default 0,
  created_at timestamptz default now()
);

create index if not exists lists_user_id_idx on public.lists (user_id);
create index if not exists items_list_position_idx on public.items (list_id, position);

alter table public.lists enable row level security;
alter table public.items enable row level security;

-- The backend's secret key maps to service_role. It needs DML privileges on
-- these tables even though it bypasses RLS.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.lists, public.items to service_role;
grant usage, select on all sequences in schema public to service_role;

-- New tables created later by the SQL editor (as postgres) get the same
-- service_role access automatically.
alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges for role postgres in schema public
  grant usage, select on sequences to service_role;

notify pgrst, 'reload schema';
