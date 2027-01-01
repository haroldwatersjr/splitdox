create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique check (email = lower(email) and length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
create policy "anyone can join the waitlist" on public.waitlist for insert to anon, authenticated with check (true);
create policy "admins read the waitlist" on public.waitlist for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
