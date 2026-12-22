-- Optional features migration for existing TaskFlow projects.
-- Adds due dates, item ordering, and read-only share links.

begin;

alter table public.items add column if not exists due_date date;
alter table public.items add column if not exists position bigint;

-- Backfill positions for any existing items, keeping their current order.
update public.items as item
set position = ranked.position
from (
  select
    id,
    row_number() over (partition by list_id order by created_at, id) - 1 as position
  from public.items
  where position is null
) as ranked
where item.id = ranked.id
  and item.position is null;

alter table public.items alter column position set default 0;
alter table public.items alter column position set not null;

alter table public.lists add column if not exists share_token uuid;

create unique index if not exists lists_share_token_key on public.lists (share_token);
create index if not exists lists_user_id_idx on public.lists (user_id);
create index if not exists items_list_position_idx on public.items (list_id, position);

notify pgrst, 'reload schema';

commit;
