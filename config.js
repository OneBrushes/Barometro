// Configuración de Supabase para Barómetro.
// Rellena estos dos valores con los de tu proyecto (Supabase → Project Settings → API).
// La clave "anon public" está pensada para ir en la web: la seguridad la ponen
// las políticas RLS de supabase/schema.sql (cada usuario solo ve sus datos).
// Si los dejas vacíos, la app funciona en modo local (sin cuentas, solo en este dispositivo).
window.BAROMETRO_CONFIG = {
  supabaseUrl: 'https://wynwbwyngqlesrtbzuhm.supabase.co',      // p. ej. 'https://abcdefghijkl.supabase.co'
  supabaseAnonKey: 'sb_publishable_E5n4ZV4HEIROH6qnKlAFtQ_FeD36CTQ',  // p. ej. 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  // Clave pública para las notificaciones push (la privada está en los secretos de Supabase)
  vapidPublicKey: 'BDVay8_OIS-mUWnfpUsTIr-QSJU4lHpCJo_XIm2QpZGznTA619FlCOkvFVpviB5Gr0Km2BUz_L6F-TrFYFqnal8'
};
