# 🍺 Barómetro

Web app para registrar visitas a bares y restaurantes y controlar el gasto.
Cada persona crea su cuenta (email + contraseña, sin verificar el email) y ve **solo sus datos**.
Se instala en el móvil como una app, funciona sin cobertura y avisa cada mes del semáforo.

**Web:** https://onebrushes.github.io/Barometro/

**Reglas fijas**
- Veredicto por visitas/semana: 🟢 menos de 1 · 🟠 entre 1 y 3 · 🔴 más de 3
- Límite de gasto mensual: 🍺 bares 100 € · 🍽️ restaurantes 250 €

## Qué hace

- **Calendario** (lo primero): una marca por visita, gasto del día, intensidad por gasto, 📷 si hay ticket y 📝 si hay nota del día.
- **Apuntar en 5 segundos**: tipo, importe, y listo. El momento del día (☕/🍽️/🌇/🌙) se marca solo.
- **Rellenar después**: guarda sin importe ("📍 Estoy aquí") y complétalo al irte; el tiempo que estuviste se calcula solo.
  Valoración, con quién, reseña y etiquetas van en "Más detalles" (opcional, también después).
- **Cuenta dividida**: "Somos 2, 3, 4…" o marca en el ticket lo que has tomado tú. Solo cuenta tu parte.
- **Buscar el sitio**: al escribir el nombre salen resultados del mapa al instante (tu zona se guarda en el móvil) y puedes pegar un enlace de Google Maps. "Cerca de mí" sugiere los sitios a tu alrededor (OpenStreetMap/Photon, gratis).
- **Fotos de la comida** (varias por visita) y **🎁 Me invitaron** (cuenta la visita pero no suma a tu gasto).
- **Mis sitios**: mapa siempre visible con el número de visitas en cada pin, favoritos ⭐, nota y fotos de cada sitio y botón 📍 que abre Google Maps.
- **Resumen**: total, veredicto, límites con aviso al 80 % y al 100 %, racha sin salir, filtro por etiquetas y gráfico de 12 meses.
- **Tu año en el bar**: historias a pantalla completa (con tu mapa del año y tus platos) y una imagen final para compartir por WhatsApp.

## Cómo está montado

| Pieza | Dónde | Qué hace |
|---|---|---|
| Web (`index.html`, `sw.js`, iconos) | GitHub Pages | La app. Funciona sin conexión gracias al service worker |
| `config.js` | GitHub | URL y clave **pública** de Supabase + clave pública de notificaciones |
| Base de datos y fotos | Supabase | Tablas `visits` y `push_subscriptions`, bucket privado `tickets`. Seguridad por fila (RLS) |
| Aviso mensual | Supabase (Edge Function `monthly-report` + pg_cron) | El día 1 a las 08:00 UTC envía a cada usuario su semáforo del mes anterior |
| Mantener despierto | GitHub Actions (`.github/workflows/keepalive.yml`) | Cada 3 días hace una consulta para que el plan gratis de Supabase no se pause |

No hace falta Cloudflare ni ningún otro servicio.

## Publicar cambios
```bash
git add -A && git commit -m "Cambios" && git push
```
GitHub Pages se actualiza solo en 1–2 minutos.

## Reconfigurar Supabase (solo si hace falta)
`scripts/configurar.mjs` lo deja todo listo: tablas y políticas, secretos, función, aviso mensual y
acceso sin verificar email. Se puede ejecutar las veces que quieras.
```powershell
$env:SUPABASE_ACCESS_TOKEN="sbp_..."; $env:SUPABASE_SECRET_KEY="sb_secret_..."
node scripts/configurar.mjs wynwbwyngqlesrtbzuhm https://onebrushes.github.io/Barometro/
```
Las claves privadas de las notificaciones se guardan en `.secrets/` (excluida de git). **Nunca subas
la clave `sb_secret_…` ni el access token al repositorio.**

## Acceso con Apple / Google
La app muestra automáticamente los botones de los proveedores que actives en
Supabase → Authentication → Sign In / Providers:
- **Google**: necesita crear un "OAuth client" en Google Cloud (gratis).
- **Apple**: necesita una cuenta de Apple Developer (99 $/año).
- **GitHub**: gratis, desde GitHub → Settings → Developer settings → OAuth Apps.

En todos, la URL de retorno es `https://wynwbwyngqlesrtbzuhm.supabase.co/auth/v1/callback`.

## En el iPhone
- **Instalar**: Safari → Compartir → Añadir a pantalla de inicio (la app lo explica al abrirla).
- **Avisos**: solo funcionan con la app instalada; actívalos con el aviso 🔔 o en Ajustes.
- **Botón en la pantalla de bloqueo**: Ajustes de la app → "Botón en la pantalla de bloqueo".
  Usa un Atajo que abre `https://onebrushes.github.io/Barometro/?nueva=1` (iOS 18+).
