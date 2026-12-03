-- Joining shows which birds are already flown, so you can choose a free one. Until now you
-- couldn't see them before joining, and got the first free one if yours was taken.
--
-- ternary_taken_looks(code): the looks (0 to 7) flown in the ternary with that invite code,
-- or null when no ternary has it. Only the looks: no names, and nothing else about the
-- ternary. Anyone who has the code could join it anyway, and joining already says whether
-- a code exists, so this tells them nothing more.

create function tern.ternary_taken_looks(p_code text)
returns smallint[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  if not tern.has_plus() then raise exception 'Ternaries need Tern Plus'; end if;
  select id into target from tern.ternaries where invite_code = upper(trim(p_code));
  if target is null then return null; end if;
  -- Everyone's, including people who'd be hidden from you: their look is taken all the same.
  return coalesce(
    (select array_agg(m.look order by m.look) from tern.ternary_members m where m.ternary_id = target),
    '{}'::smallint[]
  );
end;
$$;

revoke all on function tern.ternary_taken_looks(text) from public, anon;
grant execute on function tern.ternary_taken_looks(text) to authenticated;
