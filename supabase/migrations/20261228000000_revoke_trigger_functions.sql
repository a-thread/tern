-- The sync triggers' functions run as their owner, so nobody else needs execute on them.
-- Triggers fire without it, so sync works as before for every app version.
revoke all on function tern.note_deletion() from public, anon;
revoke all on function tern.clear_deletion() from public, anon;
revoke all on function tern.note_sync_change() from public, anon;
