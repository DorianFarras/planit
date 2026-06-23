-- Migration initiale PlanIt : schéma complet des tables et politiques RLS

-- ─────────────────────────────────────────────
-- 1. PROFILES (extension de auth.users)
-- ─────────────────────────────────────────────
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text        not null,
  phone      text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Trigger : crée automatiquement un profil à l'inscription
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────
-- 2. EVENTS
-- ─────────────────────────────────────────────
create table public.events (
  id               uuid primary key default gen_random_uuid(),
  title            text        not null,
  description      text,
  creator_id       uuid        not null references public.profiles (id) on delete cascade,
  status           text        not null default 'draft'
                   check (status in ('draft', 'voting', 'confirmed', 'cancelled')),
  confirmed_date   date,
  confirmed_place  jsonb,       -- { name, address, place_id, lat, lng }
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- 3. PROPOSED_DATES
-- ─────────────────────────────────────────────
create table public.proposed_dates (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid        not null references public.events (id) on delete cascade,
  date       date        not null,
  created_at timestamptz not null default now(),
  unique (event_id, date)
);

-- ─────────────────────────────────────────────
-- 4. PARTICIPANTS
-- ─────────────────────────────────────────────
create table public.participants (
  event_id   uuid not null references public.events (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  rsvp       text not null default 'pending'
             check (rsvp in ('pending', 'yes', 'no', 'maybe')),
  joined_at  timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- ─────────────────────────────────────────────
-- 5. AVAILABILITIES
-- ─────────────────────────────────────────────
create table public.availabilities (
  id               uuid primary key default gen_random_uuid(),
  event_id         uuid   not null references public.events (id) on delete cascade,
  user_id          uuid   not null references public.profiles (id) on delete cascade,
  available_dates  date[] not null default '{}',
  updated_at       timestamptz not null default now(),
  unique (event_id, user_id)
);

-- ─────────────────────────────────────────────
-- 6. updated_at automatique sur toutes les tables
-- ─────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();
create trigger set_updated_at before update on public.events
  for each row execute procedure public.set_updated_at();
create trigger set_updated_at before update on public.availabilities
  for each row execute procedure public.set_updated_at();

-- ─────────────────────────────────────────────
-- 7. INDEX
-- ─────────────────────────────────────────────
create index idx_events_creator       on public.events (creator_id);
create index idx_participants_user    on public.participants (user_id);
create index idx_participants_event   on public.participants (event_id);
create index idx_proposed_dates_event on public.proposed_dates (event_id);
create index idx_availabilities_event on public.availabilities (event_id);
