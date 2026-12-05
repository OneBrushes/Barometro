// Edge Function: entrar con @usuario y contraseña.
// Busca el email de ese usuario en el servidor (nunca se envía a la app) y, solo si la contraseña
// es correcta, devuelve la sesión. Si algo falla, siempre el mismo mensaje: no revela si el usuario existe.
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
// Solo la web de Barómetro (y localhost para probar). Las llamadas de pg_cron no llevan Origin: no les afecta.
const ORIGINS = /^(https:\/\/(www\.)?mibarometro\.com|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const corsFor = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.test(origin) ? origin : 'https://mibarometro.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});
const BAD = { error: 'Usuario o contraseña incorrectos' };

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('Origin'));
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { username, password } = await req.json().catch(() => ({}));
    const u = String(username || '').trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9._]{3,20}$/.test(u) || typeof password !== 'string' || password.length < 6 || password.length > 200) return json(BAD, 400);
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    // Límite de intentos fallidos (tabla login_attempts, solo la ve el servidor): 10 por usuario y 40 por IP cada 15 min.
    // Si la tabla aún no existe, las consultas fallan sin lanzar y simplemente no se limita.
    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim().slice(0, 64);
    const since = new Date(Date.now() - 15 * 60e3).toISOString();
    const fails = async (k: string) => (await admin.from('login_attempts').select('key', { count: 'exact', head: true }).eq('key', k).gte('at', since)).count ?? 0;
    if ((await fails('u:' + u)) >= 10 || (ip && (await fails('ip:' + ip)) >= 40)) return json({ error: 'Demasiados intentos. Espera unos minutos o entra con tu email' }, 429);
    const fail = async () => {
      await admin.from('login_attempts').insert(ip ? [{ key: 'u:' + u }, { key: 'ip:' + ip }] : [{ key: 'u:' + u }]);
      return json(BAD, 400);
    };
    const { data: prof } = await admin.from('profiles').select('user_id').eq('username', u).maybeSingle();
    if (!prof) { await new Promise((r) => setTimeout(r, 400)); return await fail(); }
    const { data: ud } = await admin.auth.admin.getUserById(prof.user_id);
    const email = ud?.user?.email;
    if (!email) return await fail();
    const anon = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await anon.auth.signInWithPassword({ email, password });
    if (error && /confirm/i.test(error.message)) return json({ error: 'Confirma tu email antes de entrar' }, 400);
    if (error || !data.session) return await fail();
    await admin.from('login_attempts').delete().eq('key', 'u:' + u);   // entró: se olvidan sus fallos
    return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudo entrar. Inténtalo de nuevo' }, 500);
  }
});
