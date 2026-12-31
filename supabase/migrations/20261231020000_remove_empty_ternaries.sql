-- A ternary goes when its last member does. Only ternary_leave did this, so deleting the
-- account of a last member left the ternary, its name and its invite code behind.

create or replace function tern.drop_empty_ternary()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Locked first, so members going at once, or someone joining, are seen by the check below.
  perform 1 from tern.ternaries where id = old.ternary_id for update;
  if not exists (select 1 from tern.ternary_members m where m.ternary_id = old.ternary_id) then
    delete from tern.ternaries where id = old.ternary_id;
  end if;
  return old;
end;
$$;

revoke all on function tern.drop_empty_ternary() from public, anon, authenticated;

create or replace trigger ternary_members_drop_empty
  after delete on tern.ternary_members
  for each row execute function tern.drop_empty_ternary();

-- Any already left behind.
delete from tern.ternaries t
where not exists (select 1 from tern.ternary_members m where m.ternary_id = t.id);
