create extension if not exists pgcrypto;
create extension if not exists citext;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email citext not null unique,
  username citext not null unique check (username ~ '^[a-z0-9-]{3,20}$'),
  plan text not null default 'free' check (plan in ('free', 'pro')),
  custom_domain citext,
  analytics_google_tag_id text,
  analytics_plausible_domain text,
  paddle_customer_id text unique,
  paddle_subscription_id text unique,
  paddle_price_id text,
  subscription_status text,
  current_period_end timestamptz,
  paddle_event_id text,
  paddle_event_occurred_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.users add column if not exists paddle_customer_id text unique;
alter table public.users add column if not exists paddle_subscription_id text unique;
alter table public.users add column if not exists paddle_price_id text;
alter table public.users add column if not exists subscription_status text;
alter table public.users add column if not exists current_period_end timestamptz;
alter table public.users add column if not exists paddle_event_id text;
alter table public.users add column if not exists paddle_event_occurred_at timestamptz;
alter table public.users add column if not exists custom_domain citext;
alter table public.users add column if not exists analytics_google_tag_id text;
alter table public.users add column if not exists analytics_plausible_domain text;

create table if not exists public.profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  name text,
  job_title text,
  bio text,
  avatar text,
  social_links jsonb not null default '{}'::jsonb,
  template text not null default 'minimal' check (template in ('minimal', 'developer', 'designer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0 and char_length(trim(title)) <= 80),
  description text,
  image text,
  link text,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_user_id_order on public.projects(user_id, order_index, created_at);
create index if not exists idx_users_username on public.users(username);
create unique index if not exists idx_users_custom_domain on public.users(custom_domain) where custom_domain is not null;
create index if not exists idx_users_paddle_customer_id on public.users(paddle_customer_id);
create index if not exists idx_users_paddle_subscription_id on public.users(paddle_subscription_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;

drop policy if exists "Users can read their own account" on public.users;
create policy "Users can read their own account"
on public.users
for select
using (auth.uid() = id);

drop policy if exists "Users can insert their own account" on public.users;
create policy "Users can insert their own account"
on public.users
for insert
with check (auth.uid() = id);

drop policy if exists "Users can update their own account" on public.users;
create policy "Users can update their own account"
on public.users
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
on public.profiles
for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can read their own projects" on public.projects;
create policy "Users can read their own projects"
on public.projects
for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own projects" on public.projects;
create policy "Users can insert their own projects"
on public.projects
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own projects" on public.projects;
create policy "Users can update their own projects"
on public.projects
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own projects" on public.projects;
create policy "Users can delete their own projects"
on public.projects
for delete
using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('projects', 'projects', true)
on conflict (id) do nothing;

drop policy if exists "Public can view portfolio uploads" on storage.objects;
create policy "Public can view portfolio uploads"
on storage.objects
for select
using (bucket_id in ('avatars', 'projects'));

drop policy if exists "Authenticated users can upload avatars" on storage.objects;
create policy "Authenticated users can upload avatars"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Authenticated users can update avatars" on storage.objects;
create policy "Authenticated users can update avatars"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Authenticated users can delete avatars" on storage.objects;
create policy "Authenticated users can delete avatars"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Authenticated users can upload project images" on storage.objects;
create policy "Authenticated users can upload project images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'projects'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Authenticated users can update project images" on storage.objects;
create policy "Authenticated users can update project images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'projects'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'projects'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Authenticated users can delete project images" on storage.objects;
create policy "Authenticated users can delete project images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'projects'
  and (storage.foldername(name))[1] = auth.uid()::text
);
