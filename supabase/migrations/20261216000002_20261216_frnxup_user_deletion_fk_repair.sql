-- FRNXUP: allow account deletion without destroying financial, advertising,
-- moderation, or educational history.
--
-- Supabase Auth deletes public.profiles through profiles.id -> auth.users(id)
-- ON DELETE CASCADE. These secondary references previously blocked that chain.
-- Keep the historical rows, but detach the deleted person's identity by making
-- the reference nullable and changing the FK action to ON DELETE SET NULL.

begin;

do $frnxup_delete_fk_repair$
declare
  item record;
  rel regclass;
  parent_rel regclass;
  col_num smallint;
  fk record;
  new_constraint_name text;
begin
  for item in
    select * from (values
      -- Advertising business and campaign ownership: retain campaigns and
      -- business/payment records, but remove their link to the deleted user.
      ('ad_business_accounts', 'owner_user_id', 'public', 'profiles'),
      ('ad_business_accounts', 'closed_by', 'public', 'profiles'),
      ('ad_campaigns', 'owner_user_id', 'public', 'profiles'),
      ('ad_campaigns', 'approved_by', 'public', 'profiles'),
      ('ad_campaign_payments', 'payer_user_id', 'public', 'profiles'),
      ('ad_campaign_payments', 'reviewed_by', 'public', 'profiles'),
      ('ad_budget_ledger', 'created_by', 'public', 'profiles'),
      ('ad_admin_logs', 'admin_user_id', 'public', 'profiles'),
      ('ad_platform_settings', 'updated_by', 'public', 'profiles'),
      ('ad_reports', 'reviewed_by', 'public', 'profiles'),
      -- Edu-AFRIKA question content is retained after its creator leaves.
      ('edu_questions', 'created_by', 'auth', 'users')
    ) as v(table_name, column_name, parent_schema, parent_table)
  loop
    rel := to_regclass(format('public.%I', item.table_name));
    parent_rel := to_regclass(format('%I.%I', item.parent_schema, item.parent_table));
    if rel is null or parent_rel is null then
      continue;
    end if;

    select a.attnum::smallint
      into col_num
      from pg_attribute a
     where a.attrelid = rel
       and a.attname = item.column_name
       and not a.attisdropped;

    if col_num is null then
      continue;
    end if;

    -- SET NULL must be possible for this historical attribution field.
    execute format('alter table %s alter column %I drop not null', rel, item.column_name);

    -- Replace any existing FK on this single attribution column, regardless
    -- of whether the previous action was NO ACTION, RESTRICT, or CASCADE.
    for fk in
      select c.conname
        from pg_constraint c
       where c.contype = 'f'
         and c.conrelid = rel
         and c.confrelid = parent_rel
         and c.conkey = array[col_num]::smallint[]
    loop
      execute format('alter table %s drop constraint %I', rel, fk.conname);
    end loop;

    new_constraint_name := left('frnxup_del_' || item.table_name || '_' || item.column_name || '_fk', 63);
    execute format(
      'alter table %s add constraint %I foreign key (%I) references %s(id) on delete set null',
      rel, new_constraint_name, item.column_name, parent_rel
    );
  end loop;
end
$frnxup_delete_fk_repair$;

commit;

-- Optional diagnostic: lists any remaining FK constraints that still block
-- profile/Auth deletion. Run separately in the SQL Editor when investigating
-- a custom table added outside the supplied Frnxup migrations.
--
-- select child_ns.nspname as child_schema,
--        child.relname as child_table,
--        con.conname as constraint_name,
--        pg_get_constraintdef(con.oid) as definition
-- from pg_constraint con
-- join pg_class child on child.oid = con.conrelid
-- join pg_namespace child_ns on child_ns.oid = child.relnamespace
-- where con.contype = 'f'
--   and con.confrelid in ('public.profiles'::regclass, 'auth.users'::regclass)
--   and con.confdeltype in ('a', 'r')
-- order by child_ns.nspname, child.relname, con.conname;
