/* Nuestra Cocina · datos de conexión del proyecto Firebase "oficial".
 *
 * Estos datos NO son secretos: Firebase los diseña para ir dentro de la app.
 * Lo que protege la información de cada familia son las reglas de seguridad (database.rules.json).
 * Nunca pongas aquí claves privadas ni cuentas de servicio.
 *
 * Si se dejan vacíos, la app funciona solo en modo local (sin nube).
 */
window.NC_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAvfIBJLYVvMTr78sSF-PIe2NsANuiA6Xc',
  authDomain: 'casita-petirrojo.firebaseapp.com',
  databaseURL: 'https://casita-petirrojo-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'casita-petirrojo',
  storageBucket: 'casita-petirrojo.firebasestorage.app',
  messagingSenderId: '913848432842',
  appId: '1:913848432842:web:f8a450205d23289c07dc33'
};

// Clave pública de avisos (Firebase → Configuración del proyecto → Cloud Messaging → Certificados push web).
window.NC_VAPID_KEY = 'BO0AL4uvLuu-OtbNpDI55Lkg2WCS2Lev9OExRndLOSWolTU7Q0R27LMIoPbbF2aNZ0R9nSOtv5opDr8MinJRnA4';

// Dirección del programa de avisos en Cloudflare (acaba en .workers.dev). Vacía = sin avisos con la app cerrada.
window.NC_AVISOS_URL = 'https://nuestra-cocina-avisos.jmo3dprinting.workers.dev';

// App Check (opcional, protección extra): clave de sitio de reCAPTCHA v3 registrada para la dirección de la app.
// Vacía = App Check desactivado. Pasos en docs/CONFIGURAR_NUBE_Y_AVISOS.md («App Check»).
window.NC_APPCHECK_KEY = '';
