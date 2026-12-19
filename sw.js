/* Nuestra Cocina · service worker
 *
 * - Guarda una copia de la app en el móvil para que abra sin internet.
 * - Estrategia "primero la red": con internet siempre se usa la versión publicada más reciente
 *   (no hay que cambiar ningún número de versión al publicar); sin internet, la copia guardada.
 *   Con mala cobertura no se espera más de 1,5 s: se abre con la copia y se actualiza por detrás.
 * - Muestra los avisos y, al pulsarlos, abre o enfoca la app.
 */

const CACHE = 'nuestra-cocina-app-v2';
const NETWORK_TIMEOUT_MS = 1500;

const APP_FILES = [
  './',
  'index.html',
  'css/styles.css',
  'js/app/01-base.js',
  'js/app/02-avisos.js',
  'js/app/03-nube.js',
  'js/app/04-calendario.js',
  'js/app/05-compra.js',
  'js/app/06-inventario.js',
  'js/app/07-recetas.js',
  'js/app/08-ajustes.js',
  'js/app/09-inicio.js',
  'js/firebase-config.js',
  'manifest.webmanifest',
  'privacidad.html',
  'borrar-cuenta.html',
  'css/pagina-legal.css',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

// Otros sitios cuyos archivos no cambian nunca (llevan la versión en la dirección): se guardan una vez.
const IMMUTABLE_HOSTS = ['www.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(APP_FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la red, pero sin hacer esperar: si en NETWORK_TIMEOUT_MS no ha llegado (mala cobertura),
// se usa la copia guardada y la descarga sigue por detrás para que la próxima vez esté al día.
// Sin copia guardada, se espera a la red lo que haga falta.
async function networkFirst(request, event) {
  const cache = await caches.open(CACHE);
  const network = fetch(request).then(res => {
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  });
  if (event && event.waitUntil) event.waitUntil(network.catch(() => {}));
  const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT_MS, 'timeout'));
  try {
    const first = await Promise.race([network, timeout]);
    if (first !== 'timeout') return first;
  } catch (err) {
    // Sin red: se usa la copia.
  }
  let cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
  if (!cached && request.mode === 'navigate') cached = await cache.match('index.html');
  if (cached) return cached;
  return network;
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
  return res;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    // El propio service worker lo gestiona el navegador.
    if (url.pathname.endsWith('/sw.js')) return;
    event.respondWith(networkFirst(request, event));
  } else if (IMMUTABLE_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(request));
  }
  // El resto (Firebase, Google...) va directo a internet, sin tocarlo.
});

// Avisos que llegan desde internet (Firebase Cloud Messaging) aunque la app esté cerrada.
self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (e) {}
  const d = payload.data || payload.notification || payload || {};
  const title = d.title || 'Nuestra Cocina';
  const options = {
    body: d.body || '',
    tag: d.tag || undefined,
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    data: { url: d.url || './' }
  };
  event.waitUntil((async () => {
    // Con la app a la vista no se muestra el aviso del sistema: la app enseña su propio mensajito.
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const visible = all.filter(c => c.url.startsWith(self.registration.scope) && c.visibilityState === 'visible');
    if (visible.length) {
      visible.forEach(c => c.postMessage({ type: 'aviso', title, body: options.body, tag: d.tag || '', url: options.data.url }));
      return;
    }
    await self.registration.showNotification(title, options);
  })());
});

// Avisos: al pulsar uno, enfocar la app si ya está abierta (y llevarla al día o receta del aviso) o abrirla.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of all) {
      if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
        await client.focus();
        if (target !== self.registration.scope) client.postMessage({ type: 'abrir', url: target });
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
