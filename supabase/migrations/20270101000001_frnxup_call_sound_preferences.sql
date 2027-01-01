-- Frnxup incoming call ringtone preferences and private user ringtone uploads.

create table if not exists public.frnxup_call_sound_preferences (
    user_id uuid primary key references auth.users(id) on delete cascade,
    ringtone_id text not null default 'royal'
        check (ringtone_id in ('royal', 'power', 'signature', 'custom')),
    custom_storage_path text,
    apply_voice boolean not null default true,
    apply_video boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint frnxup_call_sound_custom_path_required
        check (ringtone_id <> 'custom' or custom_storage_path is not null)
);

alter table public.frnxup_call_sound_preferences enable row level security;

grant select, insert, update, delete
    on public.frnxup_call_sound_preferences to authenticated;

drop policy if exists "Users can read their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences;
create policy "Users can read their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences
    for select to authenticated
    using (auth.uid() = user_id);

drop policy if exists "Users can create their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences;
create policy "Users can create their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences
    for insert to authenticated
    with check (auth.uid() = user_id);

drop policy if exists "Users can update their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences;
create policy "Users can update their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences
    for update to authenticated
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences;
create policy "Users can delete their own Frnxup call sound preferences"
    on public.frnxup_call_sound_preferences
    for delete to authenticated
    using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'frnxup-call-ringtones',
    'frnxup-call-ringtones',
    false,
    5242880,
    array['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can upload their own Frnxup call ringtones"
    on storage.objects;
create policy "Users can upload their own Frnxup call ringtones"
    on storage.objects
    for insert to authenticated
    with check (
        bucket_id = 'frnxup-call-ringtones'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

drop policy if exists "Users can read their own Frnxup call ringtones"
    on storage.objects;
create policy "Users can read their own Frnxup call ringtones"
    on storage.objects
    for select to authenticated
    using (
        bucket_id = 'frnxup-call-ringtones'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

drop policy if exists "Users can update their own Frnxup call ringtones"
    on storage.objects;
create policy "Users can update their own Frnxup call ringtones"
    on storage.objects
    for update to authenticated
    using (
        bucket_id = 'frnxup-call-ringtones'
        and (storage.foldername(name))[1] = auth.uid()::text
    )
    with check (
        bucket_id = 'frnxup-call-ringtones'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

drop policy if exists "Users can delete their own Frnxup call ringtones"
    on storage.objects;
create policy "Users can delete their own Frnxup call ringtones"
    on storage.objects
    for delete to authenticated
    using (
        bucket_id = 'frnxup-call-ringtones'
        and (storage.foldername(name))[1] = auth.uid()::text
    );
