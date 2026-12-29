-- Publish message receipt updates so senders see purple sent/read ticks update live.
-- Row-level security on message_receipts continues to control which receipt rows each member can observe.
do $migration$
begin
  if to_regclass('public.message_receipts') is not null
     and exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'message_receipts'
     ) then
    execute 'alter publication supabase_realtime add table public.message_receipts';
  end if;
end
$migration$;
