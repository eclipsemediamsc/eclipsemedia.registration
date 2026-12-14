-- 1) Create your admin user in Supabase Authentication > Users first.
-- 2) Replace BOTH occurrences of REPLACE_WITH_ADMIN_AUTH_UID below with that user's UID.
-- 3) Run this complete file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  legal_full_name text not null,
  artist_name text not null,
  email text not null,
  spotify_link text,
  apple_music_link text,
  created_at timestamptz not null default now()
);

alter table public.artists enable row level security;

drop policy if exists "Anyone can submit artist registration" on public.artists;
create policy "Anyone can submit artist registration"
on public.artists for insert to anon, authenticated
with check (
  length(trim(legal_full_name)) between 2 and 200
  and length(trim(artist_name)) between 1 and 120
  and length(trim(email)) between 3 and 320
);

drop policy if exists "Only designated admin can view artists" on public.artists;
create policy "Only designated admin can view artists"
on public.artists for select to authenticated
using (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_UID'::uuid);

drop policy if exists "Only designated admin can delete artists" on public.artists;
create policy "Only designated admin can delete artists"
on public.artists for delete to authenticated
using (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_UID'::uuid);
