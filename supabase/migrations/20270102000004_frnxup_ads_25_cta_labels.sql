-- Expand advertiser call-to-action labels to the full 25-button Frnxup set.
-- Existing campaigns keep their current labels and no campaign data is rewritten.
begin;

alter table public.ad_creatives
  drop constraint if exists ad_creatives_call_to_action_check;

alter table public.ad_creatives
  add constraint ad_creatives_call_to_action_check
  check (call_to_action in (
    'Learn more',
    'Shop now',
    'Sign up',
    'Contact us',
    'Visit website',
    'WhatsApp',
    'Instagram',
    'TikTok',
    'Facebook',
    'Twitter',
    'Install',
    'Play game',
    'Use app',
    'Apply now',
    'Download',
    'Book now',
    'Call now',
    'Send message',
    'Get quote',
    'Subscribe',
    'Watch video',
    'Listen now',
    'Donate now',
    'Register',
    'Order now'
  ));

comment on constraint ad_creatives_call_to_action_check on public.ad_creatives is
  'Allows the 25 supported Frnxup advertiser CTA labels.';

commit;
