/* Nuestra Cocina · datos de conexión del proyecto Firebase "oficial".
 *
 * Estos datos NO son secretos: Firebase los diseña para ir dentro de la app.
 * Lo que protege la información de cada familia son las reglas de seguridad (database.rules.json).
 * Nunca pongas aquí claves privadas ni cuentas de servicio.
 *
 * Si se dejan vacíos, la app funciona solo en modo local (sin nube).
 */
window.NC_FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  databaseURL: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};

// Clave pública de avisos (Firebase → Configuración del proyecto → Cloud Messaging → Certificados push web).
window.NC_VAPID_KEY = '';

// Dirección del programa de avisos en Cloudflare (acaba en .workers.dev). Vacía = sin avisos con la app cerrada.
window.NC_AVISOS_URL = '';
