// Edge Function: envía los avisos de Amigos (solicitudes, salidas compartidas, planes, votaciones).
//  - Llamada desde la app con la sesión del usuario: envía SOLO los avisos que han generado sus propias
//    acciones en la base de datos (tabla notify_queue, que solo escriben las funciones del servidor).
//  - Llamada de pg_cron (cabecera x-cron-secret):
//      {"mode":"flush"}  envía los avisos que se quedaron sin enviar (la app se cerró antes de llamar)
//      {"mode":"plans"}  recordatorio de los planes de hoy y "¿al final fuisteis?" de los de ayer
//      {"mode":"soon"}   aviso una hora antes de cada plan, a los que van
// Se despliega con --no-verify-jwt: la autorización se comprueba aquí dentro.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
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

const madridDate = (offsetDays = 0) => {
  const d = new Date(Date.now() + offsetDays * 864e5);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
};

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('Origin'));
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return json({ error: 'Faltan las claves VAPID' }, 500);
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));
    const cron = sameSecret(req.headers.get('x-cron-secret'), CRON_SECRET);
    let sender: string | null = null;
    if (!cron) {
      const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
      const { data, error } = await admin.auth.getUser(jwt);
      if (error || !data?.user) return json({ error: 'No autorizado' }, 401);
      sender = data.user.id;
    }

    type Msg = { target: string; title: string; body: string; url: string; tag: string };
    const msgs: Msg[] = [];

    if (!cron || body?.mode === 'flush') {
      // Se borran al cogerlos: así nunca se envía dos veces el mismo aviso
      let q = admin.from('notify_queue').delete();
      q = sender ? q.eq('sender', sender) : q.lt('created_at', new Date(Date.now() - 20000).toISOString());
      const { data, error } = await q.select('id,target,title,body,url');
      if (error) throw error;
      for (const r of data ?? []) msgs.push({ target: r.target, title: r.title, body: r.body, url: r.url, tag: 'amigos-' + r.id });
    }

    if (cron && body?.mode === 'soon') {
      // Una hora antes de un plan, a los que van
      const { data: due, error } = await admin.rpc('plans_due_soon');
      if (error) throw error;
      for (const p of (due ?? []) as { plan_id: string; plan_place: string; plan_time: string; plan_members: string[] }[]) {
        for (const uid of p.plan_members ?? []) msgs.push({ target: uid, title: `En una hora: ${p.plan_place}`, body: `A las ${p.plan_time}. ¡Que vaya bien!`, url: `./?plan=${p.plan_id}`, tag: `plan-1h-${p.plan_id}` });
      }
    }

    if (cron && body?.mode === 'plans') {
      const today = madridDate(0), yday = madridDate(-1);
      const { data: plans, error } = await admin.from('plans').select('id,place,day,time,outing_id,plan_members(user_id,response)')
        .eq('status', 'open').in('day', [today, yday]);
      if (error) throw error;
      for (const p of plans ?? []) {
        const yes = ((p.plan_members as { user_id: string; response: string }[]) ?? []).filter((m) => m.response === 'yes');
        for (const m of yes) {
          if (p.day === today) msgs.push({ target: m.user_id, title: `Hoy: ${p.place}`, body: `A las ${p.time}. ¡Que vaya bien!`, url: `./?plan=${p.id}`, tag: `plan-hoy-${p.id}` });
          else if (!p.outing_id) msgs.push({ target: m.user_id, title: '¿Al final fuisteis?', body: `${p.place}, ayer a las ${p.time}. Apúntalo en un momento.`, url: `./?plan=${p.id}&despues=1`, tag: `plan-despues-${p.id}` });
        }
      }
    }

    if (!msgs.length) return json({ sent: 0 });
    const targets = [...new Set(msgs.map((m) => m.target))];
    const [{ data: subs }, { data: prefs }] = await Promise.all([
      admin.from('push_subscriptions').select('endpoint,user_id,p256dh,auth,created_at').in('user_id', targets),
      admin.from('user_prefs').select('user_id,friend_push').in('user_id', targets),
    ]);
    const muted = new Set((prefs ?? []).filter((p) => p.friend_push === false).map((p) => p.user_id));
    let sent = 0, removed = 0, failed = 0;
    for (const m of msgs) {
      if (muted.has(m.target)) continue;
      const payload = JSON.stringify({ title: m.title, body: m.body, url: m.url, tag: m.tag });
      for (const s of (subs ?? []).filter((x) => x.user_id === m.target)) {
        if (!PUSH_OK.test(s.endpoint)) continue;
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 24 });
          sent++;
        } catch (err) {
          const code = (err as { statusCode?: number })?.statusCode;
          const oldEnough = Date.now() - Date.parse(s.created_at ?? '') > 24 * 3600 * 1000;
          if (code === 410 || (code === 404 && oldEnough)) { await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint); removed++; }
          else { failed++; console.error('Error push', code); }
        }
      }
    }
    return json({ sent, removed, failed, messages: msgs.length });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudieron enviar los avisos' }, 500);
  }
});
