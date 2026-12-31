create table public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz default now());
alter table public.admin_users enable row level security;
create policy "Users can see own admin row" on public.admin_users for select to authenticated using (user_id = auth.uid());

create table public.user_profiles (id uuid primary key references auth.users(id) on delete cascade, email text not null, tier text not null default 'basic' check (tier in ('basic','pro')), created_at timestamptz default now(), updated_at timestamptz default now());
alter table public.user_profiles enable row level security;
-- No insert or update policy: rows come from the trigger, and tier is changed only by the server (Stripe).
create policy "Users can read own profile" on public.user_profiles for select to authenticated using (id = auth.uid());

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.user_profiles (id, email) values (new.id, coalesce(new.email, '')); return new; end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.comments (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, content text not null, rating integer not null check (rating between 1 and 5), is_approved boolean default true, city text, region text, country text, created_at timestamptz default now(), updated_at timestamptz default now());
alter table public.comments enable row level security;
create policy "Anyone can read approved comments" on public.comments for select using (is_approved = true);
create policy "Users can create comments" on public.comments for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can delete own comments" on public.comments for delete to authenticated using (auth.uid() = user_id);
create policy "Admins can read all comments" on public.comments for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admins can update comments" on public.comments for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid())) with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admins can delete comments" on public.comments for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create table public.downloads (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null, file_name text not null, page_size text not null, page_count integer not null default 0, created_at timestamptz default now());
alter table public.downloads enable row level security;
create policy "Guests can track downloads" on public.downloads for insert to anon with check (user_id is null);
create policy "Users can track downloads" on public.downloads for insert to authenticated with check (auth.uid() = user_id);
create policy "Anyone can count downloads" on public.downloads for select to anon using (true);
create policy "Users can read own downloads" on public.downloads for select to authenticated using (auth.uid() = user_id);
create policy "Admins can read all downloads" on public.downloads for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
-- Guests may count rows, but only see the random id column.
revoke select on public.downloads from anon;
grant select (id) on public.downloads to anon;

create table public.feedback (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, feature_request text not null, priority text default 'medium', created_at timestamptz default now());
alter table public.feedback enable row level security;
create policy "Users can read own feedback" on public.feedback for select to authenticated using (auth.uid() = user_id);
create policy "Users can submit feedback" on public.feedback for insert to authenticated with check (auth.uid() = user_id);
create policy "Admins can read all feedback" on public.feedback for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create index on public.comments(user_id);
create index on public.downloads(user_id);
create index on public.feedback(user_id);

insert into storage.buckets (id, name, public, file_size_limit) values ('installers','installers', true, 104857600);
-- Public bucket: files download by URL. Listing is allowed; only admins may upload.
create policy "Anyone can list installers" on storage.objects for select to public using (bucket_id = 'installers');
create policy "Admins can upload installers" on storage.objects for insert to authenticated with check (bucket_id = 'installers' and exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create table public.heartbeat (id integer primary key, last_ping timestamptz not null default now(), ping_count bigint not null default 0);
alter table public.heartbeat enable row level security;
insert into public.heartbeat (id) values (1);
create function public.keepalive_ping() returns timestamptz language sql security definer set search_path = public as $$
  update public.heartbeat set last_ping = now(), ping_count = ping_count + 1 where id = 1 returning last_ping;
$$;
grant execute on function public.keepalive_ping() to anon, authenticated;
