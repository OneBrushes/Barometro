-- =====================================================================
-- Barómetro · Aviso mensual del semáforo
-- Programa en Supabase (pg_cron) la llamada a la Edge Function
-- "monthly-report" el día 1 de cada mes a las 08:00 UTC (9:00/10:00 en España).
-- Sustituye __PROJECT_REF__ y __CRON_SECRET__ antes de ejecutarlo
-- (el script scripts/configurar.mjs lo hace automáticamente).
-- =====================================================================
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule(jobid) from cron.job where jobname = 'barometro-semaforo-mensual';

select cron.schedule(
  'barometro-semaforo-mensual',
  '0 8 1 * *',
  $job$
  select net.http_post(
    url := 'https://__PROJECT_REF__.supabase.co/functions/v1/monthly-report',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '__CRON_SECRET__'),
    body := '{"mode":"monthly"}'::jsonb,
    timeout_milliseconds := 60000
  );
  $job$
);

-- Aviso diario: "¿Saliste ayer?" (solo a quien lo activa) y, los lunes, recordatorio de lo que te deben.
-- 08:00 UTC = 9:00/10:00 en España.
select cron.unschedule(jobid) from cron.job where jobname = 'barometro-aviso-diario';
select cron.schedule(
  'barometro-aviso-diario',
  '0 8 * * *',
  $job$
  select net.http_post(
    url := 'https://__PROJECT_REF__.supabase.co/functions/v1/monthly-report',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '__CRON_SECRET__'),
    body := '{"mode":"daily"}'::jsonb,
    timeout_milliseconds := 60000
  );
  $job$
);

-- Amigos: avisos que se quedaron sin enviar (cada 2 minutos; solo llama a la función si hay alguno)
select cron.unschedule(jobid) from cron.job where jobname = 'barometro-amigos-rescate';
select cron.schedule(
  'barometro-amigos-rescate',
  '*/2 * * * *',
  $job$
  select net.http_post(
    url := 'https://__PROJECT_REF__.supabase.co/functions/v1/amigos-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '__CRON_SECRET__'),
    body := '{"mode":"flush"}'::jsonb,
    timeout_milliseconds := 30000
  ) where exists (select 1 from public.notify_queue where created_at < now() - interval '20 seconds');
  $job$
);

-- Amigos: recordatorio de los planes de hoy y "¿al final fuisteis?" de los de ayer (08:30 UTC)
select cron.unschedule(jobid) from cron.job where jobname = 'barometro-amigos-planes';
select cron.schedule(
  'barometro-amigos-planes',
  '30 8 * * *',
  $job$
  select net.http_post(
    url := 'https://__PROJECT_REF__.supabase.co/functions/v1/amigos-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '__CRON_SECRET__'),
    body := '{"mode":"plans"}'::jsonb,
    timeout_milliseconds := 60000
  );
  $job$
);

-- Amigos: aviso una hora antes de cada plan (cada 5 minutos; solo llama a la función si hay alguno a punto)
select cron.unschedule(jobid) from cron.job where jobname = 'barometro-amigos-1h';
select cron.schedule(
  'barometro-amigos-1h',
  '*/5 * * * *',
  $job$
  select net.http_post(
    url := 'https://__PROJECT_REF__.supabase.co/functions/v1/amigos-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '__CRON_SECRET__'),
    body := '{"mode":"soon"}'::jsonb,
    timeout_milliseconds := 30000
  ) where exists (select 1 from public.plans pl where pl.status = 'open' and not pl.reminded_1h and pl.day is not null and pl.time is not null
                   and ((pl.day + pl.time::time) at time zone 'Europe/Madrid') between now() and now() + interval '65 minutes');
  $job$
);

-- v27 · Limpieza diaria (04:15 UTC): registros de avisos y de intentos de entrar, y enlaces de «salida compartida»
-- que ya caducaron (get_shared_visit solo los enseña 60 días; se borran a los 90). No llama a ninguna función.
select cron.unschedule(jobid) from cron.job where jobname = 'barometro-limpieza';
select cron.schedule(
  'barometro-limpieza',
  '15 4 * * *',
  $job$
  delete from public.notify_log where at < now() - interval '2 days';
  delete from public.login_attempts where at < now() - interval '1 day';
  delete from public.shared_visits where created_at < now() - interval '90 days';
  $job$
);
