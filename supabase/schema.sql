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

-- =====================================================================
-- v5: discoteca, quién me debe, quiero ir, recordatorio de la mañana,
--     salidas en grupo y panel de administración
-- =====================================================================
alter table public.visits drop constraint if exists visits_type_check;
alter table public.visits add constraint visits_type_check check (type in ('bar', 'rest', 'club'));
alter table public.places drop constraint if exists places_type_check;
alter table public.places add constraint places_type_check check (type in ('bar', 'rest', 'club'));
alter table public.visits add column if not exists debts jsonb not null default '[]';
alter table public.places add column if not exists want boolean not null default false;

-- Preferencias de cada usuario (recordatorio de la mañana)
create table if not exists public.user_prefs (
  user_id          uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  morning_reminder boolean not null default false,
  updated_at       timestamptz not null default now()
);
alter table public.user_prefs enable row level security;
drop policy if exists "prefs: ver las mias"    on public.user_prefs;
drop policy if exists "prefs: crear las mias"  on public.user_prefs;
drop policy if exists "prefs: editar las mias" on public.user_prefs;
create policy "prefs: ver las mias"    on public.user_prefs for select to authenticated using ((select auth.uid()) = user_id);
create policy "prefs: crear las mias"  on public.user_prefs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "prefs: editar las mias" on public.user_prefs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Salidas compartidas: quien comparte crea la fila; quien recibe el enlace solo puede leer ESA fila (por su id)
create table if not exists public.shared_visits (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  payload     jsonb not null,
  created_at  timestamptz not null default now()
);
alter table public.shared_visits enable row level security;
drop policy if exists "compartidas: crear las mias" on public.shared_visits;
drop policy if exists "compartidas: ver las mias"   on public.shared_visits;
create policy "compartidas: crear las mias" on public.shared_visits for insert to authenticated with check ((select auth.uid()) = owner);
create policy "compartidas: ver las mias"   on public.shared_visits for select to authenticated using ((select auth.uid()) = owner);
create or replace function public.get_shared_visit(share_id uuid) returns jsonb
  language sql security definer set search_path = public stable as $$
  select payload from public.shared_visits where id = share_id and created_at > now() - interval '60 days'
$$;
revoke all on function public.get_shared_visit(uuid) from public, anon;
grant execute on function public.get_shared_visit(uuid) to authenticated;

-- Panel de administración (solo lo puede llamar el servidor con la clave secreta)
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'users', (select coalesce(jsonb_agg(u order by u.created_at desc), '[]'::jsonb) from (
      select au.id, au.email, au.created_at, au.last_sign_in_at, au.banned_until,
             coalesce(au.raw_app_meta_data->>'role', '') as role,
             (select max(rt.updated_at) from auth.refresh_tokens rt where rt.user_id = au.id::text) as last_refresh,
             (select max(v.updated_at) from public.visits v where v.user_id = au.id) as last_change,
             (select count(*) from public.visits v where v.user_id = au.id) as visits,
             (select count(*) from public.places p where p.user_id = au.id) as places,
             (select count(*) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as files,
             (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as file_bytes,
             (select count(*) from auth.sessions s where s.user_id = au.id) as sessions,
             (select count(*) from public.push_subscriptions ps where ps.user_id = au.id) as devices
      from auth.users au) u)
  )
$$;
create or replace function public.admin_revoke_sessions(target uuid) returns integer
  language plpgsql security definer set search_path = public, auth as $$
declare n integer;
begin
  delete from auth.sessions where user_id = target;
  get diagnostics n = row_count;
  delete from public.push_subscriptions where user_id = target;
  return n;
end $$;
revoke all on function public.admin_overview() from public, anon, authenticated;
revoke all on function public.admin_revoke_sessions(uuid) from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;
grant execute on function public.admin_revoke_sessions(uuid) to service_role;

-- v6: eventos y bebidas
alter table public.visits drop constraint if exists visits_type_check;
alter table public.visits add constraint visits_type_check check (type in ('bar', 'rest', 'club', 'event'));
alter table public.places drop constraint if exists places_type_check;
alter table public.places add constraint places_type_check check (type in ('bar', 'rest', 'club', 'event'));
alter table public.visits add column if not exists drinks jsonb not null default '{}';

-- v7: saber quién tiene la app instalada (pantalla de inicio / escritorio) y cuándo la abrió por última vez
alter table public.user_prefs add column if not exists installed boolean not null default false;
alter table public.user_prefs add column if not exists installed_platform text check (installed_platform is null or char_length(installed_platform) <= 20);
alter table public.user_prefs add column if not exists installed_seen_at timestamptz;
alter table public.user_prefs add column if not exists last_seen_at timestamptz;

create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'users', (select coalesce(jsonb_agg(u order by u.created_at desc), '[]'::jsonb) from (
      select au.id, au.email, au.created_at, au.last_sign_in_at, au.banned_until,
             coalesce(au.raw_app_meta_data->>'role', '') as role,
             (select max(rt.updated_at) from auth.refresh_tokens rt where rt.user_id = au.id::text) as last_refresh,
             (select max(v.updated_at) from public.visits v where v.user_id = au.id) as last_change,
             (select count(*) from public.visits v where v.user_id = au.id) as visits,
             (select count(*) from public.places p where p.user_id = au.id) as places,
             (select count(*) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as files,
             (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as file_bytes,
             (select count(*) from auth.sessions s where s.user_id = au.id) as sessions,
             (select count(*) from public.push_subscriptions ps where ps.user_id = au.id) as devices,
             coalesce(up.installed, false) as installed, up.installed_platform, up.installed_seen_at, up.last_seen_at,
             coalesce(up.morning_reminder, false) as morning_reminder
      from auth.users au left join public.user_prefs up on up.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- ---------- Sincronización por cambios (v26) ----------
-- La app ya no descarga todo cada vez: pide solo lo que cambió desde su última sincronización.
-- 1) updated_at lo pone siempre el servidor (no el reloj del móvil), en cada alta o cambio.
create or replace function public._touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
-- 2) Lo que se borra queda anotado (solo el identificador) para que los otros móviles lo quiten también.
create table if not exists public.sync_deleted (
  user_id    uuid not null,
  tbl        text not null check (tbl in ('visits', 'places', 'day_notes')),
  row_key    text not null,
  deleted_at timestamptz not null default clock_timestamp()
);
create index if not exists sync_deleted_user_idx on public.sync_deleted (user_id, deleted_at);
alter table public.sync_deleted enable row level security;
drop policy if exists "borrados: ver los mios" on public.sync_deleted;
create policy "borrados: ver los mios" on public.sync_deleted for select to authenticated using ((select auth.uid()) = user_id);
revoke insert, update, delete on public.sync_deleted from anon, authenticated;
create or replace function public._note_deleted() returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Si se está borrando la cuenta entera no se anota nada
  if not exists (select 1 from auth.users where id = old.user_id) then return old; end if;
  insert into public.sync_deleted (user_id, tbl, row_key)
    values (old.user_id, tg_table_name, case when tg_table_name = 'day_notes' then to_jsonb(old)->>'date' else to_jsonb(old)->>'id' end);
  delete from public.sync_deleted where user_id = old.user_id and deleted_at < now() - interval '90 days';
  return old;
end $$;
do $$
declare t text;
begin
  foreach t in array array['visits', 'places', 'day_notes'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before insert or update on public.%I for each row execute function public._touch_updated_at()', t || '_touch', t);
    execute format('drop trigger if exists %I on public.%I', t || '_deleted', t);
    execute format('create trigger %I after delete on public.%I for each row execute function public._note_deleted()', t || '_deleted', t);
    execute format('create index if not exists %I on public.%I (user_id, updated_at)', t || '_user_upd_idx', t);
    -- Fechas que dejó un móvil con el reloj adelantado: nunca en el futuro
    execute format('update public.%I set updated_at = now() where updated_at > now()', t);
  end loop;
end $$;
-- Si se borra la cuenta, se van también sus anotaciones de borrado
create or replace function public._sync_deleted_cleanup() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from public.sync_deleted where user_id = old.id; return old; end $$;
drop trigger if exists sync_deleted_cleanup on auth.users;
create trigger sync_deleted_cleanup after delete on auth.users for each row execute function public._sync_deleted_cleanup();

-- ---------- v27: semáforo v7 (columna sem), opiniones y uso de las versiones ----------
-- ---------- Semáforo v7: datos de cada visita ----------
-- { "end": "HH:MM" (hora de vuelta), "alc": "si"|"no", "who": "solo"|"pareja"|"familia"|"grupo"|"grande"|"trabajo", "occ": true|false }
-- Lo que falta se deduce (momento + duración, etiquetas, lo típico del tipo).
alter table public.visits add column if not exists sem jsonb not null default '{}'::jsonb;
alter table public.visits drop constraint if exists visits_sem_check;
alter table public.visits add constraint visits_sem_check check (jsonb_typeof(sem) = 'object' and octet_length(sem::text) <= 300);

-- ---------- Opiniones de cada versión (una fila por persona, versión y estilo) ----------
create table if not exists public.version_feedback (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ui         text not null check (ui in ('clasica', 'reels')),
  skin       text not null check (skin in ('barometro', 'cristal')),
  stars      smallint not null check (stars between 1 and 5),
  comment    text not null default '' check (char_length(comment) <= 500),
  updated_at timestamptz not null default now(),
  primary key (user_id, ui, skin)
);
alter table public.version_feedback enable row level security;
drop policy if exists "opiniones: ver la mia"    on public.version_feedback;
drop policy if exists "opiniones: crear la mia"  on public.version_feedback;
drop policy if exists "opiniones: editar la mia" on public.version_feedback;
drop policy if exists "opiniones: borrar la mia" on public.version_feedback;
create policy "opiniones: ver la mia"    on public.version_feedback for select to authenticated using ((select auth.uid()) = user_id);
create policy "opiniones: crear la mia"  on public.version_feedback for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "opiniones: editar la mia" on public.version_feedback for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "opiniones: borrar la mia" on public.version_feedback for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.version_feedback from anon;
grant select, insert, update, delete on public.version_feedback to authenticated;

-- ---------- Qué versión y estilo usa cada persona ahora ----------
create table if not exists public.version_usage (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  ui      text not null check (ui in ('clasica', 'reels')),
  skin    text not null check (skin in ('barometro', 'cristal')),
  seen_at timestamptz not null default now()
);
alter table public.version_usage enable row level security;
drop policy if exists "uso: ver el mio"    on public.version_usage;
drop policy if exists "uso: crear el mio"  on public.version_usage;
drop policy if exists "uso: editar el mio" on public.version_usage;
create policy "uso: ver el mio"    on public.version_usage for select to authenticated using ((select auth.uid()) = user_id);
create policy "uso: crear el mio"  on public.version_usage for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "uso: editar el mio" on public.version_usage for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.version_usage from anon;
grant select, insert, update on public.version_usage to authenticated;

-- ---------- Resumen para el admin (Ajustes → Opiniones de las versiones) ----------
-- Solo responde a quien tiene app_metadata.role = 'admin' en su sesión (lo pone el servidor; el usuario no puede cambiarlo).
create or replace function public.admin_version_stats() returns jsonb
  language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Solo para administradores' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'versions', (select coalesce(jsonb_agg(to_jsonb(x) order by x.ui, x.skin), '[]'::jsonb) from (
      select k.ui, k.skin,
             (select round(avg(f.stars)::numeric, 2) from public.version_feedback f where f.ui = k.ui and f.skin = k.skin) as avg,
             (select count(*) from public.version_feedback f where f.ui = k.ui and f.skin = k.skin) as ratings,
             (select count(*) from public.version_usage u where u.ui = k.ui and u.skin = k.skin) as users,
             (select count(*) from public.version_usage u where u.ui = k.ui and u.skin = k.skin and u.seen_at > now() - interval '30 days') as active
      from (select ui, skin from public.version_feedback union select ui, skin from public.version_usage) k
    ) x),
    'comments', (select coalesce(jsonb_agg(to_jsonb(c) order by c.updated_at desc), '[]'::jsonb) from (
      select f.ui, f.skin, f.stars, f.comment, f.updated_at,
             (select p.username from public.profiles p where p.user_id = f.user_id) as username
      from public.version_feedback f
      where f.comment <> ''
      order by f.updated_at desc
      limit 20
    ) c)
  );
end $$;
revoke all on function public.admin_version_stats() from public, anon;
grant execute on function public.admin_version_stats() to authenticated;
