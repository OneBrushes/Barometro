// Edge Function: envía por notificación push el semáforo de cada usuario.
//  - Llamada mensual (pg_cron, cabecera x-cron-secret): informe del mes anterior a todos.
//  - Llamada diaria (pg_cron, {"mode":"daily"}): "¿Saliste ayer?" a quien lo activó y, los lunes, lo que le deben.
//  - Llamada desde la app con la sesión del usuario: aviso de prueba solo para él (mes en curso o diario).
// Se despliega con --no-verify-jwt: la autorización se comprueba aquí dentro.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import { buildDaily, buildReport, isMondayMadrid, monthRange, periodFor, yesterdayMadrid } from './report.js';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
// Clave de servidor: la secreta nueva (sb_secret_…) guardada como SERVICE_ROLE_KEY, o la heredada
const SERVICE_KEY = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:avisos@example.com';
const CRON_SECRET = Deno.env.get('CRON_SECRET') ?? '';

// Solo la web de Barómetro (y localhost para probar). Las llamadas de pg_cron no llevan Origin: no les afecta.
const ORIGINS = /^(https:\/\/(www\.)?mibarometro\.com|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const corsFor = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.test(origin) ? origin : 'https://mibarometro.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});

// Solo servicios push de verdad (Chrome/Android/Edge-Android/Samsung → googleapis, Firefox → mozilla, Safari → apple,
// Edge/Windows → windows.com). Igual que la restricción push_endpoint_ok de la base de datos.
const PUSH_OK = /^https:\/\/([a-z0-9-]+\.)*(googleapis\.com|mozilla\.com|mozaws\.net|apple\.com|windows\.com)(:443)?\//i;
// Comparación en tiempo constante del secreto de pg_cron
const sameSecret = (a: string | null, b: string) => {
  if (!a || !b) return false;
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < y.length; i++) d |= (x[i] ?? 0) ^ y[i];
  return d === 0;
};

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('Origin'));
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return json({ error: 'Faltan las claves VAPID en los secretos' }, 500);
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));

    let mode: 'monthly' | 'test' | 'daily' = 'test';
    let onlyUser: string | null = null;
    if (sameSecret(req.headers.get('x-cron-secret'), CRON_SECRET)) {
      mode = body?.mode === 'test' ? 'test' : body?.mode === 'daily' ? 'daily' : 'monthly';
    } else {
      const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
      const { data, error } = await admin.auth.getUser(jwt);
      if (error || !data?.user) return json({ error: 'No autorizado' }, 401);
      onlyUser = data.user.id;
      if (body?.mode === 'daily') mode = 'daily'; // prueba del aviso diario para uno mismo
    }

    let q = admin.from('push_subscriptions').select('endpoint,user_id,p256dh,auth,created_at');
    if (onlyUser) q = q.eq('user_id', onlyUser);
    const { data: subs, error: subErr } = await q;
    if (subErr) throw subErr;
    if (!subs?.length) return json({ mode, sent: 0, removed: 0, failed: 0, users: 0, message: 'No hay dispositivos con avisos activados' });

    let sent = 0, removed = 0, failed = 0;
    async function push(uid: string, msg: { title: string; body: string; url?: string; tag?: string }) {
      const payload = JSON.stringify({ url: './', ...msg });
      for (const s of subs!.filter((x) => x.user_id === uid)) {
        if (!PUSH_OK.test(s.endpoint)) continue;
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 20 });
          sent++;
        } catch (err) {
          const code = (err as { statusCode?: number })?.statusCode;
          // 410: el dispositivo ya no existe. 404 solo cuenta si la suscripción tiene más de un día
          // (una recién creada puede tardar unos minutos en estar activa en el servicio push)
          const oldEnough = Date.now() - Date.parse(s.created_at ?? '') > 24 * 3600 * 1000;
          if (code === 410 || (code === 404 && oldEnough)) { await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint); removed++; }
          else { failed++; console.error('Error push', code, (err as { body?: string })?.body); }
        }
      }
    }

    if (mode === 'daily') {
      const ids = [...new Set(subs.map((s) => s.user_id))];
      const forced = !!onlyUser;                        // la prueba manual ignora el día de la semana
      const yday = yesterdayMadrid(), monday = forced || isMondayMadrid();
      const { data: prefs } = await admin.from('user_prefs').select('user_id,morning_reminder').in('user_id', ids);
      const wants = new Set((prefs ?? []).filter((p) => p.morning_reminder || forced).map((p) => p.user_id));
      if (forced) wants.add(onlyUser!);
      const { data: yv } = await admin.from('visits').select('user_id').in('user_id', ids).eq('date', yday);
      const wentOut = new Set((yv ?? []).map((v) => v.user_id));
      const owed = new Map<string, { total: number; people: Set<string> }>();
      if (monday) {
        const { data: dv } = await admin.from('visits').select('user_id,debts').in('user_id', ids).neq('debts', '[]');
        for (const v of dv ?? []) for (const d of (v.debts as { who: string; amount: number; paid: boolean }[]) ?? []) {
          if (d.paid) continue;
          const e = owed.get(v.user_id) ?? { total: 0, people: new Set<string>() };
          e.total += +d.amount || 0; e.people.add(String(d.who || '').toLowerCase()); owed.set(v.user_id, e);
        }
      }
      for (const uid of ids) {
        const o = owed.get(uid);
        const msg = buildDaily({ remind: wants.has(uid) && !wentOut.has(uid), owed: o ? o.total : 0, people: o ? o.people.size : 0 });
        if (msg) await push(uid, { ...msg, tag: 'diario-' + yday });
      }
      return json({ mode, sent, removed, failed, users: ids.length });
    }

    const period = periodFor(mode, new Date());
    const { start, end } = monthRange(period.y, period.m);
    const ids = [...new Set(subs.map((s) => s.user_id))];
    // Desde 10 días antes del mes: el semáforo necesita saber si se encadenaban noches o venías de descansar
    const from0 = new Date(Date.UTC(period.y, period.m, 1) - 10 * 864e5).toISOString().slice(0, 10);
    const visits: Record<string, unknown>[] = [];
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100);
      for (let from = 0; ; from += 1000) {
        const { data, error } = await admin.from('visits').select('user_id,type,amount,date,drinks,moment,duration_min,tags,sem')
          .in('user_id', chunk).gte('date', from0).lt('date', end).order('date').range(from, from + 999);
        if (error) throw error;
        visits.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
    }

    for (const uid of ids) {
      const r = buildReport(visits.filter((v) => v.user_id === uid), period);
      await push(uid, { title: r.title, body: r.body, url: r.url, tag: `semaforo-${period.y}-${period.m + 1}` });
    }
    return json({ mode, sent, removed, failed, users: ids.length });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudieron enviar los avisos' }, 500);
  }
});
