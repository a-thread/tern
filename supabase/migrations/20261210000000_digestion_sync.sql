-- Digestion syncs like every other table (20261129000000_phone_first_sync.sql). Its migration
-- left it out of sync_tables, so sync_push refused it and, once an account logged digestion,
-- every push failed. This gives it what that migration's loop gave the others.

insert into tern.sync_tables (name, key_columns, conflict_columns) values
  ('digestion_entries', '{id}', '{id}');

alter table tern.digestion_entries add column synced_at timestamptz not null default now();
create index digestion_entries_synced_idx on tern.digestion_entries (user_id, synced_at);

create trigger digestion_entries_synced_at
  before insert or update on tern.digestion_entries
  for each row execute function tern.stamp_synced_at();
create trigger digestion_entries_note_deletion
  after delete on tern.digestion_entries
  for each row execute function tern.note_deletion();
create trigger digestion_entries_clear_deletion
  after insert on tern.digestion_entries
  for each row execute function tern.clear_deletion();
create trigger digestion_entries_count_insert
  after insert on tern.digestion_entries
  referencing new table as changed_rows
  for each statement execute function tern.note_sync_change();
create trigger digestion_entries_count_update
  after update on tern.digestion_entries
  referencing new table as changed_rows
  for each statement execute function tern.note_sync_change();
create trigger digestion_entries_count_delete
  after delete on tern.digestion_entries
  referencing old table as changed_rows
  for each statement execute function tern.note_sync_change();
