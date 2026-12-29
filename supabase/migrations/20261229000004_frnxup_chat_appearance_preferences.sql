-- Personal chat appearance settings are private to each conversation member.
-- A user's theme never changes the other participant's display.

create table if not exists public.conversation_chat_preferences (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  theme_id text not null default 'lavender-bloom'
    check (theme_id in (
      'lavender-bloom','midnight-neon','ocean-glass','sunset-glow','emerald-garden',
      'rose-petal','carbon-gold','cosmic-blue','soft-hearts','forest-mist',
      'tropical-shore','city-lights','blue-wave','ruby-rose','golden-hour'
    )),
  color_hex text not null default '#7027C8'
    check (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  background_path text,
  background_position_x smallint not null default 50 check (background_position_x between 0 and 100),
  background_position_y smallint not null default 50 check (background_position_y between 0 and 100),
  background_scale smallint not null default 100 check (background_scale between 100 and 180),
  background_dim smallint not null default 16 check (background_dim between 0 and 65),
  updated_at timestamptz not null default now(),
  primary key (conversation_id, user_id),
  check (background_path is null or background_path like (user_id::text || '/chat-backgrounds/%'))
);

create index if not exists conversation_chat_preferences_user_idx
  on public.conversation_chat_preferences(user_id, updated_at desc);

alter table public.conversation_chat_preferences enable row level security;

drop policy if exists conversation_chat_preferences_select_own on public.conversation_chat_preferences;
create policy conversation_chat_preferences_select_own
  on public.conversation_chat_preferences for select to authenticated
  using (user_id = auth.uid() and public.is_conversation_member(conversation_id));

drop policy if exists conversation_chat_preferences_insert_own on public.conversation_chat_preferences;
create policy conversation_chat_preferences_insert_own
  on public.conversation_chat_preferences for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.is_conversation_member(conversation_id)
    and public.user_is_active(auth.uid())
    and (background_path is null or background_path like (auth.uid()::text || '/chat-backgrounds/%'))
  );

drop policy if exists conversation_chat_preferences_update_own on public.conversation_chat_preferences;
create policy conversation_chat_preferences_update_own
  on public.conversation_chat_preferences for update to authenticated
  using (user_id = auth.uid() and public.is_conversation_member(conversation_id))
  with check (
    user_id = auth.uid()
    and public.is_conversation_member(conversation_id)
    and public.user_is_active(auth.uid())
    and (background_path is null or background_path like (auth.uid()::text || '/chat-backgrounds/%'))
  );

drop policy if exists conversation_chat_preferences_delete_own on public.conversation_chat_preferences;
create policy conversation_chat_preferences_delete_own
  on public.conversation_chat_preferences for delete to authenticated
  using (user_id = auth.uid() and public.is_conversation_member(conversation_id));

grant select, insert, update, delete on public.conversation_chat_preferences to authenticated;
