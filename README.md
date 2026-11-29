# 🍺 Barómetro

Web app para registrar visitas a bares y restaurantes y controlar el gasto.
Cada persona crea su cuenta y ve **solo sus datos** (Supabase con seguridad por fila).
Funciona en el móvil como una app (se instala en la pantalla de inicio) y también sin cobertura:
guarda en el móvil y sube a la nube cuando vuelve la conexión.

**Reglas fijas**
- Veredicto por visitas/semana: 🟢 menos de 1 · 🟠 entre 1 y 3 · 🔴 más de 3
- Límite de gasto mensual: 🍺 bares 100 € · 🍽️ restaurantes 250 €

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La app completa |
| `config.js` | Tus claves de Supabase (URL + anon key) |
| `supabase/schema.sql` | Tablas, bucket de fotos y políticas de seguridad |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Para instalarla en el móvil y abrirla sin conexión |

---

## Puesta en marcha (una sola vez, ~10 minutos)

### 1. Crear el proyecto en Supabase
1. Entra en <https://supabase.com> → **New project** (plan gratuito). Elige región *West EU*.
2. Cuando esté listo, ve a **SQL Editor → New query**, pega todo el contenido de
   `supabase/schema.sql` y pulsa **Run**. Debe decir *Success*.
3. Ve a **Project Settings → API** y copia:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public** key
4. Pégalos en `config.js`.

### 2. Subir a GitHub y publicar con GitHub Pages
1. En <https://github.com/new> crea un repositorio **público** llamado `barometro` (sin README).
2. En esta carpeta, desde una terminal:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/barometro.git
   git push -u origin main
   ```
3. En el repositorio: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. En 1–2 minutos estará en `https://TU_USUARIO.github.io/barometro/`.

> La clave *anon* puede ser pública: la seguridad la ponen las políticas RLS del `schema.sql`.
> Nunca pongas la clave `service_role` en este repositorio.

### 3. Decirle a Supabase cuál es tu web
En Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://TU_USUARIO.github.io/barometro/`
- **Redirect URLs**: añade la misma URL.

Así los emails de confirmar cuenta y de cambiar contraseña llevan a tu web.

### 4. Usarla
- Abre el enlace en el móvil → **Crear cuenta nueva** → confirma el email → entra.
- Instálala: Chrome (Android) **⋮ → Añadir a pantalla de inicio** · Safari (iPhone) **Compartir → Añadir a pantalla de inicio**.
- Pásale el enlace a quien quieras: cada uno crea su cuenta y tiene su propio Barómetro.

## Actualizar la app
Edita los archivos y haz `git add -A && git commit -m "..." && git push`. GitHub Pages se actualiza solo.

## Notas
- **Confirmación por email**: Supabase la activa por defecto. Para pruebas puedes desactivarla en
  *Authentication → Providers → Email → Confirm email*.
- **Que nadie más se registre**: *Authentication → Settings → Allow new users to sign up* (desactivar).
  Las cuentas nuevas las creas tú en *Authentication → Users → Add user*.
- **Plan gratuito**: Supabase pausa el proyecto tras 7 días sin ningún uso; se reactiva desde el panel.
  Incluye 500 MB de base de datos y 1 GB de fotos (cada ticket ocupa ~100–200 KB).
- **Copia de seguridad**: ⚙️ → Exportar descarga un JSON con todas tus visitas y fotos.
- **Modo local**: si `config.js` está vacío, la app funciona sin cuentas, guardando solo en el dispositivo.
- Las visitas que tuvieras de la versión sin cuenta se ofrecen subir a tu cuenta la primera vez que entras.
