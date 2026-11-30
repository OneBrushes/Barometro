// Edge Function: convierte un enlace corto de Google Maps (maps.app.goo.gl/…) en el enlace completo,
// que ya incluye el nombre y las coordenadas del sitio. El navegador no puede hacerlo por CORS.
// Solo acepta dominios de Google Maps, así que no sirve como redirector genérico.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const SHORT = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs)\//i;
const FULL = /^https:\/\/(www\.)?google\.[a-z.]+\/maps|^https:\/\/maps\.google\.[a-z.]+\//i;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { url } = await req.json().catch(() => ({}));
    if (typeof url !== 'string' || url.length > 500 || !(SHORT.test(url) || FULL.test(url))) return json({ error: 'Enlace no válido' }, 400);
    let u = url;
    for (let i = 0; i < 6 && !FULL.test(u); i++) {
      const r = await fetch(u, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (Barometro)', 'Accept-Language': 'es' } });
      const loc = r.headers.get('location');
      await r.body?.cancel();
      if (!loc) break;
      u = new URL(loc, u).href;
      if (!(SHORT.test(u) || FULL.test(u) || /^https:\/\/(consent\.)?google\./i.test(u))) return json({ error: 'Redirección inesperada' }, 400);
    }
    return json({ url: u });
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});
