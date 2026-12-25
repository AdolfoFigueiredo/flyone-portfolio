create extension if not exists pgcrypto;

-- ============================================================
-- Tabelas
-- ============================================================

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  num integer not null unique,
  name text not null,
  position text not null default '',
  age integer,
  foot text not null default '',
  bio text not null default '',
  photo text not null default '',
  gallery text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  opponent text not null,
  venue text not null default '',
  starts_at timestamptz not null,
  home boolean not null default true,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'finished')),
  home_score integer,
  away_score integer,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Helpers
-- ============================================================

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public, auth
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists players_touch_updated_at on public.players;
create trigger players_touch_updated_at before update on public.players
for each row execute function public.touch_updated_at();

drop trigger if exists matches_touch_updated_at on public.matches;
create trigger matches_touch_updated_at before update on public.matches
for each row execute function public.touch_updated_at();

drop trigger if exists site_settings_touch_updated_at on public.site_settings;
create trigger site_settings_touch_updated_at before update on public.site_settings
for each row execute function public.touch_updated_at();

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "players_public_read" on public.players;
create policy "players_public_read" on public.players
for select to anon, authenticated using (active = true);

drop policy if exists "players_admin_all" on public.players;
create policy "players_admin_all" on public.players
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "matches_public_read" on public.matches;
create policy "matches_public_read" on public.matches
for select to anon, authenticated using (true);

drop policy if exists "matches_admin_all" on public.matches;
create policy "matches_admin_all" on public.matches
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "settings_public_read" on public.site_settings;
create policy "settings_public_read" on public.site_settings
for select to anon, authenticated using (true);

drop policy if exists "settings_admin_all" on public.site_settings;
create policy "settings_admin_all" on public.site_settings
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_users_self_read" on public.admin_users;
create policy "admin_users_self_read" on public.admin_users
for select to authenticated using (user_id = auth.uid());

drop policy if exists "admin_users_admin_all" on public.admin_users;
create policy "admin_users_admin_all" on public.admin_users
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Storage
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'team',
  'team',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "team_storage_public_read" on storage.objects;
create policy "team_storage_public_read" on storage.objects
for select to public using (bucket_id = 'team');

drop policy if exists "team_storage_admin_insert" on storage.objects;
create policy "team_storage_admin_insert" on storage.objects
for insert to authenticated with check (bucket_id = 'team' and public.is_admin());

drop policy if exists "team_storage_admin_update" on storage.objects;
create policy "team_storage_admin_update" on storage.objects
for update to authenticated using (bucket_id = 'team' and public.is_admin())
with check (bucket_id = 'team' and public.is_admin());

drop policy if exists "team_storage_admin_delete" on storage.objects;
create policy "team_storage_admin_delete" on storage.objects
for delete to authenticated using (bucket_id = 'team' and public.is_admin());

-- ============================================================
-- Dados iniciais
-- ============================================================

insert into public.players (num, name) values
  (2, 'José Kinanvuidi'),
  (4, 'A. Nioka'),
  (5, 'Adolfo Figueiredo'),
  (6, 'David Quing'),
  (7, 'Mateus Dos Santos'),
  (8, 'Flávio Hebo'),
  (9, 'Tiago Costa'),
  (10, 'Eduardo Soares'),
  (11, 'C. Pontes'),
  (16, 'Zacarias'),
  (18, 'Luís Vagner'),
  (19, 'Dennis Zage'),
  (20, 'Edson Santo')
on conflict (num) do nothing;

insert into public.matches (opponent, venue, starts_at, home, status) values
  ('Adversário FC', 'Campo a definir', '2026-12-05T16:00:00+01:00', true, 'scheduled')
on conflict do nothing;

insert into public.site_settings (key, value) values
  ('club_name', '"FLYONE"'),
  ('club_tagline', '"Futebol 7"'),
  ('hero_text', '"Velocidade, união e ambição. Uma equipa feita para voar em cada jogo."'),
  ('whatsapp', '"https://wa.me/244925603763?text=Ol%C3%A1%20FLYONE!"'),
  ('about_text', '"A FLYONE é uma equipa de Futebol 7 movida pela velocidade, pela união do grupo e pela ambição de crescer a cada jogo."'),
  ('contact_email', '"flyonefc@gmail.com"')
on conflict (key) do nothing;
