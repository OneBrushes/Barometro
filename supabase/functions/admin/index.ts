// Edge Function del panel de administración.
// Solo responde a usuarios con app_metadata.role = 'admin' (se comprueba aquí con su sesión).
// Acciones: overview · revoke (cerrar sesiones) · ban / unban · password (nueva contraseña)
//           · recovery (enlace para que el usuario elija contraseña) · delete (borrar cuenta y datos)
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
// Solo la web de Barómetro (y localhost para probar). Las llamadas de pg_cron no llevan Origin: no les afecta.
const ORIGINS = /^(https:\/\/(www\.)?mibarometro\.com|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const corsFor = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.test(origin) ? origin : 'https://mibarometro.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});

function strongPassword(): string {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(14));
  return Array.from(bytes, (b) => abc[b % abc.length]).join('').replace(/(.{4})(?=.)/g, '$1-');
}

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('Origin'));
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: who, error: whoErr } = await admin.auth.getUser(jwt);
    if (whoErr || !who?.user) return json({ error: 'Inicia sesión' }, 401);
    if (who.user.app_metadata?.role !== 'admin') return json({ error: 'Solo para administradores' }, 403);

    const { action, userId, redirectTo } = await req.json().catch(() => ({}));
    if (action !== 'overview') {
      if (typeof userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(userId)) return json({ error: 'Usuario no válido' }, 400);
      if (userId === who.user.id && ['ban', 'delete', 'revoke'].includes(action)) return json({ error: 'No puedes hacer eso con tu propia cuenta' }, 400);
    }

    switch (action) {
      case 'overview': {
        const { data, error } = await admin.rpc('admin_overview');
        if (error) throw error;
        return json(data);
      }
      case 'revoke': {
        const { data, error } = await admin.rpc('admin_revoke_sessions', { target: userId });
        if (error) throw error;
        return json({ ok: true, sessions: data });
      }
      case 'ban': {
        const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: '876000h' });
        if (error) throw error;
        await admin.rpc('admin_revoke_sessions', { target: userId });
        return json({ ok: true });
      }
      case 'unban': {
        const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: 'none' });
        if (error) throw error;
        return json({ ok: true });
      }
      case 'password': {
        const password = strongPassword();
        const { error } = await admin.auth.admin.updateUserById(userId, { password });
        if (error) throw error;
        await admin.rpc('admin_revoke_sessions', { target: userId });
        return json({ ok: true, password });
      }
      case 'recovery': {
        const { data: u, error: e1 } = await admin.auth.admin.getUserById(userId);
        if (e1 || !u?.user?.email) throw e1 ?? new Error('Sin email');
        const { data, error } = await admin.auth.admin.generateLink({ type: 'recovery', email: u.user.email, options: { redirectTo } });
        if (error) throw error;
        return json({ ok: true, link: data.properties?.action_link });
      }
      case 'delete': {
        // Vacía su carpeta en cada bucket, también las subcarpetas (Storage las lista con id = null):
        // tickets/<id>/…, avatars/<id>/… (público) y post-photos/<id>/<publicación>/… (fotos y comentarios)
        const wipe = async (bucket: string, prefix: string, depth = 0): Promise<void> => {
          const S = admin.storage.from(bucket);
          for (let i = 0; i < 50; i++) {
            const { data: items, error } = await S.list(prefix, { limit: 1000 });
            if (error) throw error;
            if (!items?.length) break;
            if (depth < 3) for (const d of items.filter((f) => !f.id)) await wipe(bucket, `${prefix}/${d.name}`, depth + 1);
            const files = items.filter((f) => f.id).map((f) => `${prefix}/${f.name}`);
            if (files.length) { const { error: e2 } = await S.remove(files); if (e2) throw e2; }
            if (items.length < 1000) break;
          }
        };
        for (const b of ['tickets', 'post-photos', 'avatars']) await wipe(b, userId);
        const { error } = await admin.auth.admin.deleteUser(userId); // sus filas se borran en cascada
        if (error) throw error;
        return json({ ok: true });
      }
      default:
        return json({ error: 'Acción desconocida' }, 400);
    }
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});
