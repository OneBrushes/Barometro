-- =====================================================================
-- v8 · Amigos: usuario único, amigos, salidas compartidas, ticket compartido,
--      cuentas de la noche, planes y votaciones, tablón y retos.
-- Todo se lee y se escribe con funciones (RPC) que comprueban quién llama:
-- las tablas tienen RLS activado y ninguna política, así que no se pueden tocar directamente.
-- Se puede ejecutar varias veces.
-- =====================================================================

create table if not exists public.profiles (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  username    text not null unique,
  searchable  boolean not null default true,
  auto_accept boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint profiles_username_ok check (
    username ~ '^[a-z0-9._]{3,20}$' and username !~ '^[._]' and username !~ '[._]$' and username !~ '[._][._]')
);

create table if not exists public.friendships (
  a          uuid not null references auth.users(id) on delete cascade,  -- quien pide
  b          uuid not null references auth.users(id) on delete cascade,  -- quien recibe
  status     text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
create index if not exists friendships_b_idx on public.friendships (b);

create table if not exists public.outings (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users(id) on delete cascade,
  date       date not null,
  type       text not null check (type in ('bar', 'rest', 'club', 'event')),
  place      text not null default '' check (char_length(place) <= 60),
  address    text not null default '' check (char_length(address) <= 120),
  lat        double precision, lon double precision,
  total      numeric(10,2) check (total is null or (total >= 0 and total < 100000)),
  split      text not null default 'none' check (split in ('none', 'equal', 'each', 'items', 'night')),
  paid       boolean not null default false,                 -- pagó la cuenta entera quien la comparte
  items      jsonb not null default '[]',                    -- ticket: [{n, p}]
  pays       jsonb not null default '[]',                    -- cuentas de la noche: [{w (id o nombre), c, a}]
  created_at timestamptz not null default now()
);
create index if not exists outings_owner_idx on public.outings (owner, date);

create table if not exists public.outing_members (
  outing_id  uuid not null references public.outings(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  status     text not null default 'pending' check (status in ('pending', 'saved', 'declined')),
  share      numeric(10,2) check (share is null or (share >= 0 and share < 100000)),
  claims     smallint[] not null default '{}',
  paid       boolean not null default false,                 -- ya le ha devuelto su parte a quien pagó
  updated_at timestamptz not null default now(),
  primary key (outing_id, user_id)
);
create index if not exists outing_members_user_idx on public.outing_members (user_id);

create table if not exists public.plans (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users(id) on delete cascade,
  place      text not null check (char_length(place) between 1 and 60),
  type       text not null default 'bar' check (type in ('bar', 'rest', 'club', 'event')),
  address    text not null default '' check (char_length(address) <= 120),
  lat        double precision, lon double precision,
  day        date,
  time       text check (time is null or time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  options    jsonb,                                          -- votación: [{d: 'YYYY-MM-DD', t: 'HH:MM'}]
  status     text not null default 'open' check (status in ('open', 'cancelled')),
  outing_id  uuid references public.outings(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists plans_owner_idx on public.plans (owner);

create table if not exists public.plan_members (
  plan_id    uuid not null references public.plans(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  response   text not null default 'pending' check (response in ('pending', 'yes', 'no')),
  votes      smallint[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (plan_id, user_id)
);
create index if not exists plan_members_user_idx on public.plan_members (user_id);

create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users(id) on delete cascade,
  place      text not null check (char_length(place) between 1 and 60),
  type       text not null default 'bar' check (type in ('bar', 'rest', 'club', 'event')),
  address    text not null default '' check (char_length(address) <= 120),
  lat        double precision, lon double precision,
  stars      smallint check (stars between 1 and 5),
  note       text not null default '' check (char_length(note) <= 140),
  audience   uuid[],                                         -- null: todos tus amigos
  created_at timestamptz not null default now()
);
create index if not exists posts_owner_idx on public.posts (owner, created_at desc);

create table if not exists public.post_saves (
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.challenges (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users(id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 40),
  month      text not null check (month ~ '^\d{4}-\d{2}$'),
  created_at timestamptz not null default now()
);
create table if not exists public.challenge_members (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  color        text check (color in ('verde', 'ambar', 'rojo')),
  updated_at   timestamptz not null default now(),
  primary key (challenge_id, user_id)
);
create index if not exists challenge_members_user_idx on public.challenge_members (user_id);

-- Avisos pendientes de enviar: los crean las funciones y los envía la Edge Function "amigos-push"
create table if not exists public.notify_queue (
  id         bigserial primary key,
  sender     uuid not null references auth.users(id) on delete cascade,
  target     uuid not null references auth.users(id) on delete cascade,
  title      text not null,
  body       text not null,
  url        text not null default './?amigos=1',
  created_at timestamptz not null default now()
);
create index if not exists notify_queue_sender_idx on public.notify_queue (sender);

alter table public.user_prefs add column if not exists friend_push boolean not null default true;
alter table public.visits add column if not exists friends jsonb not null default '[]';
alter table public.visits add column if not exists outing_id uuid;

alter table public.profiles          enable row level security;
alter table public.friendships       enable row level security;
alter table public.outings           enable row level security;
alter table public.outing_members    enable row level security;
alter table public.plans             enable row level security;
alter table public.plan_members      enable row level security;
alter table public.posts             enable row level security;
alter table public.post_saves        enable row level security;
alter table public.challenges        enable row level security;
alter table public.challenge_members enable row level security;
alter table public.notify_queue      enable row level security;

-- ---------- Ayudantes ----------
create or replace function public._me() returns uuid language plpgsql stable as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'no autorizado' using errcode = '42501'; end if;
  return u;
end $$;

create or replace function public._uname(u uuid) returns text language sql stable security definer set search_path = public as $$
  select coalesce((select '@' || username from public.profiles where user_id = u), 'Alguien')
$$;

create or replace function public._is_friend(x uuid, y uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.friendships f where f.status = 'accepted' and ((f.a = x and f.b = y) or (f.a = y and f.b = x)))
$$;

create or replace function public._friend_ids(x uuid) returns setof uuid language sql stable security definer set search_path = public as $$
  select case when f.a = x then f.b else f.a end from public.friendships f where f.status = 'accepted' and (f.a = x or f.b = x)
$$;

create or replace function public._notify(target uuid, title text, body text, url text default './?amigos=1') returns void
  language plpgsql security definer set search_path = public as $$
begin
  if target is null or target = auth.uid() then return; end if;
  insert into public.notify_queue (sender, target, title, body, url) values (auth.uid(), target, left(title, 120), left(body, 240), url);
end $$;

create or replace function public._fdate(d date) returns text language sql immutable as $$
  select (array['dom','lun','mar','mié','jue','vie','sáb'])[extract(dow from d)::int + 1] || ' ' || extract(day from d)::int || ' ' ||
         (array['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'])[extract(month from d)::int]
$$;

create or replace function public._feur(n numeric) returns text language sql immutable as $$
  select replace(to_char(n, 'FM999990.00'), '.', ',') || ' €'
$$;

-- ---------- Perfil ----------
create or replace function public.username_free(u text) returns boolean language sql stable security definer set search_path = public as $$
  select lower(u) not in ('admin', 'administrador', 'barometro', 'mibarometro', 'soporte', 'support', 'root', 'sistema', 'ayuda', 'equipo')
     and not exists (select 1 from public.profiles p where p.username = lower(u) and p.user_id is distinct from auth.uid())
$$;

create or replace function public.profile_set(u text) returns text language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); v text := lower(trim(u));
begin
  if v !~ '^[a-z0-9._]{3,20}$' or v ~ '^[._]' or v ~ '[._]$' or v ~ '[._][._]' then return 'invalid'; end if;
  if not username_free(v) then return 'taken'; end if;
  insert into public.profiles (user_id, username) values (me, v)
    on conflict (user_id) do update set username = excluded.username, updated_at = now();
  return 'ok';
exception when unique_violation then return 'taken';
end $$;

create or replace function public.profile_prefs(p_searchable boolean, p_auto_accept boolean) returns void
  language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set searchable = coalesce(p_searchable, searchable), auto_accept = coalesce(p_auto_accept, auto_accept), updated_at = now()
   where user_id = _me();
end $$;

create or replace function public.search_users(q text) returns table (id uuid, u text, rel text)
  language sql stable security definer set search_path = public as $$
  select p.user_id, p.username,
         coalesce((select case when f.status = 'accepted' then 'friend' when f.a = auth.uid() then 'sent' else 'received' end
                     from public.friendships f where (f.a = auth.uid() and f.b = p.user_id) or (f.b = auth.uid() and f.a = p.user_id) limit 1), 'none')
    from public.profiles p
   where auth.uid() is not null and p.user_id <> auth.uid() and char_length(trim(both '@ ' from q)) >= 2
     and (p.username = lower(trim(both '@ ' from q)) or (p.searchable and p.username like lower(trim(both '@ ' from q)) || '%'))
   order by p.username = lower(trim(both '@ ' from q)) desc, char_length(p.username)
   limit 12
$$;

-- ---------- Amigos ----------
create or replace function public.friend_request(u text) returns text language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); other uuid; st text;
begin
  if not exists (select 1 from public.profiles where user_id = me) then return 'noprofile'; end if;
  select user_id into other from public.profiles where username = lower(trim(both '@ ' from u));
  if other is null then return 'notfound'; end if;
  if other = me then return 'self'; end if;
  select status into st from public.friendships where a = me and b = other;
  if st is not null then return case when st = 'accepted' then 'friend' else 'sent' end; end if;
  select status into st from public.friendships where a = other and b = me;
  if st = 'accepted' then return 'friend'; end if;
  if st = 'pending' then
    update public.friendships set status = 'accepted' where a = other and b = me;
    perform _notify(other, _uname(me) || ' ha aceptado tu solicitud', 'Ya sois amigos en Barómetro');
    return 'friend';
  end if;
  if (select count(*) from public.friendships where a = me and status = 'pending' and created_at > now() - interval '1 day') >= 40 then return 'limit'; end if;
  insert into public.friendships (a, b) values (me, other);
  perform _notify(other, _uname(me) || ' quiere ser tu amigo', 'Acéptalo en Amigos para compartir salidas y quedar');
  return 'sent';
end $$;

create or replace function public.friend_respond(other uuid, accept boolean) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  if accept then
    update public.friendships set status = 'accepted' where a = other and b = me and status = 'pending';
    if found then perform _notify(other, _uname(me) || ' ha aceptado tu solicitud', 'Ya sois amigos en Barómetro'); end if;
  else
    delete from public.friendships where a = other and b = me and status = 'pending';
  end if;
end $$;

create or replace function public.friend_remove(other uuid) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  delete from public.friendships where (a = me and b = other) or (a = other and b = me);
end $$;

-- ---------- Salidas compartidas ----------
-- p: {date, type, place, address, lat, lon, total, split, paid, items, pays, my_share, my_claims, members: [{id, share, claims}]}
create or replace function public.outing_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); oid uuid; m jsonb; uid uuid; sh numeric; n int := 0; d date; body text;
begin
  if jsonb_typeof(p->'members') <> 'array' or jsonb_array_length(p->'members') = 0 then raise exception 'sin amigos'; end if;
  if jsonb_array_length(p->'members') > 20 then raise exception 'demasiados'; end if;
  d := (p->>'date')::date;
  insert into public.outings (owner, date, type, place, address, lat, lon, total, split, paid, items, pays)
  values (me, d, coalesce(p->>'type', 'bar'), left(coalesce(p->>'place', ''), 60), left(coalesce(p->>'address', ''), 120),
          (p->>'lat')::float8, (p->>'lon')::float8, nullif(p->>'total', '')::numeric, coalesce(p->>'split', 'none'),
          coalesce((p->>'paid')::boolean, false), coalesce(p->'items', '[]'), coalesce(p->'pays', '[]'))
  returning id into oid;
  insert into public.outing_members (outing_id, user_id, status, share, claims)
  values (oid, me, 'saved', nullif(p->>'my_share', '')::numeric,
          coalesce((select array_agg(x::smallint) from jsonb_array_elements_text(coalesce(p->'my_claims', '[]')) x), '{}'));
  for m in select * from jsonb_array_elements(p->'members') loop
    uid := (m->>'id')::uuid;
    if uid = me or not _is_friend(me, uid) then continue; end if;
    sh := nullif(m->>'share', '')::numeric;
    insert into public.outing_members (outing_id, user_id, share, claims)
    values (oid, uid, sh, coalesce((select array_agg(x::smallint) from jsonb_array_elements_text(coalesce(m->'claims', '[]')) x), '{}'))
    on conflict do nothing;
    n := n + 1;
    body := coalesce(nullif(p->>'place', ''), 'Una salida') || ' · ' || _fdate(d) ||
            case when p->>'split' = 'items' then ' · marca lo que tomaste'
                 when sh is not null and sh > 0 then ' · tu parte ' || _feur(sh) else '' end;
    perform _notify(uid, case when p->>'split' = 'night' then _uname(me) || ' ha apuntado las cuentas de la noche'
                              else _uname(me) || ' te ha añadido a una salida' end, body);
  end loop;
  if n = 0 then raise exception 'ninguno es tu amigo'; end if;
  return oid;
end $$;

create or replace function public.outing_respond(oid uuid, accept boolean, p_share numeric default null, p_claims smallint[] default null)
  returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); o public.outings;
begin
  select * into o from public.outings where id = oid;
  if o.id is null then return; end if;
  update public.outing_members set status = case when accept then 'saved' else 'declined' end,
         share = coalesce(p_share, share), claims = coalesce(p_claims, claims), updated_at = now()
   where outing_id = oid and user_id = me;
  if found and not accept then
    perform _notify(o.owner, _uname(me) || ' dice que no fue', coalesce(nullif(o.place, ''), 'La salida') || ' · ' || _fdate(o.date));
  end if;
end $$;

-- Lo mío en una salida: qué marqué del ticket y mi parte
create or replace function public.outing_mine(oid uuid, p_claims smallint[], p_share numeric) returns void
  language plpgsql security definer set search_path = public as $$
begin
  update public.outing_members set claims = coalesce(p_claims, claims), share = coalesce(p_share, share), updated_at = now()
   where outing_id = oid and user_id = _me();
end $$;

create or replace function public.outing_paid(oid uuid, member uuid, p_paid boolean) returns void
  language plpgsql security definer set search_path = public as $$
begin
  update public.outing_members m set paid = p_paid, updated_at = now()
   where m.outing_id = oid and m.user_id = member and exists (select 1 from public.outings o where o.id = oid and o.owner = _me());
end $$;

create or replace function public.outing_delete(oid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.outings where id = oid and owner = _me();
end $$;

-- ---------- Planes y votaciones ----------
-- p: {place, type, address, lat, lon, day, time, options: [{d, t}], members: [uuid]}
create or replace function public.plan_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pid uuid; uid uuid; n int := 0; opts jsonb := p->'options'; poll boolean;
begin
  poll := jsonb_typeof(opts) = 'array' and jsonb_array_length(opts) >= 2;
  if not poll and (p->>'day' is null or p->>'time' is null) then raise exception 'falta el día'; end if;
  if poll and jsonb_array_length(opts) > 8 then raise exception 'demasiadas opciones'; end if;
  insert into public.plans (owner, place, type, address, lat, lon, day, time, options)
  values (me, left(p->>'place', 60), coalesce(p->>'type', 'bar'), left(coalesce(p->>'address', ''), 120), (p->>'lat')::float8, (p->>'lon')::float8,
          case when poll then null else (p->>'day')::date end, case when poll then null else p->>'time' end, case when poll then opts else null end)
  returning id into pid;
  insert into public.plan_members (plan_id, user_id, response) values (pid, me, 'yes');
  for uid in select (x #>> '{}')::uuid from jsonb_array_elements(coalesce(p->'members', '[]')) x loop
    if uid = me or not _is_friend(me, uid) then continue; end if;
    insert into public.plan_members (plan_id, user_id) values (pid, uid) on conflict do nothing;
    n := n + 1;
    if n > 20 then raise exception 'demasiados'; end if;
    if poll then perform _notify(uid, _uname(me) || ' quiere quedar: vota cuándo', left(p->>'place', 60) || ' · ' || jsonb_array_length(opts) || ' opciones de día y hora', './?plan=' || pid);
    else perform _notify(uid, _uname(me) || ' te propone quedar', left(p->>'place', 60) || ' · ' || _fdate((p->>'day')::date) || ' a las ' || (p->>'time'), './?plan=' || pid);
    end if;
  end loop;
  if n = 0 then raise exception 'ninguno es tu amigo'; end if;
  return pid;
end $$;

create or replace function public.plan_rsvp(pid uuid, resp text) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pl public.plans;
begin
  if resp not in ('yes', 'no', 'pending') then return; end if;
  select * into pl from public.plans where id = pid;
  update public.plan_members set response = resp, updated_at = now() where plan_id = pid and user_id = me;
  if found and resp <> 'pending' and pl.owner <> me then
    perform _notify(pl.owner, _uname(me) || case when resp = 'yes' then ' va' else ' no puede ir' end,
      pl.place || coalesce(' · ' || _fdate(pl.day) || ' a las ' || pl.time, ''), './?plan=' || pid);
  end if;
end $$;

create or replace function public.plan_vote(pid uuid, p_votes smallint[]) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.plan_members set votes = coalesce(p_votes, '{}'), updated_at = now()
   where plan_id = pid and user_id = _me();
end $$;

-- Quien propuso la votación elige la opción ganadora: el plan pasa a invitación con día y hora
create or replace function public.plan_close(pid uuid, idx int) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pl public.plans; o jsonb; m record;
begin
  select * into pl from public.plans where id = pid and owner = me;
  if pl.id is null or pl.options is null then return; end if;
  o := pl.options -> idx;
  if o is null then return; end if;
  update public.plans set day = (o->>'d')::date, time = o->>'t', updated_at = now() where id = pid;
  update public.plan_members set response = case when user_id = me or idx::smallint = any(votes) then 'yes' else 'pending' end, updated_at = now() where plan_id = pid;
  for m in select user_id from public.plan_members where plan_id = pid and user_id <> me loop
    perform _notify(m.user_id, 'Plan decidido: ' || pl.place, _fdate((o->>'d')::date) || ' a las ' || (o->>'t') || ' · ' || _uname(me), './?plan=' || pid);
  end loop;
end $$;

create or replace function public.plan_edit(pid uuid, p_day date, p_time text) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pl public.plans; m record;
begin
  select * into pl from public.plans where id = pid and owner = me and status = 'open';
  if pl.id is null or p_time !~ '^[0-2][0-9]:[0-5][0-9]$' then return; end if;
  update public.plans set day = p_day, time = p_time, options = null, updated_at = now() where id = pid;
  update public.plan_members set response = 'pending', updated_at = now() where plan_id = pid and user_id <> me;
  for m in select user_id from public.plan_members where plan_id = pid and user_id <> me loop
    perform _notify(m.user_id, 'Cambio de plan: ' || pl.place, 'Ahora es el ' || _fdate(p_day) || ' a las ' || p_time || ' · ¿sigues pudiendo?', './?plan=' || pid);
  end loop;
end $$;

create or replace function public.plan_cancel(pid uuid) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pl public.plans; m record;
begin
  select * into pl from public.plans where id = pid and owner = me;
  if pl.id is null then return; end if;
  update public.plans set status = 'cancelled', updated_at = now() where id = pid;
  for m in select user_id from public.plan_members where plan_id = pid and user_id <> me and response <> 'no' loop
    perform _notify(m.user_id, 'Plan cancelado: ' || pl.place, _uname(me) || ' lo ha cancelado');
  end loop;
end $$;

create or replace function public.plan_link_outing(pid uuid, oid uuid) returns boolean language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  if not exists (select 1 from public.plan_members where plan_id = pid and user_id = me) then return false; end if;
  update public.plans set outing_id = oid, updated_at = now() where id = pid and outing_id is null
     and exists (select 1 from public.outings o where o.id = oid and o.owner = me);
  return found;
end $$;

-- ---------- Tablón ----------
create or replace function public.post_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pid uuid;
begin
  if (select count(*) from public.posts where owner = me and created_at > now() - interval '1 day') >= 30 then raise exception 'límite'; end if;
  insert into public.posts (owner, place, type, address, lat, lon, stars, note, audience)
  values (me, left(p->>'place', 60), coalesce(p->>'type', 'bar'), left(coalesce(p->>'address', ''), 120), (p->>'lat')::float8, (p->>'lon')::float8,
          nullif(p->>'stars', '')::smallint, left(coalesce(p->>'note', ''), 140),
          case when jsonb_typeof(p->'audience') = 'array' then (select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'audience') x) end)
  returning id into pid;
  return pid;
end $$;

create or replace function public.post_delete(pid uuid) returns void language plpgsql security definer set search_path = public as $$
begin delete from public.posts where id = pid and owner = _me(); end $$;

create or replace function public.post_save(pid uuid, p_on boolean) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  if p_on then
    insert into public.post_saves (post_id, user_id) select pid, me from public.posts p
     where p.id = pid and (p.owner = me or (_is_friend(p.owner, me) and (p.audience is null or me = any(p.audience))))
    on conflict do nothing;
  else delete from public.post_saves where post_id = pid and user_id = me; end if;
end $$;

-- ---------- Retos ----------
create or replace function public.challenge_create(p_title text, p_month text) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); cid uuid;
begin
  if (select count(*) from public.challenges where owner = me and created_at > now() - interval '1 day') >= 10 then raise exception 'límite'; end if;
  insert into public.challenges (owner, title, month) values (me, left(trim(p_title), 40), p_month) returning id into cid;
  insert into public.challenge_members (challenge_id, user_id) values (cid, me);
  return cid;
end $$;

create or replace function public.challenge_join(cid uuid, p_on boolean) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  if p_on then
    insert into public.challenge_members (challenge_id, user_id) select cid, me from public.challenges c
     where c.id = cid and (c.owner = me or _is_friend(c.owner, me)) on conflict do nothing;
  else
    delete from public.challenge_members where challenge_id = cid and user_id = me;
    delete from public.challenges c where c.id = cid and not exists (select 1 from public.challenge_members m where m.challenge_id = cid);
  end if;
end $$;

-- Solo se guarda el color del semáforo del mes, nunca importes
create or replace function public.challenge_color(p_month text, p_color text) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_color not in ('verde', 'ambar', 'rojo') then return; end if;
  update public.challenge_members m set color = p_color, updated_at = now()
   from public.challenges c where c.id = m.challenge_id and c.month = p_month and m.user_id = _me() and m.color is distinct from p_color;
end $$;

-- ---------- Todo lo de Amigos en una sola llamada ----------
create or replace function public.amigos_state() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := _me(); res jsonb;
begin
  with fr as (select _friend_ids(me) as id),
  my_outings as (
    select o.id from public.outings o where o.owner = me and o.date > current_date - 150
    union select m.outing_id from public.outing_members m join public.outings o on o.id = m.outing_id where m.user_id = me and o.date > current_date - 150),
  my_plans as (
    select pl.id from public.plans pl join public.plan_members m on m.plan_id = pl.id
     where m.user_id = me and (pl.day is null or pl.day >= current_date - 4) and (pl.status = 'open' or pl.updated_at > now() - interval '3 days'))
  select jsonb_build_object(
    'me', (select jsonb_build_object('id', p.user_id, 'u', p.username, 'searchable', p.searchable, 'auto', p.auto_accept) from public.profiles p where p.user_id = me),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username) order by p.username) from fr join public.profiles p on p.user_id = fr.id), '[]'),
    'req_in', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username, 'at', f.created_at) order by f.created_at desc)
                          from public.friendships f join public.profiles p on p.user_id = f.a where f.b = me and f.status = 'pending'), '[]'),
    'req_out', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username))
                          from public.friendships f join public.profiles p on p.user_id = f.b where f.a = me and f.status = 'pending'), '[]'),
    'outings', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.id, 'owner', o.owner, 'date', o.date, 'type', o.type, 'place', o.place, 'address', o.address, 'lat', o.lat, 'lon', o.lon,
        'total', o.total, 'split', o.split, 'paid', o.paid, 'items', o.items, 'pays', o.pays, 'at', o.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'status', m.status, 'share', m.share, 'claims', m.claims, 'paid', m.paid))
                      from public.outing_members m left join public.profiles pr on pr.user_id = m.user_id where m.outing_id = o.id))
        order by o.date desc, o.created_at desc) from public.outings o where o.id in (select id from my_outings)), '[]'),
    'plans', coalesce((select jsonb_agg(jsonb_build_object(
        'id', pl.id, 'owner', pl.owner, 'place', pl.place, 'type', pl.type, 'address', pl.address, 'lat', pl.lat, 'lon', pl.lon,
        'day', pl.day, 'time', pl.time, 'options', pl.options, 'status', pl.status, 'outing_id', pl.outing_id, 'at', pl.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'r', m.response, 'votes', m.votes))
                      from public.plan_members m left join public.profiles pr on pr.user_id = m.user_id where m.plan_id = pl.id))
        order by pl.day nulls first, pl.time) from public.plans pl where pl.id in (select id from my_plans)), '[]'),
    'posts', coalesce((select jsonb_agg(x order by x->>'at' desc) from (
        select jsonb_build_object('id', p.id, 'owner', p.owner, 'u', pr.username, 'place', p.place, 'type', p.type, 'address', p.address,
          'lat', p.lat, 'lon', p.lon, 'stars', p.stars, 'note', p.note, 'at', p.created_at, 'audience', p.audience,
          'amount', p.amount, 'day', p.visit_date,
          'saves', (select count(*) from public.post_saves s where s.post_id = p.id),
          'saved', exists (select 1 from public.post_saves s where s.post_id = p.id and s.user_id = me)) as x
          from public.posts p join public.profiles pr on pr.user_id = p.owner
         where p.created_at > now() - interval '180 days'
           and (p.owner = me or (p.owner in (select id from fr) and (p.audience is null or me = any(p.audience))))
         order by p.created_at desc limit 60) t), '[]'),
    'challenges', coalesce((select jsonb_agg(jsonb_build_object(
        'id', c.id, 'owner', c.owner, 'owner_u', (select username from public.profiles where user_id = c.owner), 'title', c.title, 'month', c.month,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'color', m.color))
                      from public.challenge_members m left join public.profiles pr on pr.user_id = m.user_id where m.challenge_id = c.id))
        order by c.month desc, c.created_at desc)
        from public.challenges c
       where c.month >= to_char(current_date - interval '1 month', 'YYYY-MM')
         and (c.owner = me or c.owner in (select id from fr) or exists (select 1 from public.challenge_members m where m.challenge_id = c.id and m.user_id = me))), '[]')
  ) into res;
  return res;
end $$;

-- Permisos: solo usuarios con sesión pueden llamar a las funciones públicas
do $$
declare f text;
begin
  foreach f in array array[
    'username_free(text)', 'profile_set(text)', 'profile_prefs(boolean,boolean)', 'search_users(text)',
    'friend_request(text)', 'friend_respond(uuid,boolean)', 'friend_remove(uuid)',
    'outing_create(jsonb)', 'outing_respond(uuid,boolean,numeric,smallint[])', 'outing_mine(uuid,smallint[],numeric)', 'outing_paid(uuid,uuid,boolean)', 'outing_delete(uuid)',
    'plan_create(jsonb)', 'plan_rsvp(uuid,text)', 'plan_vote(uuid,smallint[])', 'plan_close(uuid,integer)', 'plan_edit(uuid,date,text)', 'plan_cancel(uuid)', 'plan_link_outing(uuid,uuid)',
    'post_create(jsonb)', 'post_delete(uuid)', 'post_save(uuid,boolean)',
    'challenge_create(text,text)', 'challenge_join(uuid,boolean)', 'challenge_color(text,text)', 'amigos_state()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['_me()', '_uname(uuid)', '_is_friend(uuid,uuid)', '_friend_ids(uuid)', '_notify(uuid,text,text,text)', '_fdate(date)', '_feur(numeric)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

-- Para comprobar si un usuario está libre al crear la cuenta (antes de tener sesión)
grant execute on function public.username_free(text) to anon;

-- v9 · Tablón: lo que gastaste (opcional, enlazado a un día) y editar tus publicaciones
alter table public.posts add column if not exists amount numeric(10,2) check (amount is null or (amount >= 0 and amount < 100000));
alter table public.posts add column if not exists visit_date date;

create or replace function public.post_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pid uuid;
begin
  if (select count(*) from public.posts where owner = me and created_at > now() - interval '1 day') >= 30 then raise exception 'límite'; end if;
  insert into public.posts (owner, place, type, address, lat, lon, stars, note, audience, amount, visit_date)
  values (me, left(p->>'place', 60), coalesce(p->>'type', 'bar'), left(coalesce(p->>'address', ''), 120), (p->>'lat')::float8, (p->>'lon')::float8,
          nullif(p->>'stars', '')::smallint, left(coalesce(p->>'note', ''), 140),
          case when jsonb_typeof(p->'audience') = 'array' then (select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'audience') x) end,
          nullif(p->>'amount', '')::numeric, nullif(p->>'visit_date', '')::date)
  returning id into pid;
  return pid;
end $$;

create or replace function public.post_update(pid uuid, p jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.posts set
    stars = nullif(p->>'stars', '')::smallint,
    note = left(coalesce(p->>'note', ''), 140),
    audience = case when jsonb_typeof(p->'audience') = 'array' then (select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'audience') x) end,
    amount = nullif(p->>'amount', '')::numeric,
    visit_date = nullif(p->>'visit_date', '')::date
  where id = pid and owner = _me();
end $$;
revoke all on function public.post_update(uuid, jsonb) from public, anon;
grant execute on function public.post_update(uuid, jsonb) to authenticated;

-- v10 · Tutoriales vistos por cada cuenta ('inicio' = primera vez, 'novedades-amigos' = lo nuevo).
-- 'forzar-todo' hace que vuelva a ver los dos (primero el de primera vez y después las novedades).
alter table public.user_prefs add column if not exists tours text[] not null default '{}';

-- v11 · Panel de administración: usuario y actividad de Amigos de cada persona
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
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
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_spent,
             (select count(*) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_visits,
             (select max(v.date) from public.visits v where v.user_id = au.id) as last_visit
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- v12 · Si alguien había dicho que iba y luego no, el aviso dice que se raja
create or replace function public.plan_rsvp(pid uuid, resp text) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pl public.plans; prev text;
begin
  if resp not in ('yes', 'no', 'pending') then return; end if;
  select * into pl from public.plans where id = pid;
  select response into prev from public.plan_members where plan_id = pid and user_id = me;
  update public.plan_members set response = resp, updated_at = now() where plan_id = pid and user_id = me;
  if found and resp <> 'pending' and resp is distinct from prev and pl.owner <> me then
    perform _notify(pl.owner, _uname(me) || case when resp = 'yes' then ' va' when prev = 'yes' then ' se raja' else ' no puede ir' end,
      pl.place || coalesce(' · ' || _fdate(pl.day) || ' a las ' || pl.time, ''), './?plan=' || pid);
  end if;
end $$;

-- v13 · Panel de administración: también en qué gasta cada persona (por tipo, este mes y en total)
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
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
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_spent,
             (select count(*) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_visits,
             (select max(v.date) from public.visits v where v.user_id = au.id) as last_visit,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id) as total_spent,
             (select jsonb_object_agg(t.type, t.s) from (select v.type, sum(v.amount) s from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date) group by v.type) t) as month_by_type,
             (select jsonb_object_agg(t.type, jsonb_build_object('s', t.s, 'n', t.n)) from (select v.type, sum(v.amount) s, count(*) n from public.visits v where v.user_id = au.id group by v.type) t) as total_by_type
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- v14 · Panel de administración: en qué gasta cada persona y sus últimas salidas con el día
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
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
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_spent,
             (select count(*) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_visits,
             (select max(v.date) from public.visits v where v.user_id = au.id) as last_visit,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id) as total_spent,
             (select jsonb_object_agg(t.type, t.s) from (select v.type, sum(v.amount) s from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date) group by v.type) t) as month_by_type,
             (select jsonb_object_agg(t.type, jsonb_build_object('s', t.s, 'n', t.n)) from (select v.type, sum(v.amount) s, count(*) n from public.visits v where v.user_id = au.id group by v.type) t) as total_by_type,
             (select jsonb_agg(jsonb_build_object('d', r.date, 't', r.type, 'a', r.amount, 'p', r.pending) order by r.date desc, r.created_at desc) from (select v.date, v.type, v.amount, v.pending, v.created_at from public.visits v where v.user_id = au.id order by v.date desc, v.created_at desc limit 12) r) as recent
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- v15 · Panel de administración: últimas salidas con día, sitio y ubicación
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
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
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_spent,
             (select count(*) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_visits,
             (select max(v.date) from public.visits v where v.user_id = au.id) as last_visit,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id) as total_spent,
             (select jsonb_object_agg(t.type, t.s) from (select v.type, sum(v.amount) s from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date) group by v.type) t) as month_by_type,
             (select jsonb_object_agg(t.type, jsonb_build_object('s', t.s, 'n', t.n)) from (select v.type, sum(v.amount) s, count(*) n from public.visits v where v.user_id = au.id group by v.type) t) as total_by_type,
             (select jsonb_agg(jsonb_build_object('d', r.date, 't', r.type, 'a', r.amount, 'p', r.pending, 'n', r.place, 'ad', r.address, 'la', r.lat, 'lo', r.lon) order by r.date desc, r.created_at desc) from (select v.date, v.type, v.amount, v.pending, v.place, v.created_at, pl.address, pl.lat, pl.lon from public.visits v left join public.places pl on pl.id = v.place_id where v.user_id = au.id order by v.date desc, v.created_at desc limit 12) r) as recent
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- v16 · Panel de administración SIN los gastos de cada persona (escondido a petición del dueño).
-- Para reactivarlo: volver a ejecutar el bloque v15 de arriba y poner SHOW_GASTOS = true en admin.html.
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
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
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- v17 · Panel de administración: tampoco envía cuántas visitas y sitios tiene cada persona; solo los totales de todos juntos.
-- Para reactivar los gastos por persona: ejecutar el bloque v15 y poner SHOW_GASTOS = true en admin.html.
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
    'visits_total', (select count(*) from public.visits),
    'places_total', (select count(*) from public.places),
    'users', (select coalesce(jsonb_agg(u order by u.created_at desc), '[]'::jsonb) from (
      select au.id, au.email, au.created_at, au.last_sign_in_at, au.banned_until,
             coalesce(au.raw_app_meta_data->>'role', '') as role,
             (select max(rt.updated_at) from auth.refresh_tokens rt where rt.user_id = au.id::text) as last_refresh,
             (select max(v.updated_at) from public.visits v where v.user_id = au.id) as last_change,
             (select count(*) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as files,
             (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as file_bytes,
             (select count(*) from auth.sessions s where s.user_id = au.id) as sessions,
             (select count(*) from public.push_subscriptions ps where ps.user_id = au.id) as devices,
             coalesce(up.installed, false) as installed, up.installed_platform, up.installed_seen_at, up.last_seen_at,
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- v18 · Panel de administración (gastos activados): en qué gasta cada persona y sus últimas salidas con día, sitio, ubicación y con quién.
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
    'visits_total', (select count(*) from public.visits),
    'places_total', (select count(*) from public.places),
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
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_spent,
             (select count(*) from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date)) as month_visits,
             (select max(v.date) from public.visits v where v.user_id = au.id) as last_visit,
             (select coalesce(sum(v.amount), 0) from public.visits v where v.user_id = au.id) as total_spent,
             (select jsonb_object_agg(t.type, t.s) from (select v.type, sum(v.amount) s from public.visits v where v.user_id = au.id and v.date >= date_trunc('month', current_date) group by v.type) t) as month_by_type,
             (select jsonb_object_agg(t.type, jsonb_build_object('s', t.s, 'n', t.n)) from (select v.type, sum(v.amount) s, count(*) n from public.visits v where v.user_id = au.id group by v.type) t) as total_by_type,
             (select jsonb_agg(jsonb_build_object('d', r.date, 't', r.type, 'a', r.amount, 'p', r.pending, 'n', r.place, 'ad', r.address, 'la', r.lat, 'lo', r.lon, 'c', r.company, 'f', r.friends) order by r.date desc, r.created_at desc) from (select v.date, v.type, v.amount, v.pending, v.place, v.created_at, v.company, v.friends, pl.address, pl.lat, pl.lon from public.visits v left join public.places pl on pl.id = v.place_id where v.user_id = au.id order by v.date desc, v.created_at desc limit 12) r) as recent
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- v19 · Gastos por persona ESCONDIDOS otra vez: se vuelve a la versión v17 de admin_overview (ejecutada de nuevo en el servidor).
create or replace function public.admin_overview() returns jsonb
  language sql security definer set search_path = public, auth, storage stable as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'friendships', (select count(*) from public.friendships where status = 'accepted'),
    'plans_total', (select count(*) from public.plans),
    'outings_total', (select count(*) from public.outings),
    'visits_total', (select count(*) from public.visits),
    'places_total', (select count(*) from public.places),
    'users', (select coalesce(jsonb_agg(u order by u.created_at desc), '[]'::jsonb) from (
      select au.id, au.email, au.created_at, au.last_sign_in_at, au.banned_until,
             coalesce(au.raw_app_meta_data->>'role', '') as role,
             (select max(rt.updated_at) from auth.refresh_tokens rt where rt.user_id = au.id::text) as last_refresh,
             (select max(v.updated_at) from public.visits v where v.user_id = au.id) as last_change,
             (select count(*) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as files,
             (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o where o.bucket_id = 'tickets' and (storage.foldername(o.name))[1] = au.id::text) as file_bytes,
             (select count(*) from auth.sessions s where s.user_id = au.id) as sessions,
             (select count(*) from public.push_subscriptions ps where ps.user_id = au.id) as devices,
             coalesce(up.installed, false) as installed, up.installed_platform, up.installed_seen_at, up.last_seen_at,
             coalesce(up.morning_reminder, false) as morning_reminder,
             coalesce(up.friend_push, true) as friend_push, coalesce(up.tours, '{}') as tours,
             pr.username, coalesce(pr.searchable, true) as searchable,
             (select count(*) from public.friendships f where f.status = 'accepted' and (f.a = au.id or f.b = au.id)) as friends,
             (select count(*) from public.friendships f where f.status = 'pending' and f.b = au.id) as requests_in,
             (select count(*) from public.outings o where o.owner = au.id) as outings,
             (select count(*) from public.plans pl where pl.owner = au.id) as plans,
             (select count(*) from public.posts po where po.owner = au.id) as posts,
             (select count(*) from public.challenge_members cm where cm.user_id = au.id) as challenges
      from auth.users au left join public.user_prefs up on up.user_id = au.id left join public.profiles pr on pr.user_id = au.id) u)
  )
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- =====================================================================
-- v20 · Cafetería, invitar «corre de mi cuenta», tablón con fotos, likes,
--       comentarios y «con quién fui», «Quiero ir» compartido y aviso
--       una hora antes de un plan.
-- =====================================================================

-- Cafetería como tipo de sitio
alter table public.visits   drop constraint if exists visits_type_check;
alter table public.visits   add constraint visits_type_check   check (type in ('bar', 'rest', 'club', 'event', 'cafe'));
alter table public.places   drop constraint if exists places_type_check;
alter table public.places   add constraint places_type_check   check (type in ('bar', 'rest', 'club', 'event', 'cafe'));
alter table public.outings  drop constraint if exists outings_type_check;
alter table public.outings  add constraint outings_type_check  check (type in ('bar', 'rest', 'club', 'event', 'cafe'));
alter table public.plans    drop constraint if exists plans_type_check;
alter table public.plans    add constraint plans_type_check    check (type in ('bar', 'rest', 'club', 'event', 'cafe'));
alter table public.posts    drop constraint if exists posts_type_check;
alter table public.posts    add constraint posts_type_check    check (type in ('bar', 'rest', 'club', 'event', 'cafe'));

-- Invitar: «treat» = corre de la cuenta de quien la comparte (a los demás les sale gratis)
alter table public.outings drop constraint if exists outings_split_check;
alter table public.outings add constraint outings_split_check check (split in ('none', 'equal', 'each', 'items', 'night', 'treat'));

-- Tablón: fotos, con quién fui (opcional), likes y comentarios
alter table public.posts add column if not exists photos text[] not null default '{}';
alter table public.posts add column if not exists with_users uuid[] not null default '{}';

create table if not exists public.post_likes (
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table if not exists public.post_comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  body       text not null default '' check (char_length(body) <= 300),
  photo      text check (photo is null or char_length(photo) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists post_comments_post_idx on public.post_comments (post_id, created_at);
alter table public.post_likes    enable row level security;
alter table public.post_comments enable row level security;

-- ¿Puede quien llama ver esta publicación? (la usan las funciones y las fotos)
create or replace function public.can_see_post(pid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.posts p where p.id = pid
    and (p.owner = auth.uid() or (_is_friend(p.owner, auth.uid()) and (p.audience is null or auth.uid() = any(p.audience)))))
$$;
revoke all on function public.can_see_post(uuid) from public, anon;
grant execute on function public.can_see_post(uuid) to authenticated;

-- Fotos del tablón: post-photos/<dueño>/<publicación>/<n>.jpg. Privadas: solo las ve quien puede ver la publicación.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-photos', 'post-photos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "post-photos: ver"    on storage.objects;
drop policy if exists "post-photos: subir"  on storage.objects;
drop policy if exists "post-photos: borrar" on storage.objects;
create policy "post-photos: ver" on storage.objects for select to authenticated
  using (bucket_id = 'post-photos' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.can_see_post(((storage.foldername(name))[2])::uuid)));
create policy "post-photos: subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'post-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "post-photos: borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'post-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create or replace function public.post_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pid uuid := coalesce(nullif(p->>'id', '')::uuid, gen_random_uuid());
begin
  if (select count(*) from public.posts where owner = me and created_at > now() - interval '1 day') >= 30 then raise exception 'límite'; end if;
  insert into public.posts (id, owner, place, type, address, lat, lon, stars, note, audience, amount, visit_date, photos, with_users)
  values (pid, me, left(p->>'place', 60), coalesce(p->>'type', 'bar'), left(coalesce(p->>'address', ''), 120), (p->>'lat')::float8, (p->>'lon')::float8,
          nullif(p->>'stars', '')::smallint, left(coalesce(p->>'note', ''), 140),
          case when jsonb_typeof(p->'audience') = 'array' then (select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'audience') x) end,
          nullif(p->>'amount', '')::numeric, nullif(p->>'visit_date', '')::date,
          coalesce((select array_agg(left(x #>> '{}', 200)) from jsonb_array_elements(coalesce(p->'photos', '[]')) x), '{}'),
          coalesce((select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(coalesce(p->'with_users', '[]')) x where _is_friend(me, (x #>> '{}')::uuid)), '{}'))
  returning id into pid;
  return pid;
end $$;

create or replace function public.post_update(pid uuid, p jsonb) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  update public.posts set
    stars = nullif(p->>'stars', '')::smallint,
    note = left(coalesce(p->>'note', ''), 140),
    audience = case when jsonb_typeof(p->'audience') = 'array' then (select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'audience') x) end,
    amount = nullif(p->>'amount', '')::numeric,
    visit_date = nullif(p->>'visit_date', '')::date,
    photos = case when p ? 'photos' then coalesce((select array_agg(left(x #>> '{}', 200)) from jsonb_array_elements(p->'photos') x), '{}') else photos end,
    with_users = case when p ? 'with_users' then coalesce((select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'with_users') x where _is_friend(me, (x #>> '{}')::uuid)), '{}') else with_users end
  where id = pid and owner = me;
end $$;

create or replace function public.post_like(pid uuid, p_on boolean) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); ow uuid; pl text;
begin
  if not can_see_post(pid) then return; end if;
  if p_on then
    insert into public.post_likes (post_id, user_id) values (pid, me) on conflict do nothing;
    if found then
      select owner, place into ow, pl from public.posts where id = pid;
      perform _notify(ow, _uname(me) || ' le ha dado me gusta a tu recomendación', pl, './?post=' || pid);
    end if;
  else delete from public.post_likes where post_id = pid and user_id = me; end if;
end $$;

create or replace function public.post_comment(pid uuid, p_body text, p_photo text default null) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); cid uuid; ow uuid; pl text; m uuid;
begin
  if not can_see_post(pid) then raise exception 'no autorizado'; end if;
  if char_length(trim(coalesce(p_body, ''))) = 0 and p_photo is null then raise exception 'vacío'; end if;
  if (select count(*) from public.post_comments where user_id = me and created_at > now() - interval '1 hour') >= 60 then raise exception 'límite'; end if;
  insert into public.post_comments (post_id, user_id, body, photo) values (pid, me, left(trim(coalesce(p_body, '')), 300), p_photo) returning id into cid;
  select owner, place into ow, pl from public.posts where id = pid;
  perform _notify(ow, _uname(me) || ' ha comentado tu recomendación', pl || coalesce(': ' || nullif(left(trim(p_body), 80), ''), ''), './?post=' || pid);
  -- también a quienes ya comentaron (salvo a quien comenta)
  for m in select distinct c.user_id from public.post_comments c where c.post_id = pid and c.user_id <> me and c.user_id <> ow loop
    perform _notify(m, _uname(me) || ' también ha comentado en ' || pl, coalesce(nullif(left(trim(p_body), 80), ''), 'Una foto'), './?post=' || pid);
  end loop;
  return cid;
end $$;

create or replace function public.post_comment_delete(cid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.post_comments c where c.id = cid and (c.user_id = _me() or exists (select 1 from public.posts p where p.id = c.post_id and p.owner = _me()));
end $$;

create or replace function public.post_comments_list(pid uuid) returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not can_see_post(pid) then return '[]'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'by', c.user_id, 'u', pr.username, 'body', c.body, 'photo', c.photo, 'at', c.created_at) order by c.created_at)
    from public.post_comments c left join public.profiles pr on pr.user_id = c.user_id where c.post_id = pid), '[]');
end $$;

-- «Quiero ir» compartido: quién lo ve (solo yo / todos tus amigos / elegidos)
alter table public.places add column if not exists want_aud text not null default 'yo' check (want_aud in ('yo', 'todos', 'elegir'));
alter table public.places add column if not exists want_who uuid[] not null default '{}';

create or replace function public.want_metoo(p_owner uuid, p_place text) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  if not _is_friend(me, p_owner) then return; end if;
  perform _notify(p_owner, _uname(me) || ' también quiere ir a ' || left(p_place, 60), '¿Quedáis? Proponle día y hora en Barómetro');
end $$;

-- Aviso una hora antes de un plan (lo envía la Edge Function cada 5 minutos)
alter table public.plans add column if not exists reminded_1h boolean not null default false;
create or replace function public.plans_due_soon() returns table (plan_id uuid, plan_place text, plan_time text, plan_members uuid[])
  language plpgsql security definer set search_path = public as $$
begin
  return query
  with due as (
    update public.plans pl set reminded_1h = true
     where pl.status = 'open' and not pl.reminded_1h and pl.day is not null and pl.time is not null
       and ((pl.day + pl.time::time) at time zone 'Europe/Madrid') between now() and now() + interval '65 minutes'
    returning pl.id as pid, pl.place as pplace, pl.time as ptime)
  select d.pid, d.pplace, d.ptime, coalesce((select array_agg(m.user_id) from public.plan_members m where m.plan_id = d.pid and m.response = 'yes'), '{}')
    from due d;
end $$;
revoke all on function public.plans_due_soon() from public, anon, authenticated;
grant execute on function public.plans_due_soon() to service_role;
-- Si cambian el día o la hora, vuelve a avisar
create or replace function public._plans_reset_reminder() returns trigger language plpgsql as $$
begin
  if new.day is distinct from old.day or new.time is distinct from old.time then new.reminded_1h := false; end if;
  return new;
end $$;
drop trigger if exists plans_reset_reminder on public.plans;
create trigger plans_reset_reminder before update on public.plans for each row execute function public._plans_reset_reminder();

do $$
declare f text;
begin
  foreach f in array array['post_create(jsonb)', 'post_update(uuid,jsonb)', 'post_like(uuid,boolean)', 'post_comment(uuid,text,text)',
                            'post_comment_delete(uuid)', 'post_comments_list(uuid)', 'want_metoo(uuid,text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Todo lo de Amigos en una sola llamada (ahora con fotos, likes, comentarios y Quiero ir de tus amigos)
create or replace function public.amigos_state() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := _me(); res jsonb;
begin
  with fr as (select _friend_ids(me) as id),
  my_outings as (
    select o.id from public.outings o where o.owner = me and o.date > current_date - 150
    union select m.outing_id from public.outing_members m join public.outings o on o.id = m.outing_id where m.user_id = me and o.date > current_date - 150),
  my_plans as (
    select pl.id from public.plans pl join public.plan_members m on m.plan_id = pl.id
     where m.user_id = me and (pl.day is null or pl.day >= current_date - 4) and (pl.status = 'open' or pl.updated_at > now() - interval '3 days'))
  select jsonb_build_object(
    'me', (select jsonb_build_object('id', p.user_id, 'u', p.username, 'searchable', p.searchable, 'auto', p.auto_accept) from public.profiles p where p.user_id = me),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username) order by p.username) from fr join public.profiles p on p.user_id = fr.id), '[]'),
    'req_in', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username, 'at', f.created_at) order by f.created_at desc)
                          from public.friendships f join public.profiles p on p.user_id = f.a where f.b = me and f.status = 'pending'), '[]'),
    'req_out', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username))
                          from public.friendships f join public.profiles p on p.user_id = f.b where f.a = me and f.status = 'pending'), '[]'),
    'outings', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.id, 'owner', o.owner, 'date', o.date, 'type', o.type, 'place', o.place, 'address', o.address, 'lat', o.lat, 'lon', o.lon,
        'total', o.total, 'split', o.split, 'paid', o.paid, 'items', o.items, 'pays', o.pays, 'at', o.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'status', m.status, 'share', m.share, 'claims', m.claims, 'paid', m.paid))
                      from public.outing_members m left join public.profiles pr on pr.user_id = m.user_id where m.outing_id = o.id))
        order by o.date desc, o.created_at desc) from public.outings o where o.id in (select id from my_outings)), '[]'),
    'plans', coalesce((select jsonb_agg(jsonb_build_object(
        'id', pl.id, 'owner', pl.owner, 'place', pl.place, 'type', pl.type, 'address', pl.address, 'lat', pl.lat, 'lon', pl.lon,
        'day', pl.day, 'time', pl.time, 'options', pl.options, 'status', pl.status, 'outing_id', pl.outing_id, 'at', pl.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'r', m.response, 'votes', m.votes))
                      from public.plan_members m left join public.profiles pr on pr.user_id = m.user_id where m.plan_id = pl.id))
        order by pl.day nulls first, pl.time) from public.plans pl where pl.id in (select id from my_plans)), '[]'),
    'posts', coalesce((select jsonb_agg(x order by x->>'at' desc) from (
        select jsonb_build_object('id', p.id, 'owner', p.owner, 'u', pr.username, 'place', p.place, 'type', p.type, 'address', p.address,
          'lat', p.lat, 'lon', p.lon, 'stars', p.stars, 'note', p.note, 'at', p.created_at, 'audience', p.audience,
          'amount', p.amount, 'day', p.visit_date,
          'photos', p.photos,
          'with', (select coalesce(jsonb_agg(jsonb_build_object('id', w, 'u', wp.username)), '[]') from unnest(p.with_users) w join public.profiles wp on wp.user_id = w),
          'likes', (select count(*) from public.post_likes l where l.post_id = p.id),
          'liked', exists (select 1 from public.post_likes l where l.post_id = p.id and l.user_id = me),
          'likers', (select coalesce(jsonb_agg(lp.username), '[]') from (select l.user_id from public.post_likes l where l.post_id = p.id order by l.created_at limit 8) l2 join public.profiles lp on lp.user_id = l2.user_id),
          'comments', (select count(*) from public.post_comments c where c.post_id = p.id),
          'saves', (select count(*) from public.post_saves s where s.post_id = p.id),
          'saved', exists (select 1 from public.post_saves s where s.post_id = p.id and s.user_id = me)) as x
          from public.posts p join public.profiles pr on pr.user_id = p.owner
         where p.created_at > now() - interval '180 days'
           and (p.owner = me or (p.owner in (select id from fr) and (p.audience is null or me = any(p.audience))))
         order by p.created_at desc limit 60) t), '[]'),
    'wants', coalesce((select jsonb_agg(jsonb_build_object('owner', pl.user_id, 'u', pr.username, 'place', pl.name, 'type', pl.type, 'lat', pl.lat, 'lon', pl.lon, 'address', pl.address) order by pl.updated_at desc)
        from public.places pl join public.profiles pr on pr.user_id = pl.user_id
       where pl.want and pl.user_id in (select id from fr) and (pl.want_aud = 'todos' or (pl.want_aud = 'elegir' and me = any(pl.want_who)))), '[]'),
    'challenges', coalesce((select jsonb_agg(jsonb_build_object(
        'id', c.id, 'owner', c.owner, 'owner_u', (select username from public.profiles where user_id = c.owner), 'title', c.title, 'month', c.month,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'color', m.color))
                      from public.challenge_members m left join public.profiles pr on pr.user_id = m.user_id where m.challenge_id = c.id))
        order by c.month desc, c.created_at desc)
        from public.challenges c
       where c.month >= to_char(current_date - interval '1 month', 'YYYY-MM')
         and (c.owner = me or c.owner in (select id from fr) or exists (select 1 from public.challenge_members m where m.challenge_id = c.id and m.user_id = me))), '[]')
  ) into res;
  return res;
end $$;

-- Avisos de «Invito yo»
create or replace function public.outing_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); oid uuid; m jsonb; uid uuid; sh numeric; n int := 0; d date; body text;
begin
  if jsonb_typeof(p->'members') <> 'array' or jsonb_array_length(p->'members') = 0 then raise exception 'sin amigos'; end if;
  if jsonb_array_length(p->'members') > 20 then raise exception 'demasiados'; end if;
  d := (p->>'date')::date;
  insert into public.outings (owner, date, type, place, address, lat, lon, total, split, paid, items, pays)
  values (me, d, coalesce(p->>'type', 'bar'), left(coalesce(p->>'place', ''), 60), left(coalesce(p->>'address', ''), 120),
          (p->>'lat')::float8, (p->>'lon')::float8, nullif(p->>'total', '')::numeric, coalesce(p->>'split', 'none'),
          coalesce((p->>'paid')::boolean, false), coalesce(p->'items', '[]'), coalesce(p->'pays', '[]'))
  returning id into oid;
  insert into public.outing_members (outing_id, user_id, status, share, claims)
  values (oid, me, 'saved', nullif(p->>'my_share', '')::numeric,
          coalesce((select array_agg(x::smallint) from jsonb_array_elements_text(coalesce(p->'my_claims', '[]')) x), '{}'));
  for m in select * from jsonb_array_elements(p->'members') loop
    uid := (m->>'id')::uuid;
    if uid = me or not _is_friend(me, uid) then continue; end if;
    sh := nullif(m->>'share', '')::numeric;
    insert into public.outing_members (outing_id, user_id, share, claims)
    values (oid, uid, sh, coalesce((select array_agg(x::smallint) from jsonb_array_elements_text(coalesce(m->'claims', '[]')) x), '{}'))
    on conflict do nothing;
    n := n + 1;
    body := coalesce(nullif(p->>'place', ''), 'Una salida') || ' · ' || _fdate(d) ||
            case when p->>'split' = 'treat' then ' · corre de su cuenta'
                 when p->>'split' = 'items' then ' · marca lo que tomaste'
                 when sh is not null and sh > 0 then ' · tu parte ' || _feur(sh) else '' end;
    perform _notify(uid, case when p->>'split' = 'treat' then _uname(me) || ' te ha invitado'
                              when p->>'split' = 'night' then _uname(me) || ' ha apuntado las cuentas de la noche'
                              else _uname(me) || ' te ha añadido a una salida' end, body);
  end loop;
  if n = 0 then raise exception 'ninguno es tu amigo'; end if;
  return oid;
end $$;

-- v21 · Visitas: «treat» = invitaste tú (corre de tu cuenta)
alter table public.visits drop constraint if exists visits_split_mode_check;
alter table public.visits add constraint visits_split_mode_check check (split_mode in ('equal', 'items', 'guest', 'treat'));

-- =====================================================================
-- v22 · Tablón: «con quién fui» también con nombres sin Barómetro (Familia, Ana…)
--       Quiero ir: opiniones de tus amigos (yo también quiero ir, fui y me gustó,
--       fui y no me gustó, cuenta conmigo) con una nota opcional.
-- =====================================================================
alter table public.posts add column if not exists with_names text[] not null default '{}';

create table if not exists public.want_reactions (
  owner      uuid not null references auth.users(id) on delete cascade,   -- quien quiere ir
  place_key  text not null check (char_length(place_key) between 1 and 60),
  user_id    uuid not null references auth.users(id) on delete cascade,   -- quien opina
  kind       text not null check (kind in ('metoo', 'good', 'bad', 'join')),
  note       text not null default '' check (char_length(note) <= 140),
  updated_at timestamptz not null default now(),
  primary key (owner, place_key, user_id)
);
alter table public.want_reactions enable row level security;

-- Clave de un sitio: su nombre en minúsculas, sin espacios de más
create or replace function public._pkey(n text) returns text language sql immutable as $$ select left(lower(regexp_replace(trim(coalesce(n, '')), '\s+', ' ', 'g')), 60) $$;

-- ¿Puede quien llama ver el «Quiero ir» de owner para ese sitio?
create or replace function public._can_see_want(p_owner uuid, p_key text) returns boolean language sql stable security definer set search_path = public as $$
  select p_owner = auth.uid() or exists (select 1 from public.places pl where pl.user_id = p_owner and pl.want and _pkey(pl.name) = p_key
     and _is_friend(p_owner, auth.uid()) and (pl.want_aud = 'todos' or (pl.want_aud = 'elegir' and auth.uid() = any(pl.want_who))))
$$;

create or replace function public.want_react(p_owner uuid, p_place text, p_kind text, p_note text default '') returns void
  language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); k text := _pkey(p_place); prev text;
begin
  if p_owner = me or not _can_see_want(p_owner, k) then return; end if;
  if p_kind is null or p_kind = '' then delete from public.want_reactions where owner = p_owner and place_key = k and user_id = me; return; end if;
  if p_kind not in ('metoo', 'good', 'bad', 'join') then return; end if;
  select kind into prev from public.want_reactions where owner = p_owner and place_key = k and user_id = me;
  insert into public.want_reactions (owner, place_key, user_id, kind, note) values (p_owner, k, me, p_kind, left(trim(coalesce(p_note, '')), 140))
    on conflict (owner, place_key, user_id) do update set kind = excluded.kind, note = excluded.note, updated_at = now();
  if prev is distinct from p_kind then
    perform _notify(p_owner,
      case p_kind when 'metoo' then _uname(me) || ' también quiere ir a ' || left(p_place, 60)
                  when 'good'  then _uname(me) || ' fue a ' || left(p_place, 60) || ' y le gustó'
                  when 'bad'   then _uname(me) || ' fue a ' || left(p_place, 60) || ' y no le gustó'
                  else _uname(me) || ': cuenta conmigo para ir a ' || left(p_place, 60) end,
      coalesce(nullif(left(trim(p_note), 120), ''), case when p_kind in ('metoo', 'join') then '¿Quedáis? Proponle día y hora en Barómetro' else 'Mira lo que te dice en tu «Quiero ir»' end));
  end if;
end $$;

-- Opiniones de un «Quiero ir» (para quien lo quiere y para sus amigos que lo ven)
create or replace function public.want_feedback(p_owner uuid, p_place text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k text := _pkey(p_place);
begin
  if not _can_see_want(p_owner, k) then return '[]'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('by', r.user_id, 'u', pr.username, 'kind', r.kind, 'note', r.note, 'at', r.updated_at) order by r.updated_at desc)
    from public.want_reactions r left join public.profiles pr on pr.user_id = r.user_id
   where r.owner = p_owner and r.place_key = k and (r.user_id = auth.uid() or p_owner = auth.uid() or _is_friend(r.user_id, auth.uid()))), '[]');
end $$;

do $$
declare f text;
begin
  foreach f in array array['want_react(uuid,text,text,text)', 'want_feedback(uuid,text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['_pkey(text)', '_can_see_want(uuid,text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

create or replace function public.post_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pid uuid := coalesce(nullif(p->>'id', '')::uuid, gen_random_uuid());
begin
  if (select count(*) from public.posts where owner = me and created_at > now() - interval '1 day') >= 30 then raise exception 'límite'; end if;
  insert into public.posts (id, owner, place, type, address, lat, lon, stars, note, audience, amount, visit_date, photos, with_users, with_names)
  values (pid, me, left(p->>'place', 60), coalesce(p->>'type', 'bar'), left(coalesce(p->>'address', ''), 120), (p->>'lat')::float8, (p->>'lon')::float8,
          nullif(p->>'stars', '')::smallint, left(coalesce(p->>'note', ''), 140),
          case when jsonb_typeof(p->'audience') = 'array' then (select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'audience') x) end,
          nullif(p->>'amount', '')::numeric, nullif(p->>'visit_date', '')::date,
          coalesce((select array_agg(left(x #>> '{}', 200)) from jsonb_array_elements(coalesce(p->'photos', '[]')) x), '{}'),
          coalesce((select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(coalesce(p->'with_users', '[]')) x where _is_friend(me, (x #>> '{}')::uuid)), '{}'),
          coalesce((select array_agg(left(trim(x #>> '{}'), 30)) from jsonb_array_elements(coalesce(p->'with_names', '[]')) x where trim(x #>> '{}') <> ''), '{}'))
  returning id into pid;
  return pid;
end $$;

create or replace function public.post_update(pid uuid, p jsonb) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  update public.posts set
    stars = nullif(p->>'stars', '')::smallint,
    note = left(coalesce(p->>'note', ''), 140),
    audience = case when jsonb_typeof(p->'audience') = 'array' then (select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'audience') x) end,
    amount = nullif(p->>'amount', '')::numeric,
    visit_date = nullif(p->>'visit_date', '')::date,
    photos = case when p ? 'photos' then coalesce((select array_agg(left(x #>> '{}', 200)) from jsonb_array_elements(p->'photos') x), '{}') else photos end,
    with_names = case when p ? 'with_names' then coalesce((select array_agg(left(trim(x #>> '{}'), 30)) from jsonb_array_elements(p->'with_names') x where trim(x #>> '{}') <> ''), '{}') else with_names end,
    with_users = case when p ? 'with_users' then coalesce((select array_agg((x #>> '{}')::uuid) from jsonb_array_elements(p->'with_users') x where _is_friend(me, (x #>> '{}')::uuid)), '{}') else with_users end
  where id = pid and owner = me;
end $$;

-- Todo lo de Amigos en una sola llamada (con opiniones de los Quiero ir y nombres sin Barómetro)
create or replace function public.amigos_state() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := _me(); res jsonb;
begin
  with fr as (select _friend_ids(me) as id),
  my_outings as (
    select o.id from public.outings o where o.owner = me and o.date > current_date - 150
    union select m.outing_id from public.outing_members m join public.outings o on o.id = m.outing_id where m.user_id = me and o.date > current_date - 150),
  my_plans as (
    select pl.id from public.plans pl join public.plan_members m on m.plan_id = pl.id
     where m.user_id = me and (pl.day is null or pl.day >= current_date - 4) and (pl.status = 'open' or pl.updated_at > now() - interval '3 days'))
  select jsonb_build_object(
    'me', (select jsonb_build_object('id', p.user_id, 'u', p.username, 'searchable', p.searchable, 'auto', p.auto_accept) from public.profiles p where p.user_id = me),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username) order by p.username) from fr join public.profiles p on p.user_id = fr.id), '[]'),
    'req_in', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username, 'at', f.created_at) order by f.created_at desc)
                          from public.friendships f join public.profiles p on p.user_id = f.a where f.b = me and f.status = 'pending'), '[]'),
    'req_out', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username))
                          from public.friendships f join public.profiles p on p.user_id = f.b where f.a = me and f.status = 'pending'), '[]'),
    'outings', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.id, 'owner', o.owner, 'date', o.date, 'type', o.type, 'place', o.place, 'address', o.address, 'lat', o.lat, 'lon', o.lon,
        'total', o.total, 'split', o.split, 'paid', o.paid, 'items', o.items, 'pays', o.pays, 'at', o.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'status', m.status, 'share', m.share, 'claims', m.claims, 'paid', m.paid))
                      from public.outing_members m left join public.profiles pr on pr.user_id = m.user_id where m.outing_id = o.id))
        order by o.date desc, o.created_at desc) from public.outings o where o.id in (select id from my_outings)), '[]'),
    'plans', coalesce((select jsonb_agg(jsonb_build_object(
        'id', pl.id, 'owner', pl.owner, 'place', pl.place, 'type', pl.type, 'address', pl.address, 'lat', pl.lat, 'lon', pl.lon,
        'day', pl.day, 'time', pl.time, 'options', pl.options, 'status', pl.status, 'outing_id', pl.outing_id, 'at', pl.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'r', m.response, 'votes', m.votes))
                      from public.plan_members m left join public.profiles pr on pr.user_id = m.user_id where m.plan_id = pl.id))
        order by pl.day nulls first, pl.time) from public.plans pl where pl.id in (select id from my_plans)), '[]'),
    'posts', coalesce((select jsonb_agg(x order by x->>'at' desc) from (
        select jsonb_build_object('id', p.id, 'owner', p.owner, 'u', pr.username, 'place', p.place, 'type', p.type, 'address', p.address,
          'lat', p.lat, 'lon', p.lon, 'stars', p.stars, 'note', p.note, 'at', p.created_at, 'audience', p.audience,
          'amount', p.amount, 'day', p.visit_date,
          'photos', p.photos, 'with_names', p.with_names,
          'with', (select coalesce(jsonb_agg(jsonb_build_object('id', w, 'u', wp.username)), '[]') from unnest(p.with_users) w join public.profiles wp on wp.user_id = w),
          'likes', (select count(*) from public.post_likes l where l.post_id = p.id),
          'liked', exists (select 1 from public.post_likes l where l.post_id = p.id and l.user_id = me),
          'likers', (select coalesce(jsonb_agg(lp.username), '[]') from (select l.user_id from public.post_likes l where l.post_id = p.id order by l.created_at limit 8) l2 join public.profiles lp on lp.user_id = l2.user_id),
          'comments', (select count(*) from public.post_comments c where c.post_id = p.id),
          'saves', (select count(*) from public.post_saves s where s.post_id = p.id),
          'saved', exists (select 1 from public.post_saves s where s.post_id = p.id and s.user_id = me)) as x
          from public.posts p join public.profiles pr on pr.user_id = p.owner
         where p.created_at > now() - interval '180 days'
           and (p.owner = me or (p.owner in (select id from fr) and (p.audience is null or me = any(p.audience))))
         order by p.created_at desc limit 60) t), '[]'),
    'wants', coalesce((select jsonb_agg(jsonb_build_object('owner', pl.user_id, 'u', pr.username, 'place', pl.name, 'type', pl.type, 'lat', pl.lat, 'lon', pl.lon, 'address', pl.address,
          'fb', (select coalesce(jsonb_agg(jsonb_build_object('by', r.user_id, 'kind', r.kind)), '[]') from public.want_reactions r where r.owner = pl.user_id and r.place_key = _pkey(pl.name) and (r.user_id = me or _is_friend(r.user_id, me)))) order by pl.updated_at desc)
        from public.places pl join public.profiles pr on pr.user_id = pl.user_id
       where pl.want and pl.user_id in (select id from fr) and (pl.want_aud = 'todos' or (pl.want_aud = 'elegir' and me = any(pl.want_who)))), '[]'),
    'my_wants_fb', coalesce((select jsonb_object_agg(k, n) from (select r.place_key k, count(*) n from public.want_reactions r where r.owner = me group by r.place_key) t), '{}'),
    'challenges', coalesce((select jsonb_agg(jsonb_build_object(
        'id', c.id, 'owner', c.owner, 'owner_u', (select username from public.profiles where user_id = c.owner), 'title', c.title, 'month', c.month,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'color', m.color))
                      from public.challenge_members m left join public.profiles pr on pr.user_id = m.user_id where m.challenge_id = c.id))
        order by c.month desc, c.created_at desc)
        from public.challenges c
       where c.month >= to_char(current_date - interval '1 month', 'YYYY-MM')
         and (c.owner = me or c.owner in (select id from fr) or exists (select 1 from public.challenge_members m where m.challenge_id = c.id and m.user_id = me))), '[]')
  ) into res;
  return res;
end $$;

-- =====================================================================
-- v23 · Foto de perfil (pequeña y comprimida). Se ve en Amigos, el tablón y los planes.
-- =====================================================================
alter table public.profiles add column if not exists avatar text check (avatar is null or char_length(avatar) <= 200);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 262144, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 262144, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "avatars: subir"   on storage.objects;
drop policy if exists "avatars: cambiar" on storage.objects;
drop policy if exists "avatars: borrar"  on storage.objects;
create policy "avatars: subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: cambiar" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create or replace function public.profile_avatar(p_path text) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  if p_path is not null and split_part(p_path, '/', 1) <> me::text then return; end if;
  update public.profiles set avatar = p_path, updated_at = now() where user_id = me;
end $$;
revoke all on function public.profile_avatar(text) from public, anon;
grant execute on function public.profile_avatar(text) to authenticated;

-- Todo lo de Amigos en una sola llamada (con fotos de perfil)
create or replace function public.amigos_state() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := _me(); res jsonb;
begin
  with fr as (select _friend_ids(me) as id),
  my_outings as (
    select o.id from public.outings o where o.owner = me and o.date > current_date - 150
    union select m.outing_id from public.outing_members m join public.outings o on o.id = m.outing_id where m.user_id = me and o.date > current_date - 150),
  my_plans as (
    select pl.id from public.plans pl join public.plan_members m on m.plan_id = pl.id
     where m.user_id = me and (pl.day is null or pl.day >= current_date - 4) and (pl.status = 'open' or pl.updated_at > now() - interval '3 days'))
  select jsonb_build_object(
    'me', (select jsonb_build_object('id', p.user_id, 'u', p.username, 'searchable', p.searchable, 'auto', p.auto_accept, 'avatar', p.avatar) from public.profiles p where p.user_id = me),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username, 'avatar', p.avatar) order by p.username) from fr join public.profiles p on p.user_id = fr.id), '[]'),
    'req_in', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username, 'avatar', p.avatar, 'at', f.created_at) order by f.created_at desc)
                          from public.friendships f join public.profiles p on p.user_id = f.a where f.b = me and f.status = 'pending'), '[]'),
    'req_out', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username))
                          from public.friendships f join public.profiles p on p.user_id = f.b where f.a = me and f.status = 'pending'), '[]'),
    'outings', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.id, 'owner', o.owner, 'date', o.date, 'type', o.type, 'place', o.place, 'address', o.address, 'lat', o.lat, 'lon', o.lon,
        'total', o.total, 'split', o.split, 'paid', o.paid, 'items', o.items, 'pays', o.pays, 'at', o.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'status', m.status, 'share', m.share, 'claims', m.claims, 'paid', m.paid))
                      from public.outing_members m left join public.profiles pr on pr.user_id = m.user_id where m.outing_id = o.id))
        order by o.date desc, o.created_at desc) from public.outings o where o.id in (select id from my_outings)), '[]'),
    'plans', coalesce((select jsonb_agg(jsonb_build_object(
        'id', pl.id, 'owner', pl.owner, 'place', pl.place, 'type', pl.type, 'address', pl.address, 'lat', pl.lat, 'lon', pl.lon,
        'day', pl.day, 'time', pl.time, 'options', pl.options, 'status', pl.status, 'outing_id', pl.outing_id, 'at', pl.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'r', m.response, 'votes', m.votes))
                      from public.plan_members m left join public.profiles pr on pr.user_id = m.user_id where m.plan_id = pl.id))
        order by pl.day nulls first, pl.time) from public.plans pl where pl.id in (select id from my_plans)), '[]'),
    'posts', coalesce((select jsonb_agg(x order by x->>'at' desc) from (
        select jsonb_build_object('id', p.id, 'owner', p.owner, 'u', pr.username, 'place', p.place, 'type', p.type, 'address', p.address,
          'lat', p.lat, 'lon', p.lon, 'stars', p.stars, 'note', p.note, 'at', p.created_at, 'audience', p.audience,
          'amount', p.amount, 'day', p.visit_date,
          'photos', p.photos, 'with_names', p.with_names,
          'with', (select coalesce(jsonb_agg(jsonb_build_object('id', w, 'u', wp.username)), '[]') from unnest(p.with_users) w join public.profiles wp on wp.user_id = w),
          'likes', (select count(*) from public.post_likes l where l.post_id = p.id),
          'liked', exists (select 1 from public.post_likes l where l.post_id = p.id and l.user_id = me),
          'likers', (select coalesce(jsonb_agg(lp.username), '[]') from (select l.user_id from public.post_likes l where l.post_id = p.id order by l.created_at limit 8) l2 join public.profiles lp on lp.user_id = l2.user_id),
          'comments', (select count(*) from public.post_comments c where c.post_id = p.id),
          'saves', (select count(*) from public.post_saves s where s.post_id = p.id),
          'saved', exists (select 1 from public.post_saves s where s.post_id = p.id and s.user_id = me)) as x
          from public.posts p join public.profiles pr on pr.user_id = p.owner
         where p.created_at > now() - interval '180 days'
           and (p.owner = me or (p.owner in (select id from fr) and (p.audience is null or me = any(p.audience))))
         order by p.created_at desc limit 60) t), '[]'),
    'wants', coalesce((select jsonb_agg(jsonb_build_object('owner', pl.user_id, 'u', pr.username, 'place', pl.name, 'type', pl.type, 'lat', pl.lat, 'lon', pl.lon, 'address', pl.address,
          'fb', (select coalesce(jsonb_agg(jsonb_build_object('by', r.user_id, 'kind', r.kind)), '[]') from public.want_reactions r where r.owner = pl.user_id and r.place_key = _pkey(pl.name) and (r.user_id = me or _is_friend(r.user_id, me)))) order by pl.updated_at desc)
        from public.places pl join public.profiles pr on pr.user_id = pl.user_id
       where pl.want and pl.user_id in (select id from fr) and (pl.want_aud = 'todos' or (pl.want_aud = 'elegir' and me = any(pl.want_who)))), '[]'),
    'my_wants_fb', coalesce((select jsonb_object_agg(k, n) from (select r.place_key k, count(*) n from public.want_reactions r where r.owner = me group by r.place_key) t), '{}'),
    'challenges', coalesce((select jsonb_agg(jsonb_build_object(
        'id', c.id, 'owner', c.owner, 'owner_u', (select username from public.profiles where user_id = c.owner), 'title', c.title, 'month', c.month,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'color', m.color))
                      from public.challenge_members m left join public.profiles pr on pr.user_id = m.user_id where m.challenge_id = c.id))
        order by c.month desc, c.created_at desc)
        from public.challenges c
       where c.month >= to_char(current_date - interval '1 month', 'YYYY-MM')
         and (c.owner = me or c.owner in (select id from fr) or exists (select 1 from public.challenge_members m where m.challenge_id = c.id and m.user_id = me))), '[]')
  ) into res;
  return res;
end $$;

-- v24 · Recomprimir fotos ya subidas: cada app recomprime las suyas (de sus publicaciones y comentarios)
create or replace function public.my_comment_photos() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'photo', c.photo)), '[]') from public.post_comments c
   where c.user_id = auth.uid() and c.photo is not null and c.photo not like '%.webp'
$$;
create or replace function public.comment_photo_set(cid uuid, p_path text) returns void language plpgsql security definer set search_path = public as $$
begin
  if split_part(p_path, '/', 1) <> _me()::text then return; end if;
  update public.post_comments set photo = p_path where id = cid and user_id = _me();
end $$;
do $$
declare f text;
begin
  foreach f in array array['my_comment_photos()', 'comment_photo_set(uuid,text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;


-- v25 · Revisión general
-- Horas de los planes: solo 00:00–23:59 (una hora como 25:00 rompía el aviso de una hora antes para todos)
update public.plans set time = null where time is not null and time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$';
alter table public.plans drop constraint if exists plans_time_check;
alter table public.plans drop constraint if exists plans_time_ok;
alter table public.plans add constraint plans_time_ok check (time is null or time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');
create or replace function public.plans_due_soon() returns table (plan_id uuid, plan_place text, plan_time text, plan_members uuid[])
  language plpgsql security definer set search_path = public as $$
begin
  return query
  with due as (
    update public.plans pl set reminded_1h = true
     where pl.status = 'open' and not pl.reminded_1h and pl.day is not null and pl.time is not null
       and (case when pl.time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then ((pl.day + pl.time::time) at time zone 'Europe/Madrid') end) between now() and now() + interval '65 minutes'
    returning pl.id as pid, pl.place as pplace, pl.time as ptime)
  select d.pid, d.pplace, d.ptime, coalesce((select array_agg(m.user_id) from public.plan_members m where m.plan_id = d.pid and m.response = 'yes'), '{}')
    from due d;
end $$;
revoke all on function public.plans_due_soon() from public, anon, authenticated;
grant execute on function public.plans_due_soon() to service_role;
-- Recomprimir: cambia una foto concreta de tu publicación sin tocar el resto (ni ediciones hechas mientras tanto)
create or replace function public.post_photo_replace(pid uuid, p_old text, p_new text) returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if split_part(p_new, '/', 1) <> _me()::text then return false; end if;
  update public.posts set photos = array_replace(photos, p_old, p_new) where id = pid and owner = _me() and p_old = any(photos);
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.post_photo_replace(uuid, text, text) from public, anon;
grant execute on function public.post_photo_replace(uuid, text, text) to authenticated;


-- v27 · Auditoría de seguridad y de Amigos
-- Se puede ejecutar varias veces. Las restricciones nuevas son NOT VALID: solo miran lo que se escriba a partir de ahora.

-- 1) Avisos: como mucho 30 al día de una persona a otra y 300 por hora en total de cada persona
--    (frena el spam de «quiere ser tu amigo» + quitar, likes y respuestas de ida y vuelta…)
create table if not exists public.notify_log (
  sender uuid not null references auth.users(id) on delete cascade,
  target uuid not null references auth.users(id) on delete cascade,
  at     timestamptz not null default now()
);
create index if not exists notify_log_pair_idx on public.notify_log (sender, target, at);
create index if not exists notify_log_sender_idx on public.notify_log (sender, at);
alter table public.notify_log enable row level security;
revoke all on public.notify_log from anon, authenticated;
create or replace function public._notify(target uuid, title text, body text, url text default './?amigos=1') returns void
  language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if _notify.target is null or me is null or _notify.target = me then return; end if;
  if (select count(*) from public.notify_log l where l.sender = me and l.target = _notify.target and l.at > now() - interval '1 day') >= 30 then return; end if;
  if (select count(*) from public.notify_log l where l.sender = me and l.at > now() - interval '1 hour') >= 300 then return; end if;
  insert into public.notify_log (sender, target) values (me, _notify.target);
  delete from public.notify_log l where l.sender = me and l.at < now() - interval '2 days';
  insert into public.notify_queue (sender, target, title, body, url) values (me, _notify.target, left(_notify.title, 120), left(_notify.body, 240), _notify.url);
end $$;
revoke all on function public._notify(uuid, text, text, text) from public, anon, authenticated;

-- 2) Dispositivos push: solo servicios push de verdad (Chrome/Android → googleapis, Firefox → mozilla,
--    Safari → apple, Edge/Windows → windows.com) y como mucho 10 por cuenta (se van los más antiguos)
alter table public.push_subscriptions drop constraint if exists push_endpoint_ok;
alter table public.push_subscriptions add constraint push_endpoint_ok check (
  char_length(endpoint) <= 2048 and char_length(p256dh) <= 200 and char_length(auth) <= 100 and
  endpoint ~* '^https://([a-z0-9-]+\.)*(googleapis\.com|mozilla\.com|mozaws\.net|apple\.com|windows\.com)(:443)?/'
) not valid;
-- Para ver si hay alguna fila antigua que no cumpla (no se borra nada sola):
-- select user_id, left(endpoint, 60) from public.push_subscriptions where endpoint !~* '^https://([a-z0-9-]+\.)*(googleapis\.com|mozilla\.com|mozaws\.net|apple\.com|windows\.com)(:443)?/';
create or replace function public._push_limit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.push_subscriptions where endpoint in (
    select endpoint from public.push_subscriptions where user_id = new.user_id and endpoint <> new.endpoint order by created_at desc offset 9);
  return new;
end $$;
revoke all on function public._push_limit() from public, anon, authenticated;
drop trigger if exists push_limit on public.push_subscriptions;
create trigger push_limit before insert on public.push_subscriptions for each row execute function public._push_limit();

-- 3) Entrar con @usuario: intentos fallidos (los escribe y lee solo la Edge Function login-user)
create table if not exists public.login_attempts (
  key text not null,                     -- 'u:<usuario>' o 'ip:<ip>'
  at  timestamptz not null default now()
);
create index if not exists login_attempts_key_idx on public.login_attempts (key, at);
alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;

-- 4) Salidas compartidas: la app elige el id, así un reintento (respuesta perdida) no la crea dos veces
create or replace function public.outing_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); oid uuid := nullif(p->>'id', '')::uuid; m jsonb; uid uuid; sh numeric; n int := 0; d date; body text;
begin
  if oid is not null and exists (select 1 from public.outings where id = oid) then
    if exists (select 1 from public.outings where id = oid and owner = me) then return oid; end if;   -- reintento: ya estaba creada
    raise exception 'id en uso';
  end if;
  if jsonb_typeof(p->'members') <> 'array' or jsonb_array_length(p->'members') = 0 then raise exception 'sin amigos'; end if;
  if jsonb_array_length(p->'members') > 20 then raise exception 'demasiados'; end if;
  d := (p->>'date')::date;
  insert into public.outings (id, owner, date, type, place, address, lat, lon, total, split, paid, items, pays)
  values (coalesce(oid, gen_random_uuid()), me, d, coalesce(p->>'type', 'bar'), left(coalesce(p->>'place', ''), 60), left(coalesce(p->>'address', ''), 120),
          (p->>'lat')::float8, (p->>'lon')::float8, nullif(p->>'total', '')::numeric, coalesce(p->>'split', 'none'),
          coalesce((p->>'paid')::boolean, false), coalesce(p->'items', '[]'), coalesce(p->'pays', '[]'))
  returning id into oid;
  insert into public.outing_members (outing_id, user_id, status, share, claims)
  values (oid, me, 'saved', nullif(p->>'my_share', '')::numeric,
          coalesce((select array_agg(x::smallint) from jsonb_array_elements_text(coalesce(p->'my_claims', '[]')) x), '{}'));
  for m in select * from jsonb_array_elements(p->'members') loop
    uid := (m->>'id')::uuid;
    if uid = me or not _is_friend(me, uid) then continue; end if;
    sh := nullif(m->>'share', '')::numeric;
    insert into public.outing_members (outing_id, user_id, share, claims)
    values (oid, uid, sh, coalesce((select array_agg(x::smallint) from jsonb_array_elements_text(coalesce(m->'claims', '[]')) x), '{}'))
    on conflict do nothing;
    n := n + 1;
    body := coalesce(nullif(p->>'place', ''), 'Una salida') || ' · ' || _fdate(d) ||
            case when p->>'split' = 'treat' then ' · corre de su cuenta'
                 when p->>'split' = 'items' then ' · marca lo que tomaste'
                 when sh is not null and sh > 0 then ' · tu parte ' || _feur(sh) else '' end;
    perform _notify(uid, case when p->>'split' = 'treat' then _uname(me) || ' te ha invitado'
                              when p->>'split' = 'night' then _uname(me) || ' ha apuntado las cuentas de la noche'
                              else _uname(me) || ' te ha añadido a una salida' end, body);
  end loop;
  if n = 0 then raise exception 'ninguno es tu amigo'; end if;
  return oid;
end $$;

-- 5) «No fui» dos veces: solo se avisa la primera
create or replace function public.outing_respond(oid uuid, accept boolean, p_share numeric default null, p_claims smallint[] default null)
  returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); o public.outings; prev text;
begin
  select * into o from public.outings where id = oid;
  if o.id is null then return; end if;
  select status into prev from public.outing_members where outing_id = oid and user_id = me;
  update public.outing_members set status = case when accept then 'saved' else 'declined' end,
         share = coalesce(p_share, share), claims = coalesce(p_claims, claims), updated_at = now()
   where outing_id = oid and user_id = me;
  if found and not accept and prev is distinct from 'declined' then
    perform _notify(o.owner, _uname(me) || ' dice que no fue', coalesce(nullif(o.place, ''), 'La salida') || ' · ' || _fdate(o.date));
  end if;
end $$;

-- 6) Cancelar un plan ya cancelado no vuelve a avisar a todos
create or replace function public.plan_cancel(pid uuid) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pl public.plans; m record;
begin
  select * into pl from public.plans where id = pid and owner = me and status = 'open';
  if pl.id is null then return; end if;
  update public.plans set status = 'cancelled', updated_at = now() where id = pid;
  for m in select user_id from public.plan_members where plan_id = pid and user_id <> me and response <> 'no' loop
    perform _notify(m.user_id, 'Plan cancelado: ' || pl.place, _uname(me) || ' lo ha cancelado');
  end loop;
end $$;

-- 7) Votaciones: cada opción tiene que ser {d: 'AAAA-MM-DD', t: 'HH:MM'} (unas mal formadas rompían la pestaña Amigos del invitado)
create or replace function public.plan_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); pid uuid; uid uuid; n int := 0; opts jsonb := p->'options'; poll boolean;
begin
  poll := jsonb_typeof(opts) = 'array' and jsonb_array_length(opts) >= 2;
  if not poll and (p->>'day' is null or p->>'time' is null) then raise exception 'falta el día'; end if;
  if poll and jsonb_array_length(opts) > 8 then raise exception 'demasiadas opciones'; end if;
  if poll and exists (select 1 from jsonb_array_elements(opts) o
                      where jsonb_typeof(o) <> 'object' or coalesce(jsonb_typeof(o->'d'), '') <> 'string' or coalesce(jsonb_typeof(o->'t'), '') <> 'string'
                         or (o->>'d') !~ '^\d{4}-\d{2}-\d{2}$' or (o->>'t') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') then
    raise exception 'opciones no válidas';
  end if;
  if poll then perform (o->>'d')::date from jsonb_array_elements(opts) o; end if;   -- fecha que no existe (2026-02-31): error aquí
  insert into public.plans (owner, place, type, address, lat, lon, day, time, options)
  values (me, left(p->>'place', 60), coalesce(p->>'type', 'bar'), left(coalesce(p->>'address', ''), 120), (p->>'lat')::float8, (p->>'lon')::float8,
          case when poll then null else (p->>'day')::date end, case when poll then null else p->>'time' end,
          case when poll then (select jsonb_agg(jsonb_build_object('d', o->>'d', 't', o->>'t')) from jsonb_array_elements(opts) o) else null end)
  returning id into pid;
  insert into public.plan_members (plan_id, user_id, response) values (pid, me, 'yes');
  for uid in select (x #>> '{}')::uuid from jsonb_array_elements(coalesce(p->'members', '[]')) x loop
    if uid = me or not _is_friend(me, uid) then continue; end if;
    insert into public.plan_members (plan_id, user_id) values (pid, uid) on conflict do nothing;
    n := n + 1;
    if n > 20 then raise exception 'demasiados'; end if;
    if poll then perform _notify(uid, _uname(me) || ' quiere quedar: vota cuándo', left(p->>'place', 60) || ' · ' || jsonb_array_length(opts) || ' opciones de día y hora', './?plan=' || pid);
    else perform _notify(uid, _uname(me) || ' te propone quedar', left(p->>'place', 60) || ' · ' || _fdate((p->>'day')::date) || ' a las ' || (p->>'time'), './?plan=' || pid);
    end if;
  end loop;
  if n = 0 then raise exception 'ninguno es tu amigo'; end if;
  return pid;
end $$;

-- 8) Buscar usuarios: «%%» o «_a» ya no listan a todos (solo letras, números, «.» y «_», y «_» es literal)
create or replace function public.search_users(q text) returns table (id uuid, u text, rel text)
  language sql stable security definer set search_path = public as $$
  select p.user_id, p.username,
         coalesce((select case when f.status = 'accepted' then 'friend' when f.a = auth.uid() then 'sent' else 'received' end
                     from public.friendships f where (f.a = auth.uid() and f.b = p.user_id) or (f.b = auth.uid() and f.a = p.user_id) limit 1), 'none')
    from public.profiles p
   where auth.uid() is not null and p.user_id <> auth.uid() and lower(trim(both '@ ' from q)) ~ '^[a-z0-9._]{2,20}$'
     and (p.username = lower(trim(both '@ ' from q))
          or (p.searchable and p.username like replace(lower(trim(both '@ ' from q)), '_', '\_') || '%'))
   order by p.username = lower(trim(both '@ ' from q)) desc, char_length(p.username)
   limit 12
$$;
revoke all on function public.search_users(text) from public, anon;
grant execute on function public.search_users(text) to authenticated;

-- 9) Comentarios: el aviso solo llega a quien comentó antes Y aún puede ver la publicación
create or replace function public.post_comment(pid uuid, p_body text, p_photo text default null) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); cid uuid; ow uuid; pl text; aud uuid[]; m uuid;
begin
  if not can_see_post(pid) then raise exception 'no autorizado'; end if;
  if char_length(trim(coalesce(p_body, ''))) = 0 and p_photo is null then raise exception 'vacío'; end if;
  if (select count(*) from public.post_comments where user_id = me and created_at > now() - interval '1 hour') >= 60 then raise exception 'límite'; end if;
  insert into public.post_comments (post_id, user_id, body, photo) values (pid, me, left(trim(coalesce(p_body, '')), 300), p_photo) returning id into cid;
  select owner, place, audience into ow, pl, aud from public.posts where id = pid;
  perform _notify(ow, _uname(me) || ' ha comentado tu recomendación', pl || coalesce(': ' || nullif(left(trim(p_body), 80), ''), ''), './?post=' || pid);
  for m in select distinct c.user_id from public.post_comments c where c.post_id = pid and c.user_id <> me and c.user_id <> ow
             and _is_friend(ow, c.user_id) and (aud is null or c.user_id = any(aud)) loop
    perform _notify(m, _uname(me) || ' también ha comentado en ' || pl, coalesce(nullif(left(trim(p_body), 80), ''), 'Una foto'), './?post=' || pid);
  end loop;
  return cid;
end $$;
revoke all on function public.post_comment(uuid, text, text) from public, anon;
grant execute on function public.post_comment(uuid, text, text) to authenticated;

-- 10) Fotos del tablón: un nombre de carpeta que no es un id ya no da error al listar
drop policy if exists "post-photos: ver" on storage.objects;
create policy "post-photos: ver" on storage.objects for select to authenticated
  using (bucket_id = 'post-photos' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or case when (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
            then public.can_see_post(((storage.foldername(name))[2])::uuid) else false end));

-- 11) Enlaces de «salida compartida»: quien la compartió puede borrarla (y se limpian las viejas en cron.sql)
drop policy if exists "compartidas: borrar las mias" on public.shared_visits;
create policy "compartidas: borrar las mias" on public.shared_visits for delete to authenticated using ((select auth.uid()) = owner);
create index if not exists shared_visits_created_idx on public.shared_visits (created_at);

-- 12) Tamaños máximos de lo que se comparte con otros (de sobra para lo que permite la app)
alter table public.outings drop constraint if exists outings_sizes_ok;
alter table public.outings add constraint outings_sizes_ok check (pg_column_size(items) <= 20000 and pg_column_size(pays) <= 20000) not valid;
alter table public.outing_members drop constraint if exists outing_members_claims_ok;
alter table public.outing_members add constraint outing_members_claims_ok check (cardinality(claims) <= 200) not valid;
alter table public.plans drop constraint if exists plans_options_size_ok;
alter table public.plans add constraint plans_options_size_ok check (options is null or pg_column_size(options) <= 2000) not valid;
alter table public.plan_members drop constraint if exists plan_members_votes_ok;
alter table public.plan_members add constraint plan_members_votes_ok check (cardinality(votes) <= 8) not valid;
alter table public.posts drop constraint if exists posts_sizes_ok;
alter table public.posts add constraint posts_sizes_ok check (cardinality(photos) <= 24 and cardinality(with_names) <= 30 and cardinality(with_users) <= 50 and (audience is null or cardinality(audience) <= 500)) not valid;

-- 13) amigos_state: la lista «audience» (a quién elegiste) solo le llega a quien publicó
create or replace function public.amigos_state() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := _me(); res jsonb;
begin
  with fr as (select _friend_ids(me) as id),
  my_outings as (
    select o.id from public.outings o where o.owner = me and o.date > current_date - 150
    union select m.outing_id from public.outing_members m join public.outings o on o.id = m.outing_id where m.user_id = me and o.date > current_date - 150),
  my_plans as (
    select pl.id from public.plans pl join public.plan_members m on m.plan_id = pl.id
     where m.user_id = me and (pl.day is null or pl.day >= current_date - 4) and (pl.status = 'open' or pl.updated_at > now() - interval '3 days'))
  select jsonb_build_object(
    'me', (select jsonb_build_object('id', p.user_id, 'u', p.username, 'searchable', p.searchable, 'auto', p.auto_accept, 'avatar', p.avatar) from public.profiles p where p.user_id = me),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username, 'avatar', p.avatar) order by p.username) from fr join public.profiles p on p.user_id = fr.id), '[]'),
    'req_in', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username, 'avatar', p.avatar, 'at', f.created_at) order by f.created_at desc)
                          from public.friendships f join public.profiles p on p.user_id = f.a where f.b = me and f.status = 'pending'), '[]'),
    'req_out', coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'u', p.username))
                          from public.friendships f join public.profiles p on p.user_id = f.b where f.a = me and f.status = 'pending'), '[]'),
    'outings', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.id, 'owner', o.owner, 'date', o.date, 'type', o.type, 'place', o.place, 'address', o.address, 'lat', o.lat, 'lon', o.lon,
        'total', o.total, 'split', o.split, 'paid', o.paid, 'items', o.items, 'pays', o.pays, 'at', o.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'status', m.status, 'share', m.share, 'claims', m.claims, 'paid', m.paid))
                      from public.outing_members m left join public.profiles pr on pr.user_id = m.user_id where m.outing_id = o.id))
        order by o.date desc, o.created_at desc) from public.outings o where o.id in (select id from my_outings)), '[]'),
    'plans', coalesce((select jsonb_agg(jsonb_build_object(
        'id', pl.id, 'owner', pl.owner, 'place', pl.place, 'type', pl.type, 'address', pl.address, 'lat', pl.lat, 'lon', pl.lon,
        'day', pl.day, 'time', pl.time, 'options', pl.options, 'status', pl.status, 'outing_id', pl.outing_id, 'at', pl.created_at,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'r', m.response, 'votes', m.votes))
                      from public.plan_members m left join public.profiles pr on pr.user_id = m.user_id where m.plan_id = pl.id))
        order by pl.day nulls first, pl.time) from public.plans pl where pl.id in (select id from my_plans)), '[]'),
    'posts', coalesce((select jsonb_agg(x order by x->>'at' desc) from (
        select jsonb_build_object('id', p.id, 'owner', p.owner, 'u', pr.username, 'place', p.place, 'type', p.type, 'address', p.address,
          'lat', p.lat, 'lon', p.lon, 'stars', p.stars, 'note', p.note, 'at', p.created_at, 'audience', case when p.owner = me then p.audience end,
          'amount', p.amount, 'day', p.visit_date,
          'photos', p.photos, 'with_names', p.with_names,
          'with', (select coalesce(jsonb_agg(jsonb_build_object('id', w, 'u', wp.username)), '[]') from unnest(p.with_users) w join public.profiles wp on wp.user_id = w),
          'likes', (select count(*) from public.post_likes l where l.post_id = p.id),
          'liked', exists (select 1 from public.post_likes l where l.post_id = p.id and l.user_id = me),
          'likers', (select coalesce(jsonb_agg(lp.username), '[]') from (select l.user_id from public.post_likes l where l.post_id = p.id order by l.created_at limit 8) l2 join public.profiles lp on lp.user_id = l2.user_id),
          'comments', (select count(*) from public.post_comments c where c.post_id = p.id),
          'saves', (select count(*) from public.post_saves s where s.post_id = p.id),
          'saved', exists (select 1 from public.post_saves s where s.post_id = p.id and s.user_id = me)) as x
          from public.posts p join public.profiles pr on pr.user_id = p.owner
         where p.created_at > now() - interval '180 days'
           and (p.owner = me or (p.owner in (select id from fr) and (p.audience is null or me = any(p.audience))))
         order by p.created_at desc limit 60) t), '[]'),
    'wants', coalesce((select jsonb_agg(jsonb_build_object('owner', pl.user_id, 'u', pr.username, 'place', pl.name, 'type', pl.type, 'lat', pl.lat, 'lon', pl.lon, 'address', pl.address,
          'fb', (select coalesce(jsonb_agg(jsonb_build_object('by', r.user_id, 'kind', r.kind)), '[]') from public.want_reactions r where r.owner = pl.user_id and r.place_key = _pkey(pl.name) and (r.user_id = me or _is_friend(r.user_id, me)))) order by pl.updated_at desc)
        from public.places pl join public.profiles pr on pr.user_id = pl.user_id
       where pl.want and pl.user_id in (select id from fr) and (pl.want_aud = 'todos' or (pl.want_aud = 'elegir' and me = any(pl.want_who)))), '[]'),
    'my_wants_fb', coalesce((select jsonb_object_agg(k, n) from (select r.place_key k, count(*) n from public.want_reactions r where r.owner = me group by r.place_key) t), '{}'),
    'challenges', coalesce((select jsonb_agg(jsonb_build_object(
        'id', c.id, 'owner', c.owner, 'owner_u', (select username from public.profiles where user_id = c.owner), 'title', c.title, 'month', c.month,
        'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', pr.username, 'color', m.color))
                      from public.challenge_members m left join public.profiles pr on pr.user_id = m.user_id where m.challenge_id = c.id))
        order by c.month desc, c.created_at desc)
        from public.challenges c
       where c.month >= to_char(current_date - interval '1 month', 'YYYY-MM')
         and (c.owner = me or c.owner in (select id from fr) or exists (select 1 from public.challenge_members m where m.challenge_id = c.id and m.user_id = me))), '[]')
  ) into res;
  return res;
end $$;
revoke all on function public.amigos_state() from public, anon;
grant execute on function public.amigos_state() to authenticated;

-- =====================================================================
-- v30 · Versión «Reels»: Momentos (foto con texto y pegatina del sitio,
--       24 h, solo para tus amigos) y compartir una publicación del
--       tablón con amigos dentro de la app.
-- Como el resto de Amigos: RLS activado sin políticas y todo con
-- funciones SECURITY DEFINER que comprueban quién llama.
-- Se puede ejecutar varias veces.
-- =====================================================================

create table if not exists public.moments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  photo       text not null check (char_length(photo) between 1 and 200),   -- moments/<dueño>/<momento>/<archivo>
  body        text not null default '' check (char_length(body) <= 120),    -- el texto que va encima de la foto
  tx          smallint not null default 50 check (tx between 0 and 100),    -- posición del texto (% del ancho)
  ty          smallint not null default 34 check (ty between 0 and 100),    -- posición del texto (% del alto)
  tstyle      smallint not null default 0 check (tstyle between 0 and 3),   -- 0 gruesa · 1 neón · 2 etiqueta · 3 fina
  tcolor      text not null default '#FFFFFF' check (tcolor ~ '^#[0-9A-Fa-f]{6}$'),
  tsize       smallint not null default 48 check (tsize between 22 and 80),
  place       text not null default '' check (char_length(place) <= 60),
  place_type  text not null default 'bar' check (place_type in ('bar', 'rest', 'club', 'event', 'cafe')),
  sx          smallint not null default 50 check (sx between 0 and 100),    -- posición de la pegatina del sitio
  sy          smallint not null default 56 check (sy between 0 and 100),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '7 days'
);
create index if not exists moments_user_idx on public.moments (user_id, expires_at desc);
create index if not exists moments_exp_idx on public.moments (expires_at);

create table if not exists public.moment_views (
  moment_id uuid not null references public.moments(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  at        timestamptz not null default now(),
  primary key (moment_id, user_id)
);
create table if not exists public.moment_likes (
  moment_id uuid not null references public.moments(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  at        timestamptz not null default now(),
  primary key (moment_id, user_id)
);
create table if not exists public.moment_replies (
  id         uuid primary key default gen_random_uuid(),
  moment_id  uuid not null references public.moments(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists moment_replies_m_idx on public.moment_replies (moment_id, created_at);

alter table public.moments        enable row level security;
alter table public.moment_views   enable row level security;
alter table public.moment_likes   enable row level security;
alter table public.moment_replies enable row level security;
revoke all on public.moments, public.moment_views, public.moment_likes, public.moment_replies from anon, authenticated;

-- ¿Puede quien llama ver este momento? (el suyo, o el de un amigo mientras no caduque)
create or replace function public.can_see_moment(mid text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.moments m where m.id::text = mid
    and (m.user_id = auth.uid() or (m.expires_at > now() and _is_friend(m.user_id, auth.uid()))))
$$;
revoke all on function public.can_see_moment(text) from public, anon;
grant execute on function public.can_see_moment(text) to authenticated;

-- Fotos de los momentos: moments/<dueño>/<momento>/<archivo>. Privadas: solo las ven el dueño y sus amigos
-- mientras dura el momento (la app pide enlaces firmados, como en «post-photos»).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moments', 'moments', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "moments: ver"    on storage.objects;
drop policy if exists "moments: subir"  on storage.objects;
drop policy if exists "moments: borrar" on storage.objects;
create policy "moments: ver" on storage.objects for select to authenticated
  using (bucket_id = 'moments' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.can_see_moment((storage.foldername(name))[2])));
create policy "moments: subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'moments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "moments: borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'moments' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Publicar un momento (la foto ya está subida en moments/<yo>/<id>/…)
create or replace function public.moment_create(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); mid uuid := coalesce(nullif(p->>'id', '')::uuid, gen_random_uuid()); ph text := coalesce(p->>'photo', '');
begin
  if ph not like me::text || '/' || mid::text || '/%' then raise exception 'foto no válida'; end if;
  if (select count(*) from public.moments where user_id = me and created_at > now() - interval '1 day') >= 30 then raise exception 'límite'; end if;
  insert into public.moments (id, user_id, photo, body, tx, ty, tstyle, tcolor, tsize, place, place_type, sx, sy)
  values (mid, me, ph, left(trim(coalesce(p->>'body', '')), 120),
    least(100, greatest(0, coalesce((p->>'tx')::numeric, 50)))::smallint, least(100, greatest(0, coalesce((p->>'ty')::numeric, 34)))::smallint,
    least(3, greatest(0, coalesce((p->>'tstyle')::int, 0)))::smallint,
    case when coalesce(p->>'tcolor', '') ~ '^#[0-9A-Fa-f]{6}$' then p->>'tcolor' else '#FFFFFF' end,
    least(80, greatest(22, coalesce((p->>'tsize')::int, 48)))::smallint,
    left(trim(coalesce(p->>'place', '')), 60),
    case when p->>'place_type' in ('bar', 'rest', 'club', 'event', 'cafe') then p->>'place_type' else 'bar' end,
    least(100, greatest(0, coalesce((p->>'sx')::numeric, 50)))::smallint, least(100, greatest(0, coalesce((p->>'sy')::numeric, 56)))::smallint);
  return mid;
end $$;

-- Los momentos que puedes ver ahora: los tuyos y los de tus amigos que no han caducado
create or replace function public.moments_list() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := _me();
begin
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', m.id, 'owner', m.user_id, 'u', pr.username, 'avatar', pr.avatar, 'photo', m.photo, 'body', m.body,
      'tx', m.tx, 'ty', m.ty, 'tstyle', m.tstyle, 'tcolor', m.tcolor, 'tsize', m.tsize,
      'place', m.place, 'place_type', m.place_type, 'sx', m.sx, 'sy', m.sy, 'at', m.created_at, 'exp', m.expires_at,
      'seen', m.user_id = me or exists (select 1 from public.moment_views v where v.moment_id = m.id and v.user_id = me),
      'liked', exists (select 1 from public.moment_likes l where l.moment_id = m.id and l.user_id = me),
      'likes', case when m.user_id = me then (select count(*) from public.moment_likes l where l.moment_id = m.id) end,
      'views', case when m.user_id = me then (select count(*) from public.moment_views v where v.moment_id = m.id) end,
      'viewers', case when m.user_id = me then (select coalesce(jsonb_agg(vp.username), '[]') from (select v.user_id from public.moment_views v where v.moment_id = m.id order by v.at desc limit 6) v2 join public.profiles vp on vp.user_id = v2.user_id) end)
      order by m.created_at)
    from public.moments m join public.profiles pr on pr.user_id = m.user_id
   where m.expires_at > now() and (m.user_id = me or _is_friend(m.user_id, me))), '[]');
end $$;

create or replace function public.moment_seen(mid uuid) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me();
begin
  if not can_see_moment(mid::text) or exists (select 1 from public.moments where id = mid and user_id = me) then return; end if;
  insert into public.moment_views (moment_id, user_id) values (mid, me) on conflict do nothing;
end $$;

create or replace function public.moment_like(mid uuid, p_on boolean) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); ow uuid; pl text;
begin
  if not can_see_moment(mid::text) then return; end if;
  if p_on then
    insert into public.moment_likes (moment_id, user_id) values (mid, me) on conflict do nothing;
    if found then
      select user_id, place into ow, pl from public.moments where id = mid;
      perform _notify(ow, _uname(me) || ' le ha dado me gusta a tu momento', coalesce(nullif(pl, ''), 'Tu momento'), './?amigos=1');
    end if;
  else delete from public.moment_likes where moment_id = mid and user_id = me; end if;
end $$;

-- Responder a un momento: le llega al dueño como aviso (y queda guardado para él)
create or replace function public.moment_reply(mid uuid, p_body text) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); ow uuid; pl text; b text := left(trim(coalesce(p_body, '')), 300);
begin
  if b = '' then raise exception 'vacío'; end if;
  if not can_see_moment(mid::text) then raise exception 'no autorizado'; end if;
  select user_id, place into ow, pl from public.moments where id = mid;
  if ow = me then raise exception 'es tuyo'; end if;
  if (select count(*) from public.moment_replies where user_id = me and created_at > now() - interval '1 hour') >= 60 then raise exception 'límite'; end if;
  insert into public.moment_replies (moment_id, user_id, body) values (mid, me, b);
  perform _notify(ow, _uname(me) || ' ha respondido a tu momento', left(b, 120), './?amigos=1');
end $$;

-- Respuestas a uno de tus momentos (solo el dueño)
create or replace function public.moment_replies_list(mid uuid) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := _me();
begin
  if not exists (select 1 from public.moments where id = mid and user_id = me) then return '[]'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'by', r.user_id, 'u', pr.username, 'body', r.body, 'at', r.created_at) order by r.created_at)
    from public.moment_replies r left join public.profiles pr on pr.user_id = r.user_id where r.moment_id = mid), '[]');
end $$;

-- Borrar uno tuyo. Devuelve la ruta de la foto para que la app la quite del almacenamiento.
create or replace function public.moment_delete(mid uuid) returns text language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); ph text;
begin
  delete from public.moments where id = mid and user_id = me returning photo into ph;
  return ph;
end $$;

-- Fotos de tus momentos ya caducados (la app las quita del almacenamiento y luego llama a moments_purge)
create or replace function public.moments_expired_mine() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'photo', m.photo)), '[]')
    from public.moments m where m.user_id = auth.uid() and m.expires_at < now()
$$;
create or replace function public.moments_purge(ids uuid[]) returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.moments where user_id = _me() and expires_at < now() and id = any(ids);
end $$;

-- Compartir una publicación del tablón con amigos: les llega un aviso que abre la publicación.
-- Solo a amigos que también pueden verla (si la publicación es para unos pocos, al resto no le llega).
create or replace function public.post_share(pid uuid, p_to uuid[], p_msg text default '') returns int language plpgsql security definer set search_path = public as $$
declare me uuid := _me(); t uuid; n int := 0; pl text; ow uuid; aud uuid[]; msg text := left(trim(coalesce(p_msg, '')), 140);
begin
  if not can_see_post(pid) then raise exception 'no autorizado'; end if;
  select place, owner, audience into pl, ow, aud from public.posts where id = pid;
  foreach t in array coalesce(p_to, '{}'::uuid[]) loop
    exit when n >= 20;
    if t = me or not _is_friend(me, t) then continue; end if;
    if t <> ow and not (_is_friend(ow, t) and (aud is null or t = any(aud))) then continue; end if;
    perform _notify(t, _uname(me) || ' te ha enviado una publicación', pl || coalesce(': ' || nullif(msg, ''), ''), './?post=' || pid);
    n := n + 1;
  end loop;
  return n;
end $$;

revoke all on function public.moment_create(jsonb)           from public, anon;
revoke all on function public.moments_list()                 from public, anon;
revoke all on function public.moment_seen(uuid)              from public, anon;
revoke all on function public.moment_like(uuid, boolean)     from public, anon;
revoke all on function public.moment_reply(uuid, text)       from public, anon;
revoke all on function public.moment_replies_list(uuid)      from public, anon;
revoke all on function public.moment_delete(uuid)            from public, anon;
revoke all on function public.moments_expired_mine()         from public, anon;
revoke all on function public.moments_purge(uuid[])          from public, anon;
revoke all on function public.post_share(uuid, uuid[], text) from public, anon;
grant execute on function public.moment_create(jsonb)           to authenticated;
grant execute on function public.moments_list()                 to authenticated;
grant execute on function public.moment_seen(uuid)              to authenticated;
grant execute on function public.moment_like(uuid, boolean)     to authenticated;
grant execute on function public.moment_reply(uuid, text)       to authenticated;
grant execute on function public.moment_replies_list(uuid)      to authenticated;
grant execute on function public.moment_delete(uuid)            to authenticated;
grant execute on function public.moments_expired_mine()         to authenticated;
grant execute on function public.moments_purge(uuid[])          to authenticated;
grant execute on function public.post_share(uuid, uuid[], text) to authenticated;

-- Limpieza de momentos caducados (cada hora, a y 20). Las filas se guardan 3 días más para que la app
-- de cada dueño borre su foto del almacenamiento (moments_expired_mine → Storage API → moments_purge);
-- pasado ese tiempo se borran igualmente. No llama a ninguna función.
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'barometro-momentos';
select cron.schedule(
  'barometro-momentos',
  '20 * * * *',
  $job$
  delete from public.moments where expires_at < now() - interval '3 days';
  $job$
);

-- v28 (2026-12-13) · Gastos por persona ACTIVADOS otra vez a petición del dueño: se ejecutó de nuevo el bloque v18
-- de admin_overview en el servidor y admin.html tiene SHOW_GASTOS = true. Para esconderlo: bloque v19 + SHOW_GASTOS = false.
