/* Nuestra Cocina · avisos (Cloudflare Worker)
 *
 * POST /avisar  → un miembro de una casa avisa al resto de miembros (Firebase Cloud Messaging).
 * Cada minuto    → recordatorios de tareas con hora.
 * Cada día 8:00 UTC → aviso de platos que llevan 3 días en la nevera o 90 en el congelador,
 *                     y de lo de «En casa» que caduca hoy o mañana.
 *
 * Variables (wrangler.toml): FIREBASE_PROJECT_ID, FIREBASE_DB_URL, ALLOWED_ORIGINS
 * Secreto (panel de Cloudflare): FIREBASE_SERVICE_ACCOUNT = contenido del JSON de la cuenta de servicio.
 */

const GOOGLE_JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const SCOPES = [
  'https://www.googleapis.com/auth/firebase.database',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/firebase.messaging'
].join(' ');

// Cachés en memoria (duran mientras Cloudflare mantenga vivo el programa).
let jwksCache = { keys: null, until: 0 };
let accessCache = { token: null, until: 0 };
let signKeyCache = null;

// ---------- utilidades ----------
function b64urlToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function bytesToB64url(bytes) {
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function strToB64url(str) { return bytesToB64url(new TextEncoder().encode(str)); }

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

// ---------- verificar la sesión de Firebase del que llama ----------
async function getJwks() {
  if (jwksCache.keys && Date.now() < jwksCache.until) return jwksCache.keys;
  const res = await fetch(GOOGLE_JWKS);
  const body = await res.json();
  const maxAge = Number((res.headers.get('Cache-Control') || '').match(/max-age=(\d+)/)?.[1] || 3600);
  jwksCache = { keys: body.keys || [], until: Date.now() + maxAge * 1000 };
  return jwksCache.keys;
}

async function verifyIdToken(idToken, projectId) {
  const parts = (idToken || '').split('.');
  if (parts.length !== 3) throw new Error('token mal formado');
  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  if (header.alg !== 'RS256') throw new Error('algoritmo no válido');
  const jwk = (await getJwks()).find(k => k.kid === header.kid);
  if (!jwk) throw new Error('clave desconocida');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!ok) throw new Error('firma no válida');
  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) throw new Error('aud');
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error('iss');
  if (!(payload.exp > now)) throw new Error('caducado');
  if (payload.iat > now + 300) throw new Error('iat');
  if (!payload.sub) throw new Error('sin usuario');
  return payload.sub;
}

// ---------- acceso como administrador (cuenta de servicio) ----------
async function getSignKey(sa) {
  if (signKeyCache) return signKeyCache;
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  signKeyCache = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  return signKeyCache;
}

async function getAccessToken(env) {
  if (accessCache.token && Date.now() < accessCache.until) return accessCache.token;
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const now = Math.floor(Date.now() / 1000);
  const head = strToB64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = strToB64url(JSON.stringify({
    iss: sa.client_email, scope: SCOPES, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600
  }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', await getSignKey(sa), new TextEncoder().encode(`${head}.${claims}`));
  const assertion = `${head}.${claims}.${bytesToB64url(new Uint8Array(sig))}`;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${assertion}`
  });
  const body = await res.json();
  if (!body.access_token) throw new Error('No se pudo obtener acceso de Google: ' + JSON.stringify(body));
  accessCache = { token: body.access_token, until: Date.now() + (body.expires_in - 300) * 1000 };
  return accessCache.token;
}

async function db(env, path, method = 'GET', body) {
  const token = await getAccessToken(env);
  const res = await fetch(`${env.FIREBASE_DB_URL.replace(/\/+$/, '')}/${path}.json`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`DB ${method} ${path}: ${res.status}`);
  return res.json();
}

// ---------- envío de avisos ----------
async function sendToToken(env, token, msg) {
  const access = await getAccessToken(env);
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/messages:send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        token,
        data: msg,
        webpush: { headers: { Urgency: 'high', TTL: '86400' } }
      }
    })
  });
  if (res.ok) return 'ok';
  const text = await res.text();
  if (res.status === 404 || /UNREGISTERED|registration-token-not-registered|INVALID_ARGUMENT/.test(text)) return 'invalid';
  console.warn('FCM', res.status, text);
  return 'error';
}

// Manda un aviso a todos los móviles de los usuarios indicados. Borra los móviles que ya no existen.
async function sendToUsers(env, uids, msg) {
  let sent = 0;
  await Promise.all(uids.map(async (uid) => {
    const tokens = (await db(env, `usuarios/${uid}/tokens`)) || {};
    await Promise.all(Object.entries(tokens).map(async ([key, t]) => {
      if (!t || !t.token) return;
      const r = await sendToToken(env, t.token, msg);
      if (r === 'ok') sent++;
      else if (r === 'invalid') await db(env, `usuarios/${uid}/tokens/${key}`, 'DELETE').catch(() => {});
    }));
  }));
  return sent;
}

function cleanText(s, max) {
  return String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
}

// Como mucho NOTICE_LIMIT avisos por persona y minuto (para que nadie pueda mandar avisos sin parar).
// La cuenta se guarda en limites/{uid}; las reglas no dejan a nadie más leerla ni tocarla.
const NOTICE_LIMIT = 12;
async function withinNoticeLimit(env, uid) {
  const minute = minuteKey(new Date());
  const cur = (await db(env, `limites/${uid}`)) || {};
  const n = cur.minuto === minute ? Number(cur.n) || 0 : 0;
  if (n >= NOTICE_LIMIT) return false;
  await db(env, `limites/${uid}`, 'PUT', { minuto: minute, n: n + 1 });
  return true;
}

async function handleAvisar(request, env) {
  const auth = request.headers.get('Authorization') || '';
  let uid;
  try {
    uid = await verifyIdToken(auth.replace(/^Bearer\s+/i, ''), env.FIREBASE_PROJECT_ID);
  } catch (e) {
    return json({ error: 'Sesión no válida' }, 401);
  }
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'Petición no válida' }, 400); }
  const casa = cleanText(body.casa, 40);
  const text = cleanText(body.body, 300);
  const id = cleanText(body.id, 40);
  // A dónde lleva el aviso al pulsarlo (solo direcciones de la propia app: ./?dia=..., ./?receta=..., ./?ir=...).
  const url = /^\.\/(\?(dia=\d{4}-\d{2}-\d{2}|receta=[-\w%]{1,60}|ir=[a-z]{1,20}))?$/.test(body.url || '') ? body.url : './';
  if (!/^[-\w]{10,40}$/.test(casa) || !text) return json({ error: 'Faltan datos' }, 400);
  if (!(await withinNoticeLimit(env, uid))) return json({ error: 'Demasiados avisos seguidos' }, 429);

  const miembros = (await db(env, `hogares/${casa}/miembros`)) || {};
  if (!miembros[uid]) return json({ error: 'No eres miembro de esta casa' }, 403);
  const nombre = (await db(env, `hogares/${casa}/info/nombre`)) || 'Casa';

  const otros = Object.keys(miembros).filter(m => m !== uid);
  const sent = await sendToUsers(env, otros, {
    title: `Nuestra Cocina · ${cleanText(nombre, 60)}`,
    body: text,
    tag: id || `aviso-${Date.now()}`,
    url
  });
  return json({ enviados: sent });
}

// ---------- recordatorios de tareas (cada minuto) ----------
function minuteKey(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}${p(date.getUTCMonth() + 1)}${p(date.getUTCDate())}${p(date.getUTCHours())}${p(date.getUTCMinutes())}`;
}

async function runReminders(env) {
  const now = new Date();
  const nowKey = minuteKey(now);
  const staleKey = minuteKey(new Date(now.getTime() - 30 * 60000)); // más de 30 min de retraso: no se avisa
  const q = `orderBy=${encodeURIComponent('"$key"')}&endAt=${encodeURIComponent(`"${nowKey}"`)}&limitToFirst=10`;
  const token = await getAccessToken(env);
  const res = await fetch(`${env.FIREBASE_DB_URL.replace(/\/+$/, '')}/recordatorios.json?${q}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`recordatorios: ${res.status}`);
  const due = (await res.json()) || {};

  for (const [minuto, entries] of Object.entries(due)) {
    for (const [id, r] of Object.entries(entries || {})) {
      try {
        if (minuto >= staleKey && r && r.casa && r.fecha && r.tarea) {
          const task = await db(env, `hogares/${r.casa}/datos/calendar/${r.fecha}/tareas/${r.tarea}`);
          if (task && !task.done && task.avisar !== false && task.recordatorio === minuto) {
            const [miembros, nombre] = await Promise.all([
              db(env, `hogares/${r.casa}/miembros`),
              db(env, `hogares/${r.casa}/info/nombre`)
            ]);
            await sendToUsers(env, Object.keys(miembros || {}), {
              title: `⏰ Recordatorio · ${cleanText(nombre || 'Casa', 60)}`,
              body: `${cleanText(task.text, 200)}${task.time ? ' · ' + task.time : ''}`,
              tag: `rec-${r.tarea}`,
              url: `./?dia=${r.fecha}`
            });
          }
        }
      } catch (e) {
        console.error('Recordatorio', minuto, id, e);
      }
      await db(env, `recordatorios/${minuto}/${id}`, 'DELETE').catch(() => {});
    }
  }
}

// ---------- platos que llevan muchos días guardados (una vez al día) ----------
const FRIDGE_CRON = '0 8 * * *'; // 8:00 UTC = 9:00 en invierno y 10:00 en verano en España
const FRIDGE_WARN_DAYS = 3;   // igual que en la app
const FREEZER_WARN_DAYS = 90;

// Fecha de hoy en España (AAAA-MM-DD), que es la que usa la app para los platos.
function todayKeyMadrid() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  } catch (e) {
    return new Date().toISOString().slice(0, 10);
  }
}
function daysBetween(fromKey, toKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromKey || '')) return null;
  return Math.round((Date.parse(`${toKey}T00:00:00Z`) - Date.parse(`${fromKey}T00:00:00Z`)) / 86400000);
}

async function runFridgeCheck(env) {
  const today = todayKeyMadrid();
  const token = await getAccessToken(env);
  const res = await fetch(`${env.FIREBASE_DB_URL.replace(/\/+$/, '')}/hogares.json?shallow=true`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`hogares: ${res.status}`);
  const casas = Object.keys((await res.json()) || {});

  for (const casa of casas) {
    try {
      const [cooked, pantry] = await Promise.all([
        db(env, `hogares/${casa}/datos/inventory/cooked`).then(v => v || {}),
        db(env, `hogares/${casa}/datos/inventory/pantry`).then(v => v || {})
      ]);
      const fridge = [], freezer = [], expToday = [], expTomorrow = [];
      Object.values(cooked).forEach(c => {
        if (!c || !c.title) return;
        const days = daysBetween(c.date, today);
        if (c.location === 'Congelador') { if (days === FREEZER_WARN_DAYS) freezer.push(cleanText(c.title, 60)); }
        else if (days === FRIDGE_WARN_DAYS) fridge.push(cleanText(c.title, 60));
      });
      // Productos de «En casa» con fecha de caducidad: los que caducan hoy o mañana.
      Object.values(pantry).forEach(p => {
        if (!p || !p.name || !p.caduca) return;
        const left = daysBetween(today, p.caduca);
        if (left === 0) expToday.push(cleanText(p.name, 40));
        else if (left === 1) expTomorrow.push(cleanText(p.name, 40));
      });
      if (!fridge.length && !freezer.length && !expToday.length && !expTomorrow.length) continue;
      const [miembros, nombre] = await Promise.all([
        db(env, `hogares/${casa}/miembros`),
        db(env, `hogares/${casa}/info/nombre`)
      ]);
      const parts = [];
      if (fridge.length) parts.push(`${fridge.join(', ')}: ${fridge.length === 1 ? 'lleva' : 'llevan'} ${FRIDGE_WARN_DAYS} días en la nevera. Mejor comerlo hoy o congelarlo.`);
      if (freezer.length) parts.push(`${freezer.join(', ')}: ${freezer.length === 1 ? 'lleva' : 'llevan'} 3 meses en el congelador.`);
      if (expToday.length) parts.push(`Caduca hoy: ${expToday.join(', ')}.`);
      if (expTomorrow.length) parts.push(`Caduca mañana: ${expTomorrow.join(', ')}.`);
      await sendToUsers(env, Object.keys(miembros || {}), {
        title: `${fridge.length || freezer.length ? '🍲 Platos guardados' : '⏳ Caduca pronto'} · ${cleanText(nombre || 'Casa', 60)}`,
        body: cleanText(parts.join(' '), 300),
        tag: `nevera-${today}`,
        url: './?ir=inventario'
      });
    } catch (e) {
      console.error('Nevera', casa, e);
    }
  }
}

export default {
  async scheduled(event, env, ctx) {
    // Dos tareas programadas (wrangler.toml): cada minuto los recordatorios y una vez al día la nevera.
    if (event.cron === FRIDGE_CRON) ctx.waitUntil(runFridgeCheck(env));
    else ctx.waitUntil(runReminders(env));
  },

  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    try {
      if (request.method === 'POST' && url.pathname === '/avisar') {
        const res = await handleAvisar(request, env);
        Object.entries(cors).forEach(([k, v]) => res.headers.set(k, v));
        return res;
      }
      if (url.pathname === '/') return json({ ok: true, servicio: 'Nuestra Cocina · avisos' }, 200, cors);
      return json({ error: 'No encontrado' }, 404, cors);
    } catch (e) {
      console.error(e);
      return json({ error: 'Error interno' }, 500, cors);
    }
  }
};
