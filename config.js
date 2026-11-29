// Configuración de Supabase para Barómetro.
// Rellena estos dos valores con los de tu proyecto (Supabase → Project Settings → API).
// La clave "anon public" está pensada para ir en la web: la seguridad la ponen
// las políticas RLS de supabase/schema.sql (cada usuario solo ve sus datos).
// Si los dejas vacíos, la app funciona en modo local (sin cuentas, solo en este dispositivo).
window.BAROMETRO_CONFIG = {
  supabaseUrl: '',      // p. ej. 'https://abcdefghijkl.supabase.co'
  supabaseAnonKey: ''   // p. ej. 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
