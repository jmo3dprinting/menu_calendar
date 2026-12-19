/* Nuestra Cocina · Nube: guardado, Firebase, inicio de sesión, casas e invitaciones, avisos con la app cerrada y recordatorios.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- PERSISTENCIA + FIREBASE ----------------
function saveLocal() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch (e) {} }
function saveCfg() { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }
function setSyncUI(status, text) {
  const dot = document.getElementById('syncDot');
  const lbl = document.getElementById('syncText');
  dot.className = 'dot' + (status === 'online' ? ' online' : status === 'error' ? ' error' : '');
  lbl.textContent = text;
}

// Firebase "oficial": los datos de conexión van en js/firebase-config.js.
const fb = (() => {
  const conf = window.NC_FIREBASE_CONFIG || {};
  if (typeof firebase === 'undefined' || !conf.apiKey || !conf.databaseURL) return null;
  try {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(conf);
    // App Check (opcional): solo si hay clave de reCAPTCHA en firebase-config.js.
    if (window.NC_APPCHECK_KEY && typeof firebase.appCheck === 'function') {
      try {
        const provider = firebase.appCheck.ReCaptchaV3Provider
          ? new firebase.appCheck.ReCaptchaV3Provider(window.NC_APPCHECK_KEY)
          : window.NC_APPCHECK_KEY;
        firebase.appCheck(app).activate(provider, true);
      } catch (e) {
        console.warn('App Check no se pudo activar', e);
      }
    }
    return { app, db: firebase.database(app), auth: firebase.auth(app), conf };
  } catch (e) {
    console.warn('Firebase no disponible', e);
    return null;
  }
})();

let cloudListener = null; // { ref, cb }
let connListener = null;
let isCloudOnline = false;

let currentUser = null;

function isFirebaseAvailable() { return Boolean(fb); }
function cloudDataPath() { return `hogares/${cfg.casaId}/datos`; }
function isCloudEnabled() { return Boolean(fb && currentUser && cfg.casaId); }
function cloudLabel() { return cfg.casaNombre || 'Casa'; }

function cloudRef(path = '') {
  return fb.db.ref(path ? `${cloudDataPath()}/${path}` : cloudDataPath());
}

// ---- Cambios pendientes de subir ----
// Cada cambio se apunta en el móvil hasta que la nube confirma que lo ha guardado.
// Si se cierra la app sin conexión, al volver a abrirla se suben antes de leer la nube,
// así no se pierde lo que se hizo sin cobertura (p. ej. marcar la compra en el súper).
const PENDING_KEY = 'nuestra_cocina_pending_v1';
let pendingOps = (() => {
  try { const v = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
})();
const inflightOps = new Set();

function savePending() {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify(pendingOps)); } catch (e) {}
}
function dropPending(k) {
  inflightOps.delete(k);
  pendingOps = pendingOps.filter(o => o.k !== k);
  savePending();
}
function clearPending() {
  pendingOps = [];
  inflightOps.clear();
  savePending();
}

function runCloudOp(op) {
  inflightOps.add(op.k);
  const ref = fb.db.ref(`hogares/${op.casa}/datos${op.path ? '/' + op.path : ''}`);
  let p;
  if (op.method === 'DELETE') p = ref.remove();
  else if (op.method === 'PATCH') p = ref.update(op.payload || {});
  else p = ref.set(op.payload === undefined ? null : op.payload);
  return p.then(() => dropPending(op.k)).catch(err => {
    dropPending(op.k); // un cambio rechazado no se reintenta
    console.warn('Error al sincronizar', op.path, err);
    toast('⚠️ La nube no aceptó el cambio');
    setSyncUI('error', 'Error al guardar');
  });
}

// Sube lo que quedó pendiente de esta casa (lo de otras casas se descarta).
function replayPendingOps() {
  if (!isCloudEnabled()) return;
  pendingOps = pendingOps.filter(o => o.casa === cfg.casaId);
  savePending();
  pendingOps.filter(o => !inflightOps.has(o.k)).forEach(runCloudOp);
}

// Escribe en la nube. Sin conexión, Firebase sube el cambio al volver internet y, si la app
// se cierra antes, se sube al abrirla de nuevo (ver «cambios pendientes»).
function cloudWrite(path, method, payload) {
  if (!isCloudEnabled()) return Promise.resolve();
  const op = { k: uid(), casa: cfg.casaId, path, method, payload: payload === undefined ? null : payload, t: Date.now() };
  pendingOps.push(op);
  savePending();
  return runCloudOp(op);
}

function stopCloud() {
  if (cloudListener) { cloudListener.ref.off('value', cloudListener.cb); cloudListener = null; }
  if (connListener) { connListener.ref.off('value', connListener.cb); connListener = null; }
}

function setOnlineUI() {
  if (!isCloudEnabled()) { setSyncUI('local', 'Modo local'); return; }
  if (isCloudOnline) setSyncUI('online', `En vivo · ${cloudLabel()}`);
  else setSyncUI('connecting', 'Sin conexión · se guardará al volver');
}

async function connectCloud(pushLocalIfEmpty = false) {
  stopCloud();
  if (!isCloudEnabled()) { setSyncUI('local', 'Modo local'); return; }
  setSyncUI('connecting', 'Conectando...');

  try {
    if (pushLocalIfEmpty) {
      const snap = await cloudRef().once('value');
      if (!snap.exists()) await cloudRef().set(data);
    }
  } catch (err) {
    setSyncUI('error', 'Sin permiso');
    toast('La nube rechazó el acceso.');
    return;
  }

  // Primero se suben los cambios hechos sin conexión; Firebase los aplica encima de lo que llegue de la nube.
  replayPendingOps();

  const connRef = fb.db.ref('.info/connected');
  const connCb = (snap) => {
    isCloudOnline = snap.val() === true;
    setOnlineUI();
    if (isCloudOnline && pendingOps.length) setSyncUI('connecting', `Subiendo ${pendingOps.length} cambio${pendingOps.length === 1 ? '' : 's'}...`);
  };
  connRef.on('value', connCb);
  connListener = { ref: connRef, cb: connCb };

  let first = true;
  const ref = cloudRef();
  const cb = (snap) => {
    const val = snap.val();
    if (val) {
      data = val;
      ensureStructure();
      saveLocal();
      processIncomingNotifications(!first);
      renderAll();
    }
    first = false;
    setOnlineUI();
  };
  ref.on('value', cb, (err) => {
    console.warn('Lectura de la nube cancelada', err);
    setSyncUI('error', 'Sin permiso');
    onHouseAccessLost();
  });
  cloudListener = { ref, cb };
}

// ---------------- INICIO DE SESIÓN (GOOGLE) ----------------
const welcomeEl = document.getElementById('welcomeScreen');
const welcomeErrorEl = document.getElementById('welcomeError');

function emptyData() {
  return { calendar: {}, shopping: {}, recipes: {}, inventory: { cooked: {}, pantry: {}, cookable: {} }, notifications: {} };
}

function showWelcome(show) {
  welcomeEl.hidden = !show;
  if (show) welcomeErrorEl.hidden = true;
}

function firstName(displayName) {
  return (displayName || '').trim().split(/\s+/)[0] || 'Yo';
}

function authErrorText(err) {
  const code = (err && err.code) || '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
  if (code === 'auth/network-request-failed') return 'No hay conexión a internet. Inténtalo de nuevo.';
  if (code === 'auth/unauthorized-domain') return 'Esta dirección no está autorizada en Firebase (Authentication → Dominios autorizados).';
  if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found' ||
      /CONFIGURATION_NOT_FOUND/.test((err && err.message) || '')) {
    return 'El inicio de sesión con Google no está activado en Firebase (Authentication → Sign-in method).';
  }
  return 'No se pudo entrar con Google. Inténtalo de nuevo.';
}

async function signInWithGoogle() {
  if (!fb) { toast('La nube no está disponible ahora'); return; }
  welcomeErrorEl.hidden = true;
  const provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await fb.auth.signInWithPopup(provider);
  } catch (err) {
    if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
      try { await fb.auth.signInWithRedirect(provider); return; } catch (e) { err = e; }
    }
    console.warn('No se pudo entrar con Google', err && err.code, err);
    const msg = authErrorText(err);
    if (msg) {
      welcomeErrorEl.textContent = msg;
      welcomeErrorEl.hidden = welcomeEl.hidden;
      if (welcomeEl.hidden) toast(msg, 4000);
    }
  }
}

async function signOut() {
  if (!fb) return;
  if (!confirm('¿Cerrar sesión en este móvil? Los datos de la casa se quitarán de este móvil (siguen en la nube).')) return;
  stopCloud();
  try { await onBeforeSignOut(); } catch (e) {}
  await fb.auth.signOut();
}

// Antes de cerrar sesión: este móvil deja de recibir avisos de esa cuenta.
async function onBeforeSignOut() {
  if (cfg.pushOn) await disablePush();
}

function onSignedIn(user) {
  currentUser = user;
  cfg.localOnly = false;
  if (!cfg.userName || cfg.userName === 'Yo') cfg.userName = firstName(user.displayName);
  saveCfg();
  showWelcome(false);
  renderAll();
  startHouses();
  refreshPushOnSignIn();
}

function onSignedOut(wasSignedIn) {
  currentUser = null;
  stopCloud();
  if (wasSignedIn) {
    // Al cerrar sesión no se dejan los datos de la familia en el móvil.
    cfg.casaId = '';
    cfg.casaNombre = '';
    cfg.userName = 'Yo';
    cfg.localOnly = false;
    saveCfg();
    data = emptyData();
    saveLocal();
    clearPending();
    notifMeta = { readIds: {}, alertedIds: {}, dismissedIds: {} };
    saveNotifMeta();
    shopHist = {};
    try { localStorage.removeItem(SHOP_HIST_KEY); } catch (e) {}
    renderAll();
  }
  setSyncUI('local', 'Modo local');
  showWelcome(!cfg.localOnly);
}

function setupAuth() {
  document.getElementById('welcomeLogo').innerHTML = APP_LOGO_SVG;
  document.getElementById('btnGoogleSignIn').onclick = signInWithGoogle;
  document.getElementById('btnUseLocal').onclick = () => {
    cfg.localOnly = true;
    saveCfg();
    showWelcome(false);
  };

  if (!fb) {
    // Sin Firebase (sin internet la primera vez o sin configurar): solo modo local.
    setSyncUI('local', 'Modo local');
    return;
  }
  fb.auth.getRedirectResult().catch(err => {
    const msg = authErrorText(err);
    if (msg) { showWelcome(true); welcomeErrorEl.textContent = msg; welcomeErrorEl.hidden = false; }
  });
  fb.auth.onAuthStateChanged(user => {
    if (user) onSignedIn(user);
    else onSignedOut(Boolean(currentUser));
  });
}

// ---------------- CASAS, MIEMBROS E INVITACIONES ----------------
const INVITE_DAYS = 7;

function parseInviteParam(value) {
  const m = String(value || '').trim().match(/^([-\w]{10,40})\.([A-Za-z0-9]{16,40})$/);
  return m ? { casa: m[1], codigo: m[2] } : null;
}

function parseInviteFromText(text) {
  const t = String(text || '').trim();
  try {
    const u = new URL(t);
    return parseInviteParam(u.searchParams.get('unirse'));
  } catch (e) {
    return parseInviteParam(t);
  }
}

function randomCode(len = 20) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => chars[b % chars.length]).join('');
}

function houseRef(casaId, sub = '') {
  return fb.db.ref(`hogares/${casaId}${sub ? '/' + sub : ''}`);
}
function myHousesRef(casaId = '') {
  return fb.db.ref(`usuarios/${currentUser.uid}/hogares${casaId ? '/' + casaId : ''}`);
}

function hasMeaningfulLocalData() {
  return ['calendar', 'shopping', 'recipes'].some(k => Object.keys(data[k] || {}).length > 0)
    || Object.values(data.inventory || {}).some(v => Object.keys(v || {}).length > 0);
}

function myMemberRecord(rol, extra = {}) {
  const rec = {
    nombre: (cfg.userName || firstName(currentUser.displayName) || 'Yo').slice(0, 80),
    rol,
    desde: firebase.database.ServerValue.TIMESTAMP,
    ...extra
  };
  if (currentUser.photoURL) rec.foto = currentUser.photoURL.slice(0, 600);
  return rec;
}

async function loadMyHouses() {
  const snap = await myHousesRef().once('value');
  return snap.val() || {};
}

async function startHouses() {
  if (!currentUser) return;
  if (cfg.pendingInvite) {
    const inv = cfg.pendingInvite;
    cfg.pendingInvite = null;
    saveCfg();
    document.getElementById('welcomeSub').textContent = 'El menú, la compra y las tareas de casa, compartidos con tu familia.';
    await joinHouse(inv);
    return;
  }
  let houses = {};
  try {
    houses = await loadMyHouses();
  } catch (e) {
    // Sin conexión: si ya había casa, se sigue con ella (Firebase sincroniza al volver).
    if (cfg.casaId) { connectCloud(false); return; }
  }
  if (cfg.casaId && houses[cfg.casaId]) {
    activateHouse(cfg.casaId, houses[cfg.casaId].nombre, false);
    return;
  }
  const ids = Object.keys(houses);
  if (ids.length) {
    activateHouse(ids[0], houses[ids[0]].nombre, true);
    return;
  }
  cfg.casaId = '';
  saveCfg();
  setOnlineUI();
  openHouseChooser();
}

function activateHouse(casaId, nombre, isSwitch) {
  if (isSwitch || cfg.casaId !== casaId) {
    data = emptyData();
    saveLocal();
    notifMeta = { readIds: {}, alertedIds: {}, dismissedIds: {} };
    saveNotifMeta();
  }
  cfg.casaId = casaId;
  cfg.casaNombre = nombre || 'Casa';
  saveCfg();
  renderAll();
  connectCloud(false);
  // Nombre actualizado de la casa
  houseRef(casaId, 'info/nombre').once('value').then(s => {
    if (s.val() && s.val() !== cfg.casaNombre && cfg.casaId === casaId) {
      cfg.casaNombre = s.val();
      saveCfg();
      setOnlineUI();
      myHousesRef(casaId).update({ nombre: s.val() }).catch(() => {});
    }
  }).catch(() => {});
}

async function createHouse(nombre, uploadLocal) {
  const casaId = fb.db.ref('hogares').push().key;
  const datos = uploadLocal ? JSON.parse(JSON.stringify(data)) : emptyData();
  try {
    await houseRef(casaId, `miembros/${currentUser.uid}`).set(myMemberRecord('admin'));
    await houseRef(casaId, 'info').set({ nombre, creadoPor: currentUser.uid, creadoEn: firebase.database.ServerValue.TIMESTAMP });
    await houseRef(casaId, 'datos').set(datos);
    await myHousesRef(casaId).set({ nombre });
  } catch (err) {
    console.warn('No se pudo crear la casa', err);
    toast('⚠️ No se pudo crear la casa. ¿Hay internet?', 4000);
    return false;
  }
  data = datos;
  ensureStructure();
  cfg.casaId = casaId;
  cfg.casaNombre = nombre;
  saveCfg();
  saveLocal();
  renderAll();
  connectCloud(false);
  toast(`🏠 Casa "${nombre}" creada`);
  return true;
}

async function joinHouse({ casa, codigo }) {
  const memberRef = houseRef(casa, `miembros/${currentUser.uid}`);
  let alreadyMember = false;
  try { alreadyMember = (await memberRef.once('value')).exists(); } catch (e) { /* no es miembro: no puede leer */ }
  if (!alreadyMember) {
    try {
      await memberRef.set(myMemberRecord('miembro', { invitacion: codigo }));
    } catch (err) {
      console.warn('Invitación rechazada', err);
      toast('⚠️ El enlace de invitación ha caducado o no es válido. Pide uno nuevo.', 5000);
      startHouses();
      return false;
    }
  }
  let nombre = 'Casa';
  try { nombre = (await houseRef(casa, 'info/nombre').once('value')).val() || 'Casa'; } catch (e) {}
  try { await myHousesRef(casa).set({ nombre }); } catch (e) {}
  activateHouse(casa, nombre, true);
  toast(alreadyMember ? `🏠 Ya eras de "${nombre}"` : `🏠 Te has unido a "${nombre}"`, 3500);
  return true;
}

async function createInvite() {
  const codigo = randomCode(20);
  const caduca = Date.now() + INVITE_DAYS * 86400000;
  await houseRef(cfg.casaId, `invitaciones/${codigo}`).set({ caduca, creadoPor: currentUser.uid });
  return `${location.origin}${location.pathname}?unirse=${cfg.casaId}.${codigo}`;
}

// Qué pasa si salgo de una casa: si soy la última persona, se borra la casa entera;
// si soy el único admin, el rol pasa al miembro más antiguo para que la casa no se quede sin admin.
async function getLeavePlan(casaId) {
  const members = (await houseRef(casaId, 'miembros').once('value')).val() || {};
  const me = members[currentUser.uid] || {};
  const others = Object.entries(members).filter(([u]) => u !== currentUser.uid)
    .sort((a, b) => (a[1].desde || 0) - (b[1].desde || 0));
  const otherAdmins = others.filter(([, m]) => m.rol === 'admin');
  return {
    isLast: others.length === 0,
    heir: (me.rol === 'admin' && others.length && !otherAdmins.length) ? { uid: others[0][0], nombre: others[0][1].nombre } : null
  };
}

// Borra todo lo de una casa en la nube (datos, invitaciones, nombre y mi ficha de miembro).
async function deleteHouseCompletely(casaId) {
  const invites = (await houseRef(casaId, 'invitaciones').once('value')).val() || {};
  const updates = { [`hogares/${casaId}/datos`]: null };
  Object.keys(invites).forEach(c => { updates[`hogares/${casaId}/invitaciones/${c}`] = null; });
  try {
    await fb.db.ref().update({ ...updates, [`hogares/${casaId}/info`]: null });
  } catch (e) {
    await fb.db.ref().update(updates); // sin ser admin no se puede borrar el nombre: se borra lo demás
  }
  await houseRef(casaId, `miembros/${currentUser.uid}`).remove();
}

// Sale de una casa en la nube según el plan. Lanza un error si algo falla.
async function leaveHouseCloud(casaId, plan) {
  if (plan.isLast) {
    await deleteHouseCompletely(casaId);
  } else {
    if (plan.heir) await houseRef(casaId, `miembros/${plan.heir.uid}/rol`).set('admin');
    await houseRef(casaId, `miembros/${currentUser.uid}`).remove();
  }
  await myHousesRef(casaId).remove();
}

async function confirmAndLeaveHouse() {
  let plan;
  try { plan = await getLeavePlan(cfg.casaId); }
  catch (e) { toast('⚠️ No se pudo comprobar la casa. ¿Hay internet?'); return; }
  const nombre = cfg.casaNombre || 'la casa';
  const msg = plan.isLast
    ? `Eres la última persona de "${nombre}". Si sales, se borrarán para siempre todos sus datos (calendario, compra, recetas...). ¿Salir y borrar la casa?`
    : `¿Salir de "${nombre}"? Dejarás de ver sus datos en este móvil. Para volver necesitarás una invitación nueva.` +
      (plan.heir ? `\n\n${plan.heir.nombre} pasará a ser admin de la casa.` : '');
  if (!confirm(msg)) return;
  closeModal();
  await leaveHouse(plan);
}

async function leaveHouse(plan) {
  const casaId = cfg.casaId;
  const nombre = cfg.casaNombre;
  stopCloud();
  try {
    await leaveHouseCloud(casaId, plan || await getLeavePlan(casaId));
  } catch (err) {
    console.warn('No se pudo salir de la casa', err);
    toast('⚠️ No se pudo salir de la casa. ¿Hay internet?');
    connectCloud(false);
    return;
  }
  cfg.casaId = '';
  cfg.casaNombre = '';
  saveCfg();
  data = emptyData();
  saveLocal();
  renderAll();
  toast(`Has salido de "${nombre}"`);
  startHouses();
}

// Si la nube deja de dar acceso (p. ej. te han quitado de la casa).
function onHouseAccessLost() {
  const casaId = cfg.casaId;
  if (!casaId || !currentUser) return;
  stopCloud();
  myHousesRef(casaId).remove().catch(() => {});
  toast(`Ya no tienes acceso a "${cfg.casaNombre || 'la casa'}"`, 4000);
  cfg.casaId = '';
  cfg.casaNombre = '';
  saveCfg();
  data = emptyData();
  saveLocal();
  renderAll();
  startHouses();
}

function openHouseChooser(skipHistory = false) {
  const canUpload = hasMeaningfulLocalData();
  openModal(`
    <div class="modal-head">
      <h2>🏠 Tu casa</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p class="settings-hint" style="margin-top:0;">Todo lo que guardes en una casa lo ven solo sus miembros.</p>
    <form id="houseCreateForm">
      <h3 style="margin:10px 0 6px; font-size:0.95rem;">Crear una casa nueva</h3>
      <input type="text" id="houseName" maxlength="60" required placeholder="Ej. Casa García" />
      ${canUpload ? `
        <label class="switch-row" style="margin-top:10px; font-weight:600;">
          <span style="font-size:0.85rem;">Subir lo que ya hay en este móvil (recetas, calendario, compra...)</span>
          <input type="checkbox" id="houseUpload" checked />
        </label>` : ''}
      <button type="submit" class="btn btn-primary btn-block" style="margin-top:10px;">Crear casa</button>
    </form>
    <div class="settings-section">
      <h3>Unirme a una casa</h3>
      <p class="settings-hint" style="margin-top:0;">Abre el enlace de invitación que te han mandado, o pégalo aquí:</p>
      <form id="houseJoinForm" class="row-gap" style="margin-top:6px;">
        <input type="text" id="houseInviteText" placeholder="Pega aquí el enlace" required />
        <button type="submit" class="btn btn-soft btn-sm" style="white-space:nowrap;">Unirme</button>
      </form>
    </div>
  `, { skipHistory, onRestore: () => openHouseChooser(true) });

  document.getElementById('houseCreateForm').onsubmit = async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('houseName').value.trim().slice(0, 60);
    if (!nombre) return;
    const upload = Boolean(document.getElementById('houseUpload')?.checked);
    e.submitter && (e.submitter.disabled = true);
    if (await createHouse(nombre, upload)) closeModal();
    else if (e.submitter) e.submitter.disabled = false;
  };
  document.getElementById('houseJoinForm').onsubmit = async (e) => {
    e.preventDefault();
    const inv = parseInviteFromText(document.getElementById('houseInviteText').value);
    if (!inv) { toast('Ese enlace no parece una invitación de Nuestra Cocina'); return; }
    closeModal();
    await joinHouse(inv);
  };
}

// ---------------- AVISOS CON LA APP CERRADA (FCM + CLOUDFLARE) ----------------
const messaging = (() => {
  try {
    if (!fb || !firebase.messaging || !firebase.messaging.isSupported()) return null;
    return firebase.messaging(fb.app);
  } catch (e) { return null; }
})();

function isPushAvailable() {
  return Boolean(messaging && window.NC_VAPID_KEY && window.NC_AVISOS_URL && 'serviceWorker' in navigator);
}

async function tokenKey(token) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(buf)).slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Guarda en la nube el "token" de este móvil para que el programa de avisos sepa a dónde mandar.
async function registerPushToken() {
  if (!isPushAvailable() || !currentUser) return false;
  const reg = await navigator.serviceWorker.ready;
  const token = await messaging.getToken({ vapidKey: window.NC_VAPID_KEY, serviceWorkerRegistration: reg });
  if (!token) return false;
  const key = await tokenKey(token);
  if (cfg.pushKey && cfg.pushKey !== key) {
    fb.db.ref(`usuarios/${currentUser.uid}/tokens/${cfg.pushKey}`).remove().catch(() => {});
  }
  await fb.db.ref(`usuarios/${currentUser.uid}/tokens/${key}`).set({
    token,
    actualizado: firebase.database.ServerValue.TIMESTAMP,
    dispositivo: navigator.userAgent.slice(0, 120)
  });
  cfg.pushKey = key;
  cfg.pushOn = true;
  saveCfg();
  return true;
}

async function enablePush() {
  if (!isPushAvailable()) { toast('Los avisos no están disponibles en este navegador'); return false; }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    toast('Sin permiso de avisos. Actívalo en los ajustes del móvil.', 4000);
    return false;
  }
  try {
    await registerPushToken();
    toast('🔔 Avisos activados en este móvil');
    return true;
  } catch (e) {
    console.warn('No se pudieron activar los avisos', e);
    toast('⚠️ No se pudieron activar los avisos. ¿Hay internet?');
    return false;
  }
}

async function disablePush() {
  const key = cfg.pushKey;
  cfg.pushOn = false;
  cfg.pushKey = '';
  saveCfg();
  if (currentUser && key) await fb.db.ref(`usuarios/${currentUser.uid}/tokens/${key}`).remove().catch(() => {});
  if (messaging) await messaging.deleteToken().catch(() => {});
}

// Al entrar: si este móvil tenía los avisos activados, se renueva su token (caducan con el tiempo).
function refreshPushOnSignIn() {
  if (cfg.pushOn && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    registerPushToken().catch(() => {});
  }
}

// Pide al programa de avisos que avise al resto de la casa.
async function notifyFamily(id, notif) {
  if (!isCloudEnabled() || !window.NC_AVISOS_URL) return;
  try {
    const parts = formatNotifParts(notif, { neutral: true });
    const idToken = await currentUser.getIdToken();
    await fetch(`${window.NC_AVISOS_URL.replace(/\/+$/, '')}/avisar`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ casa: cfg.casaId, id, body: `${parts.icon} ${parts.text}`, url: targetUrl(notifTarget(notif)) })
    });
  } catch (e) {
    console.warn('No se pudo avisar a la familia', e);
  }
}

// ---------------- RECORDATORIOS DE TAREAS A SU HORA ----------------
// Cada tarea con hora se apunta en recordatorios/{minuto UTC AAAAMMDDHHmm}/{casa}_{tarea}.
// El programa de Cloudflare mira cada minuto qué toca y avisa a todos los móviles de la casa.
function utcMinuteKey(dateKey, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || '') || !/^\d{2}:\d{2}$/.test(time || '')) return '';
  const [y, mo, d] = dateKey.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const dt = new Date(y, mo - 1, d, h, mi, 0, 0); // hora local del móvil
  const p = (n) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}${p(dt.getUTCMonth() + 1)}${p(dt.getUTCDate())}${p(dt.getUTCHours())}${p(dt.getUTCMinutes())}`;
}
function nowMinuteKey() {
  const dt = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}${p(dt.getUTCMonth() + 1)}${p(dt.getUTCDate())}${p(dt.getUTCHours())}${p(dt.getUTCMinutes())}`;
}

function reminderRef(minuteKey, taskId) {
  return fb.db.ref(`recordatorios/${minuteKey}/${cfg.casaId}_${taskId}`);
}

// Pone, mueve o quita el recordatorio de una tarea según su hora y estado.
// opts.skipTaskWrite: no guarda la tarea en la nube (quien llama la guarda entera justo después).
function syncTaskReminder(dateKey, taskId, task, opts = {}) {
  if (!isCloudEnabled() || !task) return;
  const wanted = (task.time && task.avisar !== false && !task.done) ? utcMinuteKey(dateKey, task.time) : '';
  const desired = wanted && wanted >= nowMinuteKey() ? wanted : '';
  const current = task.recordatorio || '';
  if (current === desired && (!desired || task.recordatorioFecha === dateKey)) return;
  if (current) reminderRef(current, taskId).remove().catch(() => {});
  if (desired) {
    reminderRef(desired, taskId).set({ casa: cfg.casaId, fecha: dateKey, tarea: taskId }).catch(err => console.warn('Recordatorio no guardado', err));
  }
  task.recordatorio = desired || null;
  task.recordatorioFecha = desired ? dateKey : null;
  saveLocal();
  if (opts.skipTaskWrite) return;
  cloudWrite(`calendar/${dateKey}/tareas/${taskId}`, 'PATCH', { recordatorio: task.recordatorio, recordatorioFecha: task.recordatorioFecha });
}

function removeTaskReminder(taskId, task) {
  if (!isCloudEnabled() || !task || !task.recordatorio) return;
  reminderRef(task.recordatorio, taskId).remove().catch(() => {});
}

function initData() {
  const params = new URLSearchParams(location.search);
  const savedCfg = localStorage.getItem(CFG_KEY);
  if (savedCfg) { try { cfg = Object.assign(cfg, JSON.parse(savedCfg)); } catch (e) {} }
  // Enlace de invitación: ?unirse=<casa>.<código>. Se guarda hasta haber iniciado sesión.
  const invite = parseInviteParam(params.get('unirse'));
  if (invite) {
    cfg.pendingInvite = invite;
    cfg.localOnly = false;
    saveCfg();
    history.replaceState({}, '', location.pathname);
  } else if (params.get('casa') || params.get('db')) {
    history.replaceState({}, '', location.pathname);
  }
  // Abierta desde un aviso: ?dia=AAAA-MM-DD, ?receta=<id> o ?ir=inventario
  startTarget = targetFromParams(params);
  if (startTarget) history.replaceState({}, '', location.pathname);
  if (cfg.pendingInvite) {
    document.getElementById('welcomeSub').textContent = '🏠 Te han invitado a una casa. Entra con tu cuenta de Google para unirte.';
  }

  const saved = localStorage.getItem(LOCAL_KEY);
  if (saved) {
    try { data = JSON.parse(saved); } catch (e) {}
  } else {
    const r1 = uid(), r2 = uid();
    data.recipes[r1] = {
      title: 'Lentejas de la abuela',
      tags: ['Plato principal', 'Plato de cuchara / Guiso', 'Legumbres', 'Tradicional / De la abuela', 'Mediterránea / Española', 'De táper / Para llevar'],
      time: '45 min',
      image: '',
      ingredients: [
        { qty: '300', unit: 'g', name: 'lentejas pardinas' },
        { qty: '1', unit: 'ud', name: 'zanahoria' },
        { qty: '1', unit: 'ud', name: 'patata' },
        { qty: '1', unit: 'ud', name: 'cebolla' },
        { qty: '1', unit: 'cucharadita', name: 'pimentón' }
      ],
      steps: '1. Sofríe la cebolla y zanahoria.\n2. Añade pimentón, lentejas y patata.\n3. Cubre con agua y cuece 40 minutos.',
      author: 'Casa'
    };
    data.recipes[r2] = {
      title: 'Tostadas de aguacate y huevo',
      tags: ['Bocadillo / Sándwich / Tosta', 'Mediterránea / Española'],
      time: '10 min',
      image: '',
      ingredients: [
        { qty: '2', unit: 'rebanada', name: 'pan' },
        { qty: '1/2', unit: 'ud', name: 'aguacate' },
        { qty: '2', unit: 'ud', name: 'huevos' },
        { qty: '', unit: 'al gusto', name: 'sal y pimienta' }
      ],
      steps: '1. Tuesta el pan.\n2. Unta el aguacate machacado.\n3. Pon encima el huevo a la plancha.',
      author: 'Casa'
    };
    const todayKey = toDateKey(new Date());
    data.calendar[todayKey] = {
      desayuno: { [uid()]: { title: 'Tostadas de aguacate y huevo', recipeId: r2, author: 'Casa' } },
      comida: { [uid()]: { title: 'Lentejas de la abuela', recipeId: r1, author: 'Casa' } },
      tareas: { [uid()]: { text: 'Poner garbanzos en remojo para mañana', time: '21:30', done: false, author: 'Casa' } }
    };
    data.shopping[uid()] = { text: 'Leche entera', qty: '6 bricks', cat: '🥛 Lácteos y Nevera', done: false, author: 'Casa' };
    data.shopping[uid()] = { text: 'Tomates maduros', qty: '1 kg', cat: '🥦 Fruta y Verdura', done: false, author: 'Casa' };
    data.inventory.cooked[uid()] = { title: 'Crema de calabacín', portions: 2, location: 'Nevera', date: todayKey, recipeId: '', author: 'Casa' };
    data.inventory.pantry[uid()] = { name: 'Huevos', author: 'Casa' };
    data.inventory.pantry[uid()] = { name: 'Patata', author: 'Casa' };
    data.inventory.pantry[uid()] = { name: 'Lentejas', author: 'Casa' };
    saveLocal();
  }
  ensureStructure();
}

