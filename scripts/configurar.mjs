// Configura todo Supabase para Barómetro de una vez.
//
// Uso (PowerShell):
//   $env:SUPABASE_ACCESS_TOKEN="sbp_..."; node scripts/configurar.mjs <project-ref> <url-de-github-pages>
// Ejemplo:
//   node scripts/configurar.mjs abcdefghijkl https://usuario.github.io/barometro/
//
// Hace: rellena config.js · crea tablas y políticas (schema.sql) · guarda los secretos
// de las notificaciones · despliega la Edge Function · programa el aviso mensual (cron.sql)
// · configura las URL de los emails de acceso. Se puede ejecutar varias veces.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { randomBytes, generateKeyPairSync } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [ref, siteUrlArg] = process.argv.slice(2);
const TOKEN = process.env.SUPABASE_ACCESS_TOKEN;
if (!ref || !siteUrlArg || !TOKEN) {
  console.error('Uso: SUPABASE_ACCESS_TOKEN=sbp_... node scripts/configurar.mjs <project-ref> <url-de-la-web>');
  process.exit(1);
}
const SITE = siteUrlArg.endsWith('/') ? siteUrlArg : siteUrlArg + '/';
const API = `https://api.supabase.com/v1/projects/${ref}`;
const step = m => console.log(`\n▸ ${m}`);

async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status}: ${text}`);
  try { return JSON.parse(text); } catch { return text; }
}
const sql = query => api('/database/query', { method: 'POST', body: { query } });

// Secretos locales (claves VAPID y secreto del cron): se generan una sola vez
const secretsFile = join(ROOT, '.secrets', 'secrets.json');
let secrets;
if (existsSync(secretsFile)) secrets = JSON.parse(readFileSync(secretsFile, 'utf8'));
else {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const j = privateKey.export({ format: 'jwk' });
  const b = s => Buffer.from(s, 'base64url');
  secrets = {
    VAPID_PUBLIC_KEY: Buffer.concat([Buffer.from([4]), b(j.x), b(j.y)]).toString('base64url'),
    VAPID_PRIVATE_KEY: j.d,
    CRON_SECRET: randomBytes(24).toString('base64url')
  };
  mkdirSync(dirname(secretsFile), { recursive: true });
  writeFileSync(secretsFile, JSON.stringify(secrets, null, 2));
}

step('Leyendo las claves públicas del proyecto');
const keys = await api('/api-keys?reveal=false');
const anon = keys.find(k => k.type === 'publishable')?.api_key
  || keys.find(k => k.name === 'anon' || k.id === 'anon')?.api_key;
if (!anon) throw new Error('No encuentro la clave anon/publishable del proyecto');
const url = `https://${ref}.supabase.co`;
let cfg = readFileSync(join(ROOT, 'config.js'), 'utf8');
cfg = cfg.replace(/supabaseUrl:\s*'[^']*'/, `supabaseUrl: '${url}'`)
         .replace(/supabaseAnonKey:\s*'[^']*'/, `supabaseAnonKey: '${anon}'`)
         .replace(/vapidPublicKey:\s*'[^']*'/, `vapidPublicKey: '${secrets.VAPID_PUBLIC_KEY}'`);
writeFileSync(join(ROOT, 'config.js'), cfg);
console.log('  config.js actualizado');

step('Creando tablas, fotos y políticas de seguridad (schema.sql)');
await sql(readFileSync(join(ROOT, 'supabase', 'schema.sql'), 'utf8'));
await sql(readFileSync(join(ROOT, 'supabase', 'amigos.sql'), 'utf8'));
console.log('  ok');

step('Guardando los secretos de la función');
await api('/secrets', { method: 'POST', body: [
  { name: 'VAPID_PUBLIC_KEY', value: secrets.VAPID_PUBLIC_KEY },
  { name: 'VAPID_PRIVATE_KEY', value: secrets.VAPID_PRIVATE_KEY },
  { name: 'VAPID_SUBJECT', value: SITE },
  { name: 'CRON_SECRET', value: secrets.CRON_SECRET },
  // Clave secreta del proyecto (sb_secret_…) para que la función lea los datos de todos los usuarios
  ...(process.env.SUPABASE_SECRET_KEY ? [{ name: 'SERVICE_ROLE_KEY', value: process.env.SUPABASE_SECRET_KEY }] : [])
] });
console.log('  ok');

step('Desplegando la Edge Function monthly-report');
const dep = spawnSync('npx', ['-y', 'supabase@3.1.0', 'functions', 'deploy', 'monthly-report',
  '--project-ref', ref, '--no-verify-jwt', '--use-api', '--yes'],
  { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, SUPABASE_ACCESS_TOKEN: TOKEN } });
if (dep.status !== 0) throw new Error('Falló el despliegue de la función');
const dep2 = spawnSync('npx', ['-y', 'supabase@3.1.0', 'functions', 'deploy', 'amigos-push',
  '--project-ref', ref, '--no-verify-jwt', '--use-api', '--yes'],
  { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, SUPABASE_ACCESS_TOKEN: TOKEN } });
if (dep2.status !== 0) throw new Error('Falló el despliegue de la función amigos-push');

step('Programando el aviso mensual (día 1, 08:00 UTC)');
await sql(readFileSync(join(ROOT, 'supabase', 'cron.sql'), 'utf8')
  .replaceAll('__PROJECT_REF__', ref).replaceAll('__CRON_SECRET__', secrets.CRON_SECRET));
console.log('  ok');

step('Configurando el acceso: sin verificación de email y URL de la web');
await api('/config/auth', { method: 'PATCH', body: {
  site_url: SITE,
  uri_allow_list: `${SITE},${SITE}**`,
  mailer_autoconfirm: true,          // crear cuenta = entrar directamente, sin confirmar el email
  external_email_enabled: true,
  password_min_length: 6
} });
console.log('  ok');

step('Comprobando que la función responde');
const r = await fetch(`${url}/functions/v1/monthly-report`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-cron-secret': secrets.CRON_SECRET, apikey: anon },
  body: JSON.stringify({ mode: 'test' })
});
console.log('  ', r.status, await r.text());

console.log('\n✔ Supabase listo. Haz commit y push de config.js para publicar los cambios.');
