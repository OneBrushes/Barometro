// Edge Function: entrar con @usuario y contraseña.
// Busca el email de ese usuario en el servidor (nunca se envía a la app) y, solo si la contraseña
// es correcta, devuelve la sesión. Si algo falla, siempre el mismo mensaje: no revela si el usuario existe.
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const BAD = { error: 'Usuario o contraseña incorrectos' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { username, password } = await req.json().catch(() => ({}));
    const u = String(username || '').trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9._]{3,20}$/.test(u) || typeof password !== 'string' || password.length < 6 || password.length > 200) return json(BAD, 400);
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: prof } = await admin.from('profiles').select('user_id').eq('username', u).maybeSingle();
    if (!prof) { await new Promise((r) => setTimeout(r, 400)); return json(BAD, 400); }
    const { data: ud } = await admin.auth.admin.getUserById(prof.user_id);
    const email = ud?.user?.email;
    if (!email) return json(BAD, 400);
    const anon = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await anon.auth.signInWithPassword({ email, password });
    if (error || !data.session) return json(error && /confirm/i.test(error.message) ? { error: 'Confirma tu email antes de entrar' } : BAD, 400);
    return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudo entrar. Inténtalo de nuevo' }, 500);
  }
});
