// Edge Function: envía por notificación push el semáforo de cada usuario.
//  - Llamada mensual (pg_cron, cabecera x-cron-secret): informe del mes anterior a todos.
//  - Llamada desde la app con la sesión del usuario: aviso de prueba solo para él (mes en curso).
// Se despliega con --no-verify-jwt: la autorización se comprueba aquí dentro.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import { buildReport, monthRange, periodFor } from './report.js';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
// Clave de servidor: la secreta nueva (sb_secret_…) guardada como SERVICE_ROLE_KEY, o la heredada
const SERVICE_KEY = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:avisos@example.com';
const CRON_SECRET = Deno.env.get('CRON_SECRET') ?? '';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return json({ error: 'Faltan las claves VAPID en los secretos' }, 500);
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));

    let mode: 'monthly' | 'test' = 'test';
    let onlyUser: string | null = null;
    if (CRON_SECRET && req.headers.get('x-cron-secret') === CRON_SECRET) {
      mode = body?.mode === 'test' ? 'test' : 'monthly';
    } else {
      const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
      const { data, error } = await admin.auth.getUser(jwt);
      if (error || !data?.user) return json({ error: 'No autorizado' }, 401);
      onlyUser = data.user.id;
    }

    let q = admin.from('push_subscriptions').select('endpoint,user_id,p256dh,auth,created_at');
    if (onlyUser) q = q.eq('user_id', onlyUser);
    const { data: subs, error: subErr } = await q;
    if (subErr) throw subErr;
    if (!subs?.length) return json({ mode, sent: 0, removed: 0, failed: 0, users: 0, message: 'No hay dispositivos con avisos activados' });

    const period = periodFor(mode, new Date());
    const { start, end } = monthRange(period.y, period.m);
    const ids = [...new Set(subs.map((s) => s.user_id))];
    const visits: { user_id: string; type: string; amount: number; date: string }[] = [];
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100);
      for (let from = 0; ; from += 1000) {
        const { data, error } = await admin.from('visits').select('user_id,type,amount,date')
          .in('user_id', chunk).gte('date', start).lt('date', end).order('date').range(from, from + 999);
        if (error) throw error;
        visits.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
    }

    let sent = 0, removed = 0, failed = 0;
    for (const uid of ids) {
      const r = buildReport(visits.filter((v) => v.user_id === uid), period);
      const payload = JSON.stringify({ title: r.title, body: r.body, url: r.url, tag: `semaforo-${period.y}-${period.m + 1}` });
      for (const s of subs.filter((x) => x.user_id === uid)) {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 24 * 3 });
          sent++;
        } catch (err) {
          const code = (err as { statusCode?: number })?.statusCode;
          // 410: el dispositivo ya no existe. 404 solo cuenta si la suscripción tiene más de un día
          // (una recién creada puede tardar unos minutos en estar activa en el servicio push)
          const oldEnough = Date.now() - Date.parse(s.created_at ?? '') > 24 * 3600 * 1000;
          if (code === 410 || (code === 404 && oldEnough)) {
            await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
            removed++;
          } else { failed++; console.error('Error push', code, (err as { body?: string })?.body); }
        }
      }
    }
    return json({ mode, sent, removed, failed, users: ids.length });
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});
