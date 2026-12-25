-- FLYONE platform expansion: editorial content, media, multi-profile access,
-- match requests, attendance / squad publishing and match classification.

create extension if not exists pgcrypto;

-- ============================================================
-- Helpers
-- ============================================================

create table if not exists public.account_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'coach', 'player')),
  display_name text not null default '',
  player_id uuid references public.players (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint account_profiles_player_link check (
    (role = 'player' and player_id is not null) or (role <> 'player')
  )
);

create unique index if not exists account_profiles_one_player
  on public.account_profiles (player_id) where player_id is not null;
create unique index if not exists account_profiles_one_admin
  on public.account_profiles (user_id) where role = 'admin';
create unique index if not exists account_profiles_one_coach
  on public.account_profiles (user_id) where role = 'coach';

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public, auth
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid())
      or exists (
        select 1 from public.account_profiles
        where user_id = auth.uid() and role = 'admin' and active = true
      );
$$;

create or replace function public.is_staff()
returns boolean
language sql
security definer
stable
set search_path = public, auth
as $$
  select public.is_admin()
      or exists (
        select 1 from public.account_profiles
        where user_id = auth.uid() and role in ('admin', 'coach') and active = true
      );
$$;

-- ============================================================
-- Players: extra profile fields
-- ============================================================

alter table public.players add column if not exists nationality text not null default '';
alter table public.players add column if not exists height_cm integer;

-- ============================================================
-- Matches: type, competition metadata, deadline, public slug
-- ============================================================

alter table public.matches add column if not exists kind text not null default 'friendly';
alter table public.matches add column if not exists competition text not null default '';
alter table public.matches add column if not exists season text not null default '';
alter table public.matches add column if not exists round text not null default '';
alter table public.matches add column if not exists opponent_logo text not null default '';
alter table public.matches add column if not exists cover_path text not null default '';
alter table public.matches add column if not exists summary text not null default '';
alter table public.matches add column if not exists rsvp_deadline timestamptz;
alter table public.matches add column if not exists slug text;

alter table public.matches drop constraint if exists matches_kind_check;
alter table public.matches add constraint matches_kind_check
  check (kind in ('friendly', 'bet', 'championship'));

update public.matches
set slug = 'jogo-' || replace(id::text, '-', '')
where slug is null;

update public.matches
set rsvp_deadline = starts_at - interval '24 hours'
where rsvp_deadline is null;

alter table public.matches alter column slug set not null;
create unique index if not exists matches_slug_key on public.matches (slug);

create or replace function public.set_match_rsvp_deadline()
returns trigger
language plpgsql
as $$
begin
  if new.rsvp_deadline is null then
    new.rsvp_deadline := new.starts_at - interval '24 hours';
  elsif tg_op = 'UPDATE' and new.starts_at is distinct from old.starts_at
        and new.rsvp_deadline = old.rsvp_deadline then
    new.rsvp_deadline := new.starts_at - interval '24 hours';
  end if;
  return new;
end;
$$;

drop trigger if exists matches_set_rsvp_deadline on public.matches;
create trigger matches_set_rsvp_deadline
before insert or update of starts_at, rsvp_deadline on public.matches
for each row execute function public.set_match_rsvp_deadline();

-- Private match data (never readable by anonymous visitors).
create table if not exists public.match_private (
  match_id uuid primary key references public.matches (id) on delete cascade,
  stake_notes text not null default '',
  internal_notes text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists match_private_touch_updated_at on public.match_private;
create trigger match_private_touch_updated_at before update on public.match_private
for each row execute function public.touch_updated_at();

-- ============================================================
-- News
-- ============================================================

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_path text not null default '',
  category text not null default 'Clube',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  featured boolean not null default false,
  match_id uuid references public.matches (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_idx on public.posts (status, published_at desc);
drop trigger if exists posts_touch_updated_at on public.posts;
create trigger posts_touch_updated_at before update on public.posts
for each row execute function public.touch_updated_at();

-- ============================================================
-- Gallery
-- ============================================================

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  event_date date,
  cover_path text not null default '',
  match_id uuid references public.matches (id) on delete set null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists albums_touch_updated_at on public.albums;
create trigger albums_touch_updated_at before update on public.albums
for each row execute function public.touch_updated_at();

create table if not exists public.album_photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums (id) on delete cascade,
  path text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists album_photos_album_idx on public.album_photos (album_id, sort_order);

-- ============================================================
-- Match requests (private visitor submissions)
-- ============================================================

create table if not exists public.match_requests (
  id uuid primary key default gen_random_uuid(),
  team_name text not null,
  contact_name text not null,
  phone text not null,
  email text not null default '',
  preferred_date timestamptz,
  alternative_date timestamptz,
  venue text not null default '',
  city text not null default '',
  kind text not null default 'friendly' check (kind in ('friendly', 'bet', 'championship')),
  message text not null default '',
  attachment_path text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'accepted', 'declined')),
  internal_notes text not null default '',
  converted_match_id uuid references public.matches (id) on delete set null,
  handled_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists match_requests_status_idx on public.match_requests (status, created_at desc);
drop trigger if exists match_requests_touch_updated_at on public.match_requests;
create trigger match_requests_touch_updated_at before update on public.match_requests
for each row execute function public.touch_updated_at();

-- ============================================================
-- Attendance
-- ============================================================

create table if not exists public.attendances (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid references public.players (id) on delete cascade,
  visitor_name text,
  visitor_phone text,
  status text not null check (status in ('in', 'out')),
  source text not null check (source in ('player', 'staff', 'guest')),
  note text not null default '',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint attendances_identity check (
    (source = 'guest' and player_id is null and visitor_name is not null)
    or (source <> 'guest' and player_id is not null)
  )
);

create unique index if not exists attendances_match_player_key
  on public.attendances (match_id, player_id) where player_id is not null;
create index if not exists attendances_match_idx on public.attendances (match_id);
drop trigger if exists attendances_touch_updated_at on public.attendances;
create trigger attendances_touch_updated_at before update on public.attendances
for each row execute function public.touch_updated_at();

-- ============================================================
-- Background notifications and throttling
-- ============================================================

create table if not exists public.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  attempts integer not null default 0,
  last_error text not null default '',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists notification_outbox_status_idx
  on public.notification_outbox (status, created_at);

create table if not exists public.form_throttle (
  key text primary key,
  window_start timestamptz not null default now(),
  count integer not null default 0
);

-- ============================================================
-- Audit log
-- ============================================================

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users (id) on delete set null,
  profile_id uuid references public.account_profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_log_created_idx on public.audit_log (created_at desc);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.account_profiles enable row level security;
alter table public.match_private enable row level security;
alter table public.posts enable row level security;
alter table public.albums enable row level security;
alter table public.album_photos enable row level security;
alter table public.match_requests enable row level security;
alter table public.attendances enable row level security;
alter table public.notification_outbox enable row level security;
alter table public.form_throttle enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "profiles_self_read" on public.account_profiles;
create policy "profiles_self_read" on public.account_profiles
for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "profiles_admin_all" on public.account_profiles;
create policy "profiles_admin_all" on public.account_profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "match_private_staff_all" on public.match_private;
create policy "match_private_staff_all" on public.match_private
for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "posts_public_read" on public.posts;
create policy "posts_public_read" on public.posts
for select to anon, authenticated using (
  status = 'published' and (published_at is null or published_at <= now())
);

drop policy if exists "posts_staff_all" on public.posts;
create policy "posts_staff_all" on public.posts
for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "albums_public_read" on public.albums;
create policy "albums_public_read" on public.albums
for select to anon, authenticated using (published = true);

drop policy if exists "albums_staff_all" on public.albums;
create policy "albums_staff_all" on public.albums
for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "album_photos_public_read" on public.album_photos;
create policy "album_photos_public_read" on public.album_photos
for select to anon, authenticated using (
  exists (select 1 from public.albums a where a.id = album_id and a.published = true)
);

drop policy if exists "album_photos_staff_all" on public.album_photos;
create policy "album_photos_staff_all" on public.album_photos
for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "match_requests_staff_all" on public.match_requests;
create policy "match_requests_staff_all" on public.match_requests
for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "attendances_staff_all" on public.attendances;
create policy "attendances_staff_all" on public.attendances
for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "outbox_admin_all" on public.notification_outbox;
create policy "outbox_admin_all" on public.notification_outbox
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "audit_admin_read" on public.audit_log;
create policy "audit_admin_read" on public.audit_log
for select to authenticated using (public.is_admin());

-- ============================================================
-- Storage
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'requests',
  'requests',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "team_storage_staff_insert" on storage.objects;
create policy "team_storage_staff_insert" on storage.objects
for insert to authenticated with check (bucket_id = 'team' and public.is_staff());

drop policy if exists "team_storage_staff_update" on storage.objects;
create policy "team_storage_staff_update" on storage.objects
for update to authenticated using (bucket_id = 'team' and public.is_staff())
with check (bucket_id = 'team' and public.is_staff());

drop policy if exists "team_storage_staff_delete" on storage.objects;
create policy "team_storage_staff_delete" on storage.objects
for delete to authenticated using (bucket_id = 'team' and public.is_staff());

drop policy if exists "requests_storage_staff_read" on storage.objects;
create policy "requests_storage_staff_read" on storage.objects
for select to authenticated using (bucket_id = 'requests' and public.is_staff());

drop policy if exists "requests_storage_staff_delete" on storage.objects;
create policy "requests_storage_staff_delete" on storage.objects
for delete to authenticated using (bucket_id = 'requests' and public.is_staff());

-- ============================================================
-- Existing admins get an admin profile
-- ============================================================

insert into public.account_profiles (user_id, role, display_name)
select au.user_id, 'admin', coalesce(u.email, 'Admin')
from public.admin_users au
left join auth.users u on u.id = au.user_id
where not exists (
  select 1 from public.account_profiles ap
  where ap.user_id = au.user_id and ap.role = 'admin'
);

-- ============================================================
-- Default settings
-- ============================================================

insert into public.site_settings (key, value) values
  ('admin_whatsapp', '""'),
  ('instagram', '""'),
  ('facebook', '""'),
  ('youtube', '""'),
  ('tiktok', '""'),
  ('address', '"Luanda, Angola"'),
  ('history_text', '"A FLYONE nasceu da vontade de jogar bonito e competir com identidade. Em cada torneio, liga ou amigável, a equipa leva a mesma energia: velocidade, união e ambição."')
on conflict (key) do nothing;
