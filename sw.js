// Service worker de Barómetro: permite abrir la app sin conexión
// (en el bar sin cobertura). Los datos de Supabase nunca se cachean aquí.
const CACHE = 'barometro-v52';
const META = 'barometro-meta'; // aquí deja la app anotado qué icono se ha elegido (ver "Avisos discretos")
const CDN = 'barometro-cdn'; // librerías y tipografías con versión fija: no se borran al actualizar la app
const FOTOS = 'barometro-fotos'; // fotos de amigos ya vistas (no cambian nunca: cada foto tiene su propia ruta). Se borran al cerrar sesión
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './icon-180-dark.png', './amigos.js', './reels.js', './reels.css'];

self.addEventListener('install', e => {
  // Si no se puede guardar todo, la instalación falla y sigue la versión anterior con su copia completa (se reintenta en la próxima comprobación)
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== META && k !== CDN && k !== FOTOS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Fotos privadas (tablón y momentos): el enlace firmado cambia cada vez, pero la foto no. Se guarda por su ruta
  // y la próxima vez sale al instante, aunque el enlace sea otro (o ya haya caducado).
  if (url.hostname.endsWith('.supabase.co') && /^\/storage\/v1\/object\/sign\/(post-photos|moments)\//.test(url.pathname)) {
    const key = url.origin + url.pathname;
    e.respondWith(caches.open(FOTOS).then(c => c.match(key).then(hit => hit || fetch(url.href, { mode: 'cors', credentials: 'omit' }).then(res => {
      if (res.ok && res.status === 200) { const copy = res.clone(); e.waitUntil(c.put(key, copy).then(() => trimFotos(c))); }
      return res;
    }))).catch(() => fetch(req)));
    return;
  }
  if (url.hostname.endsWith('.supabase.co')) return; // API: siempre por red
  if (/\/admin\.html$/.test(url.pathname)) return; // panel de administración: siempre la versión nueva

  // Archivos de la propia app: se responde AL INSTANTE con la copia guardada y, por detrás, se descarga
  // la versión nueva para la próxima vez (si la página principal ha cambiado, se avisa a la app).
  if (url.origin === self.location.origin) {
    const isIndex = req.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname);
    const work = (async () => {
      const cache = await caches.open(CACHE);
      const key = isIndex ? new URL('./index.html', self.registration.scope).href : url.origin + url.pathname;
      const cached = await cache.match(key);
      const update = fetch(url.href, { cache: 'no-cache' }).then(async res => {
        if (res.ok) {
          const a = cached && (cached.headers.get('etag') || cached.headers.get('last-modified'));
          const b = res.headers.get('etag') || res.headers.get('last-modified');
          await cache.put(key, res.clone());
          if (isIndex && a && b && a !== b) {
            const list = await self.clients.matchAll({ type: 'window' });
            list.forEach(c => c.postMessage({ type: 'barometro-update' }));
          }
        }
        return res;
      }).catch(() => null);
      if (cached) return { response: cached, done: update };
      const res = await update;
      return { response: res || (await cache.match(new URL('./index.html', self.registration.scope).href)) || Response.error(), done: Promise.resolve() };
    })();
    e.respondWith(work.then(x => x.response));
    e.waitUntil(work.then(x => x.done));
    return;
  }
  // Librerías y tipografías de CDN (versiones fijas): primero caché
  if (/(^|\.)cdn\.jsdelivr\.net$|^cdnjs\.cloudflare\.com$|^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CDN).then(c => c.put(req, copy)); }
        return res;
      }))
    );
  }
});

// Como mucho ~300 fotos guardadas: se van las más antiguas
let trimming = null;
function trimFotos(c) { return trimming || (trimming = c.keys().then(ks => Promise.all(ks.slice(0, Math.max(0, ks.length - 300)).map(k => c.delete(k)))).catch(() => {}).then(() => { trimming = null; })); }

// ---------- Notificaciones push (semáforo, aviso diario y Amigos) ----------
// Con un icono discreto elegido (El tiempo, Agenda, Notas, Gastos) el aviso llega con ese nombre e icono y sin decir de qué va.
const DISCREET = ['tiempo', 'agenda', 'notas', 'gastos'];
async function appIconChoice() {
  try { const r = await (await caches.open(META)).match(self.location.origin + '/__appicon'); return r ? await r.json() : null; } catch (err) { return null; }
}
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  e.waitUntil((async () => {
    const c = await appIconChoice(), hide = !!(c && DISCREET.includes(c.k)), tag = d.tag || 'barometro';
    const icon = hide ? `icon-${c.k}-192.png` : 'icon-192.png';
    await self.registration.showNotification(hide ? (c.name || 'Aviso') : (d.title || 'Barómetro'), {
      body: hide ? (/^semaforo/.test(tag) ? 'Tu resumen del mes está listo.' : /^diario/.test(tag) ? '¿Algo que apuntar de ayer?' : 'Tienes un aviso nuevo.') : (d.body || ''),
      icon, badge: icon, tag, data: { url: d.url || './' }
    });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.postMessage({ type: 'barometro-open', url }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
