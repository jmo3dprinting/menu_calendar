/* Nuestra Cocina · Ajustes de la familia, borrar la cuenta, copia de seguridad y preferencias de pantalla.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- AJUSTES DE FAMILIA Y SINCRONIZACIÓN ----------------
function avatarHtml(name, photo) {
  if (photo) return `<img class="account-avatar" src="${esc(photo)}" alt="" referrerpolicy="no-referrer" />`;
  return `<div class="account-avatar">${esc((name || '?').charAt(0).toUpperCase())}</div>`;
}

function accountBoxHtml() {
  if (currentUser) {
    return `
      <div class="account-box">
        ${avatarHtml(currentUser.displayName, currentUser.photoURL)}
        <div class="account-info">
          <div class="account-name">${esc(currentUser.displayName || 'Sin nombre')}</div>
          <div class="account-email">${esc(currentUser.email || '')}</div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btnSignOut">Cerrar sesión</button>
      </div>`;
  }
  if (!isFirebaseAvailable()) return '';
  return `
    <div class="account-box">
      <div class="account-info">
        <div class="account-name">Sin cuenta</div>
        <div class="account-email">Los datos solo están en este móvil.</div>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="btnSettingsSignIn">Entrar con Google</button>
    </div>`;
}

function bindAccountBox() {
  const out = document.getElementById('btnSignOut');
  if (out) out.onclick = async () => { closeModal(); await signOut(); };
  const inn = document.getElementById('btnSettingsSignIn');
  if (inn) inn.onclick = async () => { closeModal(); await signInWithGoogle(); };
}

function openSettingsModal(skipHistory = false) {
  const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
  const inHouse = Boolean(currentUser && cfg.casaId);

  openModal(`
    <div class="modal-head">
      <h2>⚙️ Familia</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    ${accountBoxHtml()}

    <form id="cfgForm">
      <label style="margin-top:0;">Tu nombre (aparecerá en lo que añadas)</label>
      <div class="row-gap">
        <input type="text" id="cfgName" value="${esc(cfg.userName)}" maxlength="40" required placeholder="Ej. Laura" />
        <button type="submit" class="btn btn-soft btn-sm" style="white-space:nowrap;">Guardar</button>
      </div>
    </form>

    ${isFirebaseAvailable() ? '' : `
      <div class="settings-hint">☁️ La nube no está disponible ahora (sin internet o sin configurar). La app funciona en este móvil.</div>`}

    ${currentUser ? `
      <div class="settings-section">
        <h3>🏠 ${inHouse ? esc(cfg.casaNombre || 'Casa') : 'Sin casa'}</h3>
        ${inHouse ? `
          <div id="houseMembers"><div class="settings-hint">Cargando miembros...</div></div>
          <button type="button" class="btn btn-primary btn-block" id="btnInvite" style="margin-top:10px;">📲 Invitar a la familia</button>
          <div class="settings-hint">El enlace sirve para varias personas durante ${INVITE_DAYS} días. Puedes anularlo antes.</div>
          <div id="houseInvites"></div>
          <div id="houseSwitch"></div>
          <div class="row-gap" style="margin-top:12px; flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="btnOtherHouse">➕ Otra casa</button>
            <button type="button" class="btn btn-danger btn-sm" id="btnLeaveHouse">Salir de esta casa</button>
          </div>
        ` : `
          <button type="button" class="btn btn-primary btn-block" id="btnOtherHouse">Crear o unirme a una casa</button>
        `}
      </div>
    ` : ''}

    ${inHouse && isPushAvailable() ? `
      <div class="settings-section">
        <label class="switch-row" style="margin:0;">
          <span><strong>🔔 Avisos en este móvil</strong><br><span class="settings-hint">Aunque la app esté cerrada: cambios de la familia y recordatorios de tareas.</span></span>
          <input type="checkbox" id="cfgPush" ${cfg.pushOn && perm === 'granted' ? 'checked' : ''} />
        </label>
        ${perm === 'denied' ? '<div class="settings-hint">Los avisos están bloqueados en los ajustes del navegador o del móvil para esta app.</div>' : ''}
      </div>
    ` : perm === 'default' ? `
      <div class="settings-section">
        <button type="button" class="btn btn-soft btn-block" id="btnCfgNotif">🔔 Activar notificaciones del navegador</button>
      </div>
    ` : ''}

    <div class="settings-section">
      <h3>💾 Copia de seguridad</h3>
      <div class="settings-hint" style="margin-top:0;">Guarda en un archivo todo lo de ${inHouse ? 'la casa' : 'este móvil'} (calendario, compra, recetas con fotos e inventario) y recupéralo si algo sale mal.</div>
      <div class="row-gap" style="margin-top:10px; flex-wrap:wrap;">
        <button type="button" class="btn btn-soft btn-sm" id="btnBackupExport">⬇️ Descargar copia</button>
        <button type="button" class="btn btn-ghost btn-sm" id="btnBackupImport">⬆️ Recuperar copia</button>
        <input type="file" id="backupFile" accept="application/json,.json" hidden />
      </div>
      <div class="settings-hint">${cfg.lastBackup ? `Última copia desde este móvil: ${esc(ageText(daysSince(toDateKey(new Date(cfg.lastBackup)))))}.` : 'Aún no has descargado ninguna copia desde este móvil.'}</div>
    </div>

    <div class="settings-section">
      <h3>👥 Comensales</h3>
      <label style="margin-top:0;">Normalmente coméis (para calcular la compra del menú)</label>
      <input type="number" id="cfgDiners" min="1" max="30" inputmode="numeric" value="${cfg.comensales ? esc(cfg.comensales) : ''}" placeholder="Ej. 4" />
      <div class="settings-hint">Se guarda en este móvil. En cada comida se puede poner otro número. Solo cuenta en las recetas que dicen para cuántas raciones son.</div>
    </div>

    <div class="settings-section" id="cfgDisplaySection">
      <h3>👓 Pantalla</h3>
      <label style="margin-top:0;">Tamaño de letra</label>
      <select id="cfgTextSize">
        <option value="normal" ${(cfg.textSize || 'normal') === 'normal' ? 'selected' : ''}>Normal</option>
        <option value="grande" ${cfg.textSize === 'grande' ? 'selected' : ''}>Grande</option>
        <option value="muy-grande" ${cfg.textSize === 'muy-grande' ? 'selected' : ''}>Muy grande</option>
      </select>
      <div class="settings-hint">También puedes ampliar con dos dedos.</div>
      <label>Aspecto</label>
      <select id="cfgTheme">
        <option value="auto" ${(cfg.theme || 'auto') === 'auto' ? 'selected' : ''}>Automático (como el móvil)</option>
        <option value="light" ${cfg.theme === 'light' ? 'selected' : ''}>Claro</option>
        <option value="dark" ${cfg.theme === 'dark' ? 'selected' : ''}>Oscuro</option>
      </select>
    </div>

    ${currentUser ? `
      <div class="settings-section">
        <h3>🗑️ Borrar cuenta</h3>
        <div class="settings-hint" style="margin-top:0;">Borra tu cuenta de Nuestra Cocina y tus datos. En las casas compartidas se borra tu ficha; las casas en las que eres la última persona se borran enteras.</div>
        <button type="button" class="btn btn-danger btn-sm" id="btnDeleteAccount" style="margin-top:10px;">Borrar mi cuenta y mis datos</button>
      </div>
    ` : ''}

    <div class="settings-links">
      <a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a> ·
      <a href="borrar-cuenta.html" target="_blank" rel="noopener">Cómo borrar tu cuenta</a>
    </div>
  `, {
    skipHistory,
    onRestore: () => openSettingsModal(true)
  });

  bindAccountBox();

  document.getElementById('cfgDiners').onchange = (e) => {
    const n = Math.round(Number(e.target.value) || 0);
    if (n >= 1 && n <= 30) cfg.comensales = n; else delete cfg.comensales;
    e.target.value = cfg.comensales || '';
    saveCfg();
    toast(cfg.comensales ? `👥 Normalmente coméis ${cfg.comensales}` : 'Sin número de comensales');
  };
  document.getElementById('cfgTextSize').onchange = (e) => {
    cfg.textSize = e.target.value;
    saveCfg();
    applyDisplayPrefs();
  };
  document.getElementById('cfgTheme').onchange = (e) => {
    cfg.theme = e.target.value;
    saveCfg();
    applyDisplayPrefs();
  };

  const delAccBtn = document.getElementById('btnDeleteAccount');
  if (delAccBtn) delAccBtn.onclick = () => openDeleteAccountModal();

  document.getElementById('btnBackupExport').onclick = exportBackup;
  const backupFile = document.getElementById('backupFile');
  document.getElementById('btnBackupImport').onclick = () => backupFile.click();
  backupFile.onchange = async () => {
    const file = backupFile.files[0];
    backupFile.value = '';
    if (!file) return;
    let payload;
    try { payload = JSON.parse(await file.text()); } catch (e) { payload = null; }
    const datos = payload && payload.app === 'nuestra-cocina' && payload.datos && typeof payload.datos === 'object' ? sanitizeBackup(payload.datos) : null;
    if (!datos) { toast('⚠️ Ese archivo no es una copia de Nuestra Cocina'); return; }
    openImportBackupModal(payload, datos);
  };

  const btnCfgNotif = document.getElementById('btnCfgNotif');
  if (btnCfgNotif && typeof Notification !== 'undefined') {
    btnCfgNotif.onclick = async () => {
      try {
        const res = await Notification.requestPermission();
        if (res === 'granted') toast('🔔 Notificaciones activadas');
        openSettingsModal(true);
      } catch (e) {}
    };
  }

  const pushChk = document.getElementById('cfgPush');
  if (pushChk) pushChk.onchange = async () => {
    pushChk.disabled = true;
    if (pushChk.checked) pushChk.checked = await enablePush();
    else { await disablePush(); toast('Avisos desactivados en este móvil'); }
    pushChk.disabled = false;
  };

  document.getElementById('cfgForm').onsubmit = (e) => {
    e.preventDefault();
    cfg.userName = document.getElementById('cfgName').value.trim().slice(0, 40) || 'Yo';
    saveCfg();
    if (inHouse) houseRef(cfg.casaId, `miembros/${currentUser.uid}/nombre`).set(cfg.userName).catch(() => {});
    toast('Nombre guardado');
  };

  const btnOther = document.getElementById('btnOtherHouse');
  if (btnOther) btnOther.onclick = () => openHouseChooser();

  if (!inHouse) return;

  document.getElementById('btnLeaveHouse').onclick = () => confirmAndLeaveHouse();

  document.getElementById('btnInvite').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    let link;
    try {
      link = await createInvite();
    } catch (err) {
      toast('⚠️ No se pudo crear la invitación. ¿Hay internet?');
      btn.disabled = false;
      return;
    }
    btn.disabled = false;
    const text = `Únete a "${cfg.casaNombre}" en Nuestra Cocina: ${link}`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Nuestra Cocina', text }); } catch (err) {}
    } else {
      try { await navigator.clipboard.writeText(link); toast('¡Enlace copiado! Pégalo en WhatsApp'); }
      catch (err) { prompt('Copia este enlace:', link); }
    }
    loadHouseDetails();
  };

  loadHouseDetails();
}

async function loadHouseDetails() {
  const casaId = cfg.casaId;
  const membersEl = document.getElementById('houseMembers');
  if (!membersEl || !casaId) return;
  let members = {}, invites = {}, houses = {};
  try {
    [members, invites, houses] = await Promise.all([
      houseRef(casaId, 'miembros').once('value').then(s => s.val() || {}),
      houseRef(casaId, 'invitaciones').once('value').then(s => s.val() || {}),
      loadMyHouses()
    ]);
  } catch (e) {
    membersEl.innerHTML = '<div class="settings-hint">No se pudieron cargar los miembros (¿sin internet?).</div>';
    return;
  }
  if (!document.getElementById('houseMembers')) return;
  const amAdmin = members[currentUser.uid]?.rol === 'admin';

  membersEl.innerHTML = Object.entries(members)
    .sort((a, b) => (a[1].desde || 0) - (b[1].desde || 0))
    .map(([mUid, m]) => `
      <div class="member-row">
        ${avatarHtml(m.nombre, m.foto)}
        <span class="member-name">${esc(m.nombre)}${mUid === currentUser.uid ? ' <span class="member-tag">(tú)</span>' : ''}</span>
        ${m.rol === 'admin' ? '<span class="member-tag">Admin</span>' : ''}
        ${amAdmin && mUid !== currentUser.uid && m.rol !== 'admin' ? `<button type="button" class="btn btn-ghost btn-xs" data-make-admin="${esc(mUid)}" data-name="${esc(m.nombre)}">Hacer admin</button>` : ''}
        ${amAdmin && mUid !== currentUser.uid ? `<button type="button" class="btn btn-ghost btn-xs" data-expel="${esc(mUid)}" data-name="${esc(m.nombre)}">Quitar</button>` : ''}
      </div>`).join('');

  membersEl.querySelectorAll('[data-make-admin]').forEach(btn => {
    btn.onclick = async () => {
      if (!confirm(`¿Hacer admin a ${btn.dataset.name}? Podrá cambiar el nombre de la casa y quitar miembros.`)) return;
      try { await houseRef(casaId, `miembros/${btn.dataset.makeAdmin}/rol`).set('admin'); toast(`${btn.dataset.name} ya es admin`); }
      catch (e) { toast('⚠️ No se pudo. ¿Están puestas las reglas nuevas de Firebase?', 4000); }
      loadHouseDetails();
    };
  });

  membersEl.querySelectorAll('[data-expel]').forEach(btn => {
    btn.onclick = async () => {
      if (!confirm(`¿Quitar a ${btn.dataset.name} de la casa? Dejará de ver y cambiar sus datos.`)) return;
      try { await houseRef(casaId, `miembros/${btn.dataset.expel}`).remove(); toast(`${btn.dataset.name} ya no es de la casa`); }
      catch (e) { toast('⚠️ No se pudo quitar. Solo un admin puede hacerlo.'); }
      loadHouseDetails();
    };
  });

  const now = Date.now();
  const active = Object.entries(invites).filter(([, inv]) => inv.caduca > now);
  const invitesEl = document.getElementById('houseInvites');
  invitesEl.innerHTML = active.length ? `
    <div style="margin-top:8px;">
      ${active.map(([code, inv]) => `
        <div class="member-row">
          <span class="member-name" style="font-size:0.8rem;">🔗 Invitación válida hasta el ${esc(new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(inv.caduca)))}</span>
          <button type="button" class="btn btn-ghost btn-xs" data-revoke="${esc(code)}">Anular</button>
        </div>`).join('')}
    </div>` : '';
  invitesEl.querySelectorAll('[data-revoke]').forEach(btn => {
    btn.onclick = async () => {
      try { await houseRef(casaId, `invitaciones/${btn.dataset.revoke}`).remove(); toast('Invitación anulada'); }
      catch (e) { toast('⚠️ No se pudo anular'); }
      loadHouseDetails();
    };
  });
  // Limpieza de invitaciones caducadas
  Object.entries(invites).filter(([, inv]) => !(inv.caduca > now)).forEach(([code]) => {
    houseRef(casaId, `invitaciones/${code}`).remove().catch(() => {});
  });

  const otherIds = Object.keys(houses).filter(id => id !== casaId);
  const switchEl = document.getElementById('houseSwitch');
  switchEl.innerHTML = otherIds.length ? `
    <label>Cambiar de casa</label>
    <select id="houseSelect">
      <option value="${esc(casaId)}" selected>${esc(cfg.casaNombre)}</option>
      ${otherIds.map(id => `<option value="${esc(id)}">${esc(houses[id].nombre || 'Casa')}</option>`).join('')}
    </select>` : '';
  const sel = document.getElementById('houseSelect');
  if (sel) sel.onchange = () => {
    const id = sel.value;
    if (id === casaId) return;
    closeModal();
    activateHouse(id, houses[id].nombre, true);
    toast(`🏠 Ahora estás en "${houses[id].nombre || 'Casa'}"`);
  };
}

document.getElementById('btnSettings').onclick = () => openSettingsModal();

function renderAll() {
  renderCalendar();
  renderShopping();
  renderInventory();
  renderRecipes();
  renderNotificationsBadge();
}

// ---------------- BORRAR CUENTA Y DATOS ----------------
// Obligatorio para Google Play: la persona puede borrar su cuenta y sus datos desde la app.
function openDeleteAccountModal(skipHistory = false) {
  if (!currentUser) return;
  openModal(`
    <div class="modal-head">
      <h2>🗑️ Borrar mi cuenta</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p style="margin-top:0;">Se borrará <strong>para siempre</strong>:</p>
    <ul style="margin:0 0 10px; padding-left:20px; font-size:0.9rem;">
      <li>Tu cuenta de Nuestra Cocina (${esc(currentUser.email || '')}).</li>
      <li>Tu ficha en cada casa: dejarás de estar en ellas.</li>
      <li>Las casas en las que eres la última persona, con todos sus datos.</li>
      <li>Los móviles con avisos activados y lo guardado en este móvil.</li>
    </ul>
    <p class="settings-hint">Lo que añadiste en casas compartidas (recetas, comidas...) se queda para el resto de la familia. Si quieres conservar algo, descarga antes una copia de seguridad.</p>
    <label>Para confirmar, escribe <strong>BORRAR</strong></label>
    <input type="text" id="delAccConfirm" autocomplete="off" autocapitalize="characters" />
    <button type="button" class="btn btn-danger btn-block" id="btnDelAccGo" style="margin-top:12px;" disabled>Borrar mi cuenta para siempre</button>
    <div class="settings-hint">Google te pedirá que elijas tu cuenta otra vez para comprobar que eres tú.</div>
  `, { skipHistory, onRestore: () => openDeleteAccountModal(true) });

  const inp = document.getElementById('delAccConfirm');
  const go = document.getElementById('btnDelAccGo');
  inp.oninput = () => { go.disabled = inp.value.trim().toUpperCase() !== 'BORRAR'; };
  go.onclick = async () => {
    go.disabled = true;
    go.textContent = 'Borrando...';
    const ok = await deleteMyAccount();
    if (!ok) { go.disabled = false; go.textContent = 'Borrar mi cuenta para siempre'; }
  };
}

async function deleteMyAccount() {
  const user = currentUser;
  if (!user || !fb) return false;
  // 1) Google pide haber entrado hace poco para borrar una cuenta: se vuelve a comprobar.
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await user.reauthenticateWithPopup(provider);
  } catch (err) {
    if (err && err.code === 'auth/user-mismatch') toast('⚠️ Elige la misma cuenta de Google con la que entraste.', 4500);
    else if (err && err.code === 'auth/popup-blocked') toast('⚠️ El móvil bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo otra vez.', 5000);
    else if (!(err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request'))) toast('⚠️ No se pudo comprobar tu cuenta. ¿Hay internet?', 4000);
    return false;
  }
  try {
    stopCloud();
    // 2) Salir de cada casa (y borrar las que se quedan vacías).
    const houses = await loadMyHouses();
    for (const casaId of Object.keys(houses)) {
      try { await leaveHouseCloud(casaId, await getLeavePlan(casaId)); }
      catch (e) { console.warn('No se pudo salir de', casaId, e); }
    }
    // 3) Avisos y datos personales.
    if (messaging) await messaging.deleteToken().catch(() => {});
    await fb.db.ref(`usuarios/${user.uid}`).remove();
    // 4) La cuenta.
    await user.delete();
  } catch (err) {
    console.warn('No se pudo borrar la cuenta', err);
    toast('⚠️ No se pudo terminar de borrar la cuenta. Inténtalo de nuevo.', 4500);
    if (cfg.casaId) connectCloud(false);
    return false;
  }
  // 5) Lo guardado en este móvil.
  [LOCAL_KEY, CFG_KEY, NOTIF_META_KEY, PENDING_KEY, SHOP_HIST_KEY].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  closeModal();
  alert('Tu cuenta y tus datos se han borrado. ¡Gracias por usar Nuestra Cocina!');
  location.replace(location.pathname);
  return true;
}

// ---------------- COPIA DE SEGURIDAD ----------------
const BACKUP_KEYS = ['calendar', 'shopping', 'recipes', 'inventory', 'categorias'];

function exportBackup() {
  const datos = {};
  BACKUP_KEYS.forEach(k => { datos[k] = data[k] || {}; });
  const payload = {
    app: 'nuestra-cocina',
    version: 1,
    exportadoEn: new Date().toISOString(),
    casa: cfg.casaNombre || '',
    datos
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `nuestra-cocina-copia-${toDateKey(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  cfg.lastBackup = Date.now();
  saveCfg();
  toast('💾 Copia descargada. Guárdala en Drive o mándatela por correo.', 4500);
}

// Deja solo lo que la app entiende (por si el archivo trae cosas raras).
function sanitizeBackup(src) {
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const out = { calendar: {}, shopping: {}, recipes: {}, inventory: { cooked: {}, pantry: {}, cookable: {} }, categorias: {} };
  if (isObj(src.calendar)) {
    Object.entries(src.calendar).forEach(([day, slots]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isObj(slots)) return;
      SLOTS.forEach(s => {
        if (isObj(slots[s.key])) {
          out.calendar[day] = out.calendar[day] || {};
          out.calendar[day][s.key] = slots[s.key];
        }
      });
    });
  }
  ['shopping', 'recipes', 'categorias'].forEach(k => { if (isObj(src[k])) out[k] = src[k]; });
  if (isObj(src.inventory)) {
    ['cooked', 'pantry', 'cookable'].forEach(k => { if (isObj(src.inventory[k])) out.inventory[k] = src.inventory[k]; });
  }
  return out;
}

function countBackup(d) {
  let meals = 0, tasks = 0;
  Object.values(d.calendar).forEach(slots => {
    Object.entries(slots).forEach(([k, v]) => { const n = Object.keys(v || {}).length; if (k === 'tareas') tasks += n; else meals += n; });
  });
  return {
    recetas: Object.keys(d.recipes).length,
    comidas: meals,
    tareas: tasks,
    compra: Object.keys(d.shopping).length,
    inventario: ['cooked', 'pantry', 'cookable'].reduce((n, k) => n + Object.keys(d.inventory[k]).length, 0)
  };
}

function openImportBackupModal(payload, datos, skipHistory = false) {
  const c = countBackup(datos);
  const when = payload.exportadoEn ? new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(payload.exportadoEn)) : '';
  openModal(`
    <div class="modal-head">
      <h2>⬆️ Recuperar copia</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p style="margin-top:0;">Copia${payload.casa ? ` de <strong>${esc(payload.casa)}</strong>` : ''}${when ? ` del ${esc(when)}` : ''}:</p>
    <ul style="margin:0 0 12px; padding-left:20px; font-size:0.9rem;">
      <li>${c.recetas} recetas</li>
      <li>${c.comidas} comidas y ${c.tareas} tareas en el calendario</li>
      <li>${c.compra} artículos de la compra</li>
      <li>${c.inventario} cosas del inventario</li>
    </ul>
    <div style="display:flex; flex-direction:column; gap:8px;">
      <button type="button" class="btn btn-primary btn-block" id="btnImportMerge">➕ Añadir a lo que ya hay</button>
      <div class="settings-hint" style="margin-top:0;">Recupera lo que falte sin tocar lo que hay ahora.</div>
      <button type="button" class="btn btn-danger btn-block" id="btnImportReplace">♻️ Sustituir todo por la copia</button>
      <div class="settings-hint" style="margin-top:0;">Borra lo que hay ahora${cfg.casaId ? ' en la casa (para toda la familia)' : ''} y deja solo lo de la copia.</div>
    </div>
  `, { skipHistory, onRestore: () => openImportBackupModal(payload, datos, true) });

  document.getElementById('btnImportMerge').onclick = () => { closeModal(); importBackup(datos, false); };
  document.getElementById('btnImportReplace').onclick = () => {
    if (!confirm('¿Seguro? Se borrará lo que hay ahora y se pondrá lo de la copia.')) return;
    closeModal();
    importBackup(datos, true);
  };
}

function importBackup(datos, replace) {
  const tasks = []; // tareas con hora: hay que volver a programar sus avisos
  if (replace) {
    const notifications = data.notifications || {};
    data = { ...datos, notifications };
    ensureStructure();
    BACKUP_KEYS.forEach(k => cloudWrite(k, 'PUT', datos[k] && Object.keys(datos[k]).length ? datos[k] : null));
  } else {
    const updates = {};
    const addIfMissing = (target, src, prefix) => {
      Object.entries(src || {}).forEach(([id, v]) => {
        if (target[id] === undefined) { target[id] = v; updates[`${prefix}/${id}`] = v; }
      });
    };
    Object.entries(datos.calendar).forEach(([day, slots]) => {
      Object.entries(slots).forEach(([slot, entries]) => {
        data.calendar[day] = data.calendar[day] || {};
        data.calendar[day][slot] = data.calendar[day][slot] || {};
        addIfMissing(data.calendar[day][slot], entries, `calendar/${day}/${slot}`);
      });
    });
    addIfMissing(data.shopping, datos.shopping, 'shopping');
    addIfMissing(data.recipes, datos.recipes, 'recipes');
    addIfMissing(data.categorias, datos.categorias, 'categorias');
    ['cooked', 'pantry', 'cookable'].forEach(k => addIfMissing(data.inventory[k], datos.inventory[k], `inventory/${k}`));
    if (Object.keys(updates).length) cloudWrite('', 'PATCH', updates);
  }
  // Avisos de las tareas que aún no han pasado
  const today = toDateKey(new Date());
  Object.entries(data.calendar).forEach(([day, slots]) => {
    if (day < today) return;
    Object.entries(slots.tareas || {}).forEach(([id, t]) => {
      if (t && t.time) { t.recordatorio = null; t.recordatorioFecha = null; tasks.push([day, id, t]); }
    });
  });
  tasks.forEach(([day, id, t]) => syncTaskReminder(day, id, t));
  saveLocal();
  renderAll();
  toast(replace ? '♻️ Copia recuperada' : '➕ Copia añadida a lo que había', 3500);
}

// Preferencias de pantalla de este móvil (tamaño de letra y aspecto).
function applyDisplayPrefs() {
  const root = document.documentElement;
  const keepAwakeToggle = document.getElementById('keepAwakeToggle');
  if (keepAwakeToggle) keepAwakeToggle.checked = Boolean(cfg.keepAwake);
  if (cfg.textSize && cfg.textSize !== 'normal') root.dataset.text = cfg.textSize;
  else delete root.dataset.text;
  if (cfg.theme === 'dark' || cfg.theme === 'light') root.dataset.theme = cfg.theme;
  else delete root.dataset.theme;
  // Color de la barra del sistema a juego con el aspecto.
  const dark = cfg.theme === 'dark' || (cfg.theme !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#9a3412' : '#ea580c');
}

