-- Deleting a login in the dashboard or SQL Editor failed for an account with synced data: the
-- cascade's deletions bumped sync_state for a user who was already gone. delete_my_account
-- was unaffected, since it sets `tern.erasing`. Both functions now skip a missing user too.

create or replace function tern.note_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('tern.erasing', true) = 'on'
     or not exists (select 1 from auth.users u where u.id = old.user_id) then
    return old;
  end if;
  insert into tern.sync_deletions (user_id, tbl, key)
  values (old.user_id, tg_table_name, tern.row_key(tg_table_name, to_jsonb(old)))
  on conflict (user_id, tbl, key) do update set deleted_at = now();
  return old;
end;
$$;

create or replace function tern.note_sync_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('tern.erasing', true) = 'on' then
    return null;
  end if;
  insert into tern.sync_state (user_id, version)
  select distinct c.user_id, 1 from changed_rows c
  where exists (select 1 from auth.users u where u.id = c.user_id)
  on conflict (user_id) do update set version = tern.sync_state.version + 1;
  return null;
end;
$$;

-- Keys left behind by any login removed before this.
delete from tern.sync_deletions d
where not exists (select 1 from auth.users u where u.id = d.user_id);

-- Now that nothing notes a row for a missing user, keys can go with their login.
alter table tern.sync_deletions drop constraint if exists sync_deletions_user_fkey;
alter table tern.sync_deletions
  add constraint sync_deletions_user_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;

revoke all on function tern.note_deletion() from public, anon;
revoke all on function tern.note_sync_change() from public, anon;
