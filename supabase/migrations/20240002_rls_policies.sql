-- Politiques Row Level Security (RLS) — sécurité au niveau ligne pour PlanIt

-- ─────────────────────────────────────────────
-- Activer RLS sur toutes les tables
-- ─────────────────────────────────────────────
alter table public.profiles      enable row level security;
alter table public.events        enable row level security;
alter table public.proposed_dates enable row level security;
alter table public.participants  enable row level security;
alter table public.availabilities enable row level security;

-- ─────────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────────
-- Tout utilisateur connecté peut lire n'importe quel profil (affichage des participants)
create policy "profiles_select" on public.profiles
  for select using (auth.role() = 'authenticated');

-- Chaque utilisateur ne modifie que son propre profil
create policy "profiles_update" on public.profiles
  for update using (auth.uid() = id);

-- ─────────────────────────────────────────────
-- EVENTS
-- ─────────────────────────────────────────────
-- Un utilisateur voit un événement s'il en est participant
create policy "events_select" on public.events
  for select using (
    exists (
      select 1 from public.participants
      where participants.event_id = events.id
        and participants.user_id  = auth.uid()
    )
  );

-- Tout utilisateur connecté peut créer un événement
create policy "events_insert" on public.events
  for insert with check (auth.uid() = creator_id);

-- Seul le créateur peut modifier ou annuler son événement
create policy "events_update" on public.events
  for update using (auth.uid() = creator_id);

create policy "events_delete" on public.events
  for delete using (auth.uid() = creator_id);

-- ─────────────────────────────────────────────
-- PROPOSED_DATES
-- ─────────────────────────────────────────────
-- Visible aux participants de l'événement
create policy "proposed_dates_select" on public.proposed_dates
  for select using (
    exists (
      select 1 from public.participants
      where participants.event_id = proposed_dates.event_id
        and participants.user_id  = auth.uid()
    )
  );

-- Seul le créateur de l'événement peut ajouter/supprimer des dates
create policy "proposed_dates_insert" on public.proposed_dates
  for insert with check (
    exists (
      select 1 from public.events
      where events.id = proposed_dates.event_id
        and events.creator_id = auth.uid()
    )
  );

create policy "proposed_dates_delete" on public.proposed_dates
  for delete using (
    exists (
      select 1 from public.events
      where events.id = proposed_dates.event_id
        and events.creator_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────
-- PARTICIPANTS
-- ─────────────────────────────────────────────
-- Visible aux autres participants du même événement
create policy "participants_select" on public.participants
  for select using (
    exists (
      select 1 from public.participants p2
      where p2.event_id = participants.event_id
        and p2.user_id  = auth.uid()
    )
  );

-- Le créateur de l'événement ajoute des participants
create policy "participants_insert" on public.participants
  for insert with check (
    exists (
      select 1 from public.events
      where events.id = participants.event_id
        and events.creator_id = auth.uid()
    )
    or auth.uid() = participants.user_id  -- auto-ajout du créateur
  );

-- Chaque participant met à jour son propre RSVP
create policy "participants_update" on public.participants
  for update using (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- AVAILABILITIES
-- ─────────────────────────────────────────────
-- Visible aux participants de l'événement
create policy "availabilities_select" on public.availabilities
  for select using (
    exists (
      select 1 from public.participants
      where participants.event_id = availabilities.event_id
        and participants.user_id  = auth.uid()
    )
  );

-- Chaque participant gère ses propres disponibilités
create policy "availabilities_insert" on public.availabilities
  for insert with check (auth.uid() = user_id);

create policy "availabilities_update" on public.availabilities
  for update using (auth.uid() = user_id);

create policy "availabilities_delete" on public.availabilities
  for delete using (auth.uid() = user_id);
