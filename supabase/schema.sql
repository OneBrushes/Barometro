-- =====================================================================
-- Barómetro · Esquema de Supabase
-- Pégalo entero en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar varias veces sin romper nada.
-- =====================================================================

-- ---------- Tabla de visitas ----------
create table if not exists public.visits (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date        date not null,
  type        text not null check (type in ('bar', 'rest')),
  amount      numeric(10,2) not null check (amount >= 0 and amount < 100000),
  place       text not null default '' check (char_length(place) <= 60),
  note        text not null default '' check (char_length(note) <= 200),
  has_photo   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists visits_user_date_idx on public.visits (user_id, date);

-- Seguridad a nivel de fila: cada usuario solo ve y toca SUS visitas
alter table public.visits enable row level security;

drop policy if exists "visits: ver las mias"      on public.visits;
drop policy if exists "visits: crear las mias"    on public.visits;
drop policy if exists "visits: editar las mias"   on public.visits;
drop policy if exists "visits: borrar las mias"   on public.visits;

create policy "visits: ver las mias"    on public.visits for select to authenticated using ((select auth.uid()) = user_id);
create policy "visits: crear las mias"  on public.visits for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "visits: editar las mias" on public.visits for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "visits: borrar las mias" on public.visits for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------- Dispositivos con notificaciones push activadas ----------
create table if not exists public.push_subscriptions (
  endpoint    text primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh      text not null,
  auth        text not null,
  created_at  timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;

drop policy if exists "push: ver las mias"     on public.push_subscriptions;
drop policy if exists "push: crear las mias"   on public.push_subscriptions;
drop policy if exists "push: editar las mias"  on public.push_subscriptions;
drop policy if exists "push: borrar las mias"  on public.push_subscriptions;

create policy "push: ver las mias"    on public.push_subscriptions for select to authenticated using ((select auth.uid()) = user_id);
create policy "push: crear las mias"  on public.push_subscriptions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "push: editar las mias" on public.push_subscriptions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "push: borrar las mias" on public.push_subscriptions for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------- Fotos de tickets (Storage, privado) ----------
-- Cada foto se guarda en  tickets/<id del usuario>/<id de la visita>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tickets', 'tickets', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "tickets: ver las mias"     on storage.objects;
drop policy if exists "tickets: subir las mias"   on storage.objects;
drop policy if exists "tickets: cambiar las mias" on storage.objects;
drop policy if exists "tickets: borrar las mias"  on storage.objects;

create policy "tickets: ver las mias" on storage.objects for select to authenticated
  using (bucket_id = 'tickets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "tickets: subir las mias" on storage.objects for insert to authenticated
  with check (bucket_id = 'tickets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "tickets: cambiar las mias" on storage.objects for update to authenticated
  using (bucket_id = 'tickets' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'tickets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "tickets: borrar las mias" on storage.objects for delete to authenticated
  using (bucket_id = 'tickets' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- =====================================================================
-- v2: cuenta dividida, valoración, etiquetas, sitios (favoritos/mapa) y notas del día
-- =====================================================================
alter table public.visits add column if not exists total      numeric(10,2) check (total is null or total >= 0);
alter table public.visits add column if not exists people     smallint not null default 1 check (people between 1 and 50);
alter table public.visits add column if not exists split_mode text check (split_mode in ('equal', 'items'));
alter table public.visits add column if not exists place_id   uuid;
alter table public.visits add column if not exists rating     smallint check (rating between 1 and 5);
alter table public.visits add column if not exists company    text not null default '' check (char_length(company) <= 80);
alter table public.visits add column if not exists tags       text[] not null default '{}';
alter table public.visits add column if not exists pending    boolean not null default false;

-- Fichas de sitios (bar/restaurante): favoritos, ubicación (OpenStreetMap) y nota
create table if not exists public.places (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 60),
  type        text not null default 'bar' check (type in ('bar', 'rest')),
  lat         double precision,
  lon         double precision,
  address     text not null default '' check (char_length(address) <= 120),
  osm_id      text,
  favorite    boolean not null default false,
  note        text not null default '' check (char_length(note) <= 200),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists places_user_idx on public.places (user_id);
alter table public.places enable row level security;
drop policy if exists "places: ver las mias"    on public.places;
drop policy if exists "places: crear las mias"  on public.places;
drop policy if exists "places: editar las mias" on public.places;
drop policy if exists "places: borrar las mias" on public.places;
create policy "places: ver las mias"    on public.places for select to authenticated using ((select auth.uid()) = user_id);
create policy "places: crear las mias"  on public.places for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "places: editar las mias" on public.places for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "places: borrar las mias" on public.places for delete to authenticated using ((select auth.uid()) = user_id);

-- Notas del día
create table if not exists public.day_notes (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date        date not null,
  note        text not null check (char_length(note) between 1 and 300),
  updated_at  timestamptz not null default now(),
  primary key (user_id, date)
);
alter table public.day_notes enable row level security;
drop policy if exists "notas: ver las mias"    on public.day_notes;
drop policy if exists "notas: crear las mias"  on public.day_notes;
drop policy if exists "notas: editar las mias" on public.day_notes;
drop policy if exists "notas: borrar las mias" on public.day_notes;
create policy "notas: ver las mias"    on public.day_notes for select to authenticated using ((select auth.uid()) = user_id);
create policy "notas: crear las mias"  on public.day_notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notas: editar las mias" on public.day_notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notas: borrar las mias" on public.day_notes for delete to authenticated using ((select auth.uid()) = user_id);

-- v3: momento del día y tiempo de la visita
alter table public.visits add column if not exists moment       text check (moment in ('manana', 'mediodia', 'tarde', 'noche'));
alter table public.visits add column if not exists duration_min smallint check (duration_min between 1 and 1440);

-- v4: fotos de la comida y "me invitaron"
alter table public.visits add column if not exists food_photos text[] not null default '{}';
alter table public.visits drop constraint if exists visits_split_mode_check;
alter table public.visits add constraint visits_split_mode_check check (split_mode in ('equal', 'items', 'guest'));
