# 🍺 Barómetro

Web app para registrar visitas a bares y restaurantes y controlar el gasto.
Cada persona crea su cuenta (email + contraseña, sin verificar el email) y ve **solo sus datos**.
Se instala en el móvil como una app, funciona sin cobertura y avisa cada mes del semáforo.

**Web:** https://mibarometro.com/

**Reglas fijas**
- Veredicto por visitas/semana: 🟢 menos de 1 · 🟠 entre 1 y 3 · 🔴 más de 3
- Límite de gasto mensual: 🍺 bares 100 € · 🍽️ restaurantes 250 € · 💃 discotecas 100 € · 🎟️ eventos sin límite
- El gasto es siempre **solo tu parte**: lo que te deben o lo que te invitan no suma.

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
- **Cuatro tipos de salida**: bar, restaurante, discoteca y evento.
- **Bebidas con un toque**: botón 🍻 (cerveza de 25 cl, 33 cl o ½ L; vino tinto o blanco) sin abrir el formulario.
- **Quién me debe**: si pagas la cuenta entera, apunta quién te debe su parte, márcalo como pagado o recuérdaselo por WhatsApp.
- **Esta semana**: salidas y gasto de la semana, con aviso a la tercera salida.
- **Recordatorio por la mañana** (opcional): "¿Saliste ayer?" si no apuntaste nada; los lunes, lo que te deben.
- **Salidas en grupo**: envía una visita a tus amigos con un enlace y la apuntan con su parte.
- **Quiero ir**: lista de sitios pendientes; al ir, se quitan solos.
- **Fotos mínimas**: cada foto se guarda en menos de 10 KB.
- **Tu año en el bar**: historias a pantalla completa (con tu mapa del año y tus platos) y una imagen final para compartir por WhatsApp.

## Cómo está montado

| Pieza | Dónde | Qué hace |
|---|---|---|
| Web (`index.html`, `sw.js`, iconos) | GitHub Pages | La app. Funciona sin conexión gracias al service worker |
| `config.js` | GitHub | URL y clave **pública** de Supabase + clave pública de notificaciones |
| Base de datos y fotos | Supabase | Tablas `visits` y `push_subscriptions`, bucket privado `tickets`. Seguridad por fila (RLS) |
| Avisos | Supabase (Edge Function `monthly-report` + pg_cron) | Día 1: semáforo del mes anterior. Cada mañana: "¿Saliste ayer?" a quien lo activa |
| Amigos | Supabase (`supabase/amigos.sql`, funciones RPC + Edge Function `amigos-push`) | Usuario único, amigos, salidas compartidas, ticket compartido, cuentas de la noche, quedar y votar, tablón y retos. Código en `amigos.js`, que se carga aparte |
| Otras funciones | Supabase (`resolve-maps`, `admin`) | Leer enlaces cortos de Google Maps · panel de administración |
| Mantener despierto | GitHub Actions (`.github/workflows/keepalive.yml`) | Cada 3 días hace una consulta para que el plan gratis de Supabase no se pause |

No hace falta Cloudflare ni ningún otro servicio.

## Publicar cambios
```bash
git add -A && git commit -m "Cambios" && git push
```
GitHub Pages se actualiza solo en 1–2 minutos.

## Panel de administración

`https://mibarometro.com/admin.html` — solo entra la cuenta con rol `admin`. Muestra los usuarios registrados, el último uso,
el espacio ocupado (base de datos y fotos) y permite generar una contraseña nueva, crear un enlace para cambiarla,
cerrar sesiones, bloquear o borrar una cuenta. Todo pasa por la Edge Function `admin`, que comprueba el rol en el servidor.

Para dar el rol a otra cuenta (SQL Editor de Supabase):
```sql
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = 'correo@ejemplo.com';
```

## Dominio

`mibarometro.com` (IONOS) apunta a GitHub Pages: cuatro registros A, cuatro AAAA y `www` como CNAME de `onebrushes.github.io`.
El archivo `CNAME` del repositorio le dice a GitHub qué dominio usar. El correo del dominio (MX, SPF, DKIM) no se ha tocado.

## Reconfigurar Supabase (solo si hace falta)
`scripts/configurar.mjs` lo deja todo listo: tablas y políticas, secretos, función, aviso mensual y
acceso sin verificar email. Se puede ejecutar las veces que quieras.
```powershell
$env:SUPABASE_ACCESS_TOKEN="sbp_..."; $env:SUPABASE_SECRET_KEY="sb_secret_..."
node scripts/configurar.mjs wynwbwyngqlesrtbzuhm https://mibarometro.com/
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
  Usa un Atajo que abre `https://mibarometro.com/?nueva=1` (iOS 18+).
