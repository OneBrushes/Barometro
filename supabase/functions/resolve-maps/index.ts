// Edge Function: convierte un enlace de mapas (Google Maps corto o largo, share.google, Apple Maps)
// en su dirección final y, si puede, saca también las coordenadas y el nombre del sitio.
// Acepta texto con el enlace dentro (al compartir desde la app se copia "Nombre + dirección + enlace").
// Solo sigue redirecciones dentro de dominios de mapas, así que no sirve como redirector genérico.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const ALLOWED = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl|g\.co|share\.google|(www\.|maps\.|consent\.)?google\.[a-z.]{2,6}|maps\.apple\.com|maps\.apple)\//i;
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  'Accept-Language': 'es-ES,es;q=0.9',
  'Cookie': 'CONSENT=YES+cb; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const text = typeof body?.url === 'string' ? body.url.slice(0, 1500) : '';
    const m = text.match(/https?:\/\/[^\s<>"']+/i);
    if (!m) return json({ error: 'No veo ningún enlace' }, 400);
    let u = m[0].replace(/[)\].,;]+$/, '').replace(/^http:/i, 'https:');
    if (!ALLOWED.test(u)) return json({ error: 'Enlace no válido' }, 400);

    // 1) Seguir las redirecciones (solo dentro de dominios de mapas)
    for (let i = 0; i < 8; i++) {
      const r = await fetch(u, { redirect: 'manual', headers: HEADERS });
      const loc = r.headers.get('location');
      await r.body?.cancel();
      if (!loc || r.status < 300 || r.status >= 400) break;
      let next = new URL(loc, u).href;
      // Página de consentimiento de cookies: el destino real va en "continue"
      if (/^https:\/\/consent\.google\./i.test(next)) { const c = new URL(next).searchParams.get('continue'); if (c) next = c; }
      if (!ALLOWED.test(next)) break;
      u = next;
    }

    // Si la dirección final no trae coordenadas, la app busca el sitio por su nombre y dirección.
    // (No se leen de la página de Google: su mapa se centra en la ubicación del servidor, no en el sitio.)
    return json({ url: u });
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});
