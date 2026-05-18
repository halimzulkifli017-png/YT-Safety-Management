-- Yuk Tung Safety Management System
-- Supabase SQL schema (run in Supabase SQL Editor)

-- Extensions
create extension if not exists "pgcrypto";

-- -------------------------------------------------------------------
-- PROFILES + ADMIN FLAG
-- -------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper: check admin
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
as $$
  select coalesce((select is_admin from public.profiles where id = uid), false);
$$;

-- Create profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, is_admin)
  values (new.id, new.email, false)
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- RLS: users can read their profile; admins can read all profiles
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own"
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists "profiles admin read all" on public.profiles;
create policy "profiles admin read all"
on public.profiles for select
to authenticated
using (public.is_admin(auth.uid()));

-- Make your user an admin (run this AFTER you sign up once):
-- update public.profiles set is_admin = true where email = 'halim.zulkifli017@gmail.com';

-- -------------------------------------------------------------------
-- USER SUBMITTED REPORTS (PDF metadata + storage path)
-- -------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  original_filename text,
  file_path text not null,         -- storage path inside bucket: {user_id}/{uuid}.pdf
  title text,
  description text,
  incident_date date,
  incident_time time,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

drop policy if exists "reports insert own" on public.reports;
create policy "reports insert own"
on public.reports for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "reports read own or admin" on public.reports;
create policy "reports read own or admin"
on public.reports for select
to authenticated
using (user_id = auth.uid() or public.is_admin(auth.uid()));

-- -------------------------------------------------------------------
-- ADMIN UPLOADED FILES (PDFs for all users)
-- -------------------------------------------------------------------
create table if not exists public.admin_files (
  id uuid primary key default gen_random_uuid(),
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  original_filename text,
  file_path text not null,         -- storage path inside bucket: {uuid}.pdf
  created_at timestamptz not null default now()
);

alter table public.admin_files enable row level security;

-- any authenticated user can list/download admin files (downloads use signed URLs)
drop policy if exists "admin_files read all authed" on public.admin_files;
create policy "admin_files read all authed"
on public.admin_files for select
to authenticated
using (true);

-- only admin can insert
drop policy if exists "admin_files insert admin" on public.admin_files;
create policy "admin_files insert admin"
on public.admin_files for insert
to authenticated
with check (public.is_admin(auth.uid()) and uploader_id = auth.uid());
