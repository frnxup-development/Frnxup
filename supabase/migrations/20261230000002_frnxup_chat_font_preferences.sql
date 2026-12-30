-- Per-member chat typography preferences, private to the current member and conversation.
-- Safe to apply after the base conversation_chat_preferences migration.
alter table public.conversation_chat_preferences
  add column if not exists font_family text not null default 'system'
    check (font_family in ('system','roboto','inter','arial','segoe','verdana','trebuchet','georgia','times','courier'));

alter table public.conversation_chat_preferences
  add column if not exists font_size text not null default 'normal'
    check (font_size in ('very-small','small','normal','large','very-large','extra-large'));

comment on column public.conversation_chat_preferences.font_family is
  'Private chat font selection for this member in this conversation.';
comment on column public.conversation_chat_preferences.font_size is
  'Private chat text size selection for this member in this conversation.';
