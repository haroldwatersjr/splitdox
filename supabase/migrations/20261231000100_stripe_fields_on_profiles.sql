alter table public.user_profiles add column plan text check (plan in ('monthly','yearly','lifetime')), add column stripe_customer_id text, add column stripe_subscription_id text;
create index on public.user_profiles(stripe_customer_id);
