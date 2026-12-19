/* Nuestra Cocina · Avisos de la familia dentro de la app (campana 🔔) y avisos del sistema.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- NOTIFICACIONES ----------------
function isOtherUsersEntry(entry) {
  if (!entry) return false;
  if (entry.authorClientId) {
    return entry.authorClientId !== MY_CLIENT_ID;
  }
  const myName = norm(cfg.userName || 'Yo');
  const entryAuthor = norm(entry.author || '');
  return Boolean(entryAuthor && entryAuthor !== 'casa' && entryAuthor !== myName);
}

function isEntryMine(entryOrAuthor, targetClientId) {
  if (targetClientId) return targetClientId === MY_CLIENT_ID;
  const myName = norm(cfg.userName || 'Yo');
  return Boolean(entryOrAuthor && norm(entryOrAuthor) === myName);
}

function pruneOldNotifications() {
  const entries = Object.entries(data.notifications || {})
    .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
  if (entries.length > 35) {
    entries.slice(35).forEach(([id]) => {
      delete data.notifications[id];
      cloudWrite(`notifications/${id}`, 'DELETE');
    });
  }
}

function emitNotification(payload) {
  const nid = uid();
  const notif = {
    ...payload,
    title: String(payload.title || '').slice(0, 300), // las reglas no aceptan textos muy largos
    actor: cfg.userName || 'Yo',
    actorClientId: MY_CLIENT_ID,
    createdAt: Date.now()
  };
  data.notifications[nid] = notif;
  notifMeta.alertedIds[nid] = true;
  notifMeta.readIds[nid] = true;
  saveNotifMeta();
  pruneOldNotifications();
  saveLocal();
  cloudWrite(`notifications/${nid}`, 'PUT', notif);
  notifyFamily(nid, notif);
  renderNotificationsBadge();
}

function formatNotifParts(n, opts = {}) {
  const actor = n.actor || 'Otro usuario';
  const slotLabel = SLOTS.find(s => s.key === n.slot)?.label || '';
  // neutral: texto para el aviso que va a otros móviles (no sabemos quién lo leerá).
  const isMine = !opts.neutral && isEntryMine(n.targetAuthor, n.targetClientId);
  const ownerText = isMine ? 'tu programación' : (n.targetAuthor ? `la programación de ${n.targetAuthor}` : 'una programación');
  const taskOwnerText = isMine ? 'tu tarea' : (n.targetAuthor ? `la tarea de ${n.targetAuthor}` : 'una tarea');

  switch (n.kind) {
    case 'meal_added':
      return {
        icon: '🍽️',
        text: `${actor} puso "${n.title}" (${formatShortDateKey(n.date)}${slotLabel ? ' · ' + slotLabel : ''})`
      };
    case 'recipe_added':
      return { icon: '📖', text: `${actor} añadió la receta "${n.title}"` };
    case 'cooked_added':
      return {
        icon: '🍱',
        text: `${actor} guardó "${n.title}"${n.portions ? ` (${n.portions} ${Number(n.portions) === 1 ? 'ración' : 'raciones'})` : ''}${n.location ? ' · ' + n.location : ''}`
      };
    case 'meal_deleted':
      return {
        icon: '🗑️',
        text: `${actor} borró ${ownerText}: "${n.title}" (${formatShortDateKey(n.date)}${slotLabel ? ' · ' + slotLabel : ''})`
      };
    case 'meal_moved':
      return {
        icon: '📦',
        text: `${actor} movió ${ownerText}: "${n.title}" (${formatShortDateKey(n.fromDate)} → ${formatShortDateKey(n.toDate)}${slotLabel ? ' · ' + slotLabel : ''})`
      };
    case 'task_deleted':
      return {
        icon: '🗑️',
        text: `${actor} borró ${taskOwnerText}: "${n.title}" (${formatShortDateKey(n.date)})`
      };
    case 'task_created':
      return {
        icon: '⏰',
        text: `${actor} añadió una tarea: "${n.title}" (${formatShortDateKey(n.date)})`
      };
    case 'task_moved':
      return {
        icon: '📦',
        text: `${actor} movió la tarea "${n.title}" (${formatShortDateKey(n.fromDate)} → ${formatShortDateKey(n.toDate)})`
      };
    case 'task_edited':
      return {
        icon: '✏️',
        text: `${actor} cambió ${taskOwnerText}: "${n.title}" (${formatShortDateKey(n.date)})`
      };
    case 'meal_edited':
      return {
        icon: '✏️',
        text: `${actor} cambió ${ownerText}: "${n.title}" (${formatShortDateKey(n.date)}${slotLabel ? ' · ' + slotLabel : ''})`
      };
    case 'week_copied':
      return {
        icon: '📋',
        text: `${actor} repitió el menú en la semana del ${n.title}`
      };
    case 'menu_proposed':
      return { icon: '✨', text: `${actor} preparó el menú de la semana del ${n.title}` };
    case 'shop_trip':
      return { icon: '🛒', text: `${actor} va al súper: añade a la compra lo que falte` };
    case 'shop_added':
      return { icon: '🛒', text: `${actor} añadió a la compra: ${n.title}` };
    default:
      return { icon: '🔔', text: `${actor} actualizó el calendario` };
  }
}

// A dónde lleva un aviso: { dia } | { receta } | { ir: 'inventario' }.
function notifTarget(n) {
  if (!n) return {};
  if (n.kind === 'recipe_added') return n.recipeId ? { receta: n.recipeId } : { ir: 'recetas' };
  if (n.kind === 'cooked_added') return { ir: 'inventario' };
  if (n.kind === 'shop_trip' || n.kind === 'shop_added') return { ir: 'compra' };
  const dia = n.toDate || n.date;
  return /^\d{4}-\d{2}-\d{2}$/.test(dia || '') ? { dia } : {};
}

// Dirección para abrir la app en ese sitio desde un aviso del móvil.
function targetUrl(t) {
  if (t.dia) return `./?dia=${t.dia}`;
  if (t.receta) return `./?receta=${encodeURIComponent(t.receta)}`;
  if (t.ir) return `./?ir=${t.ir}`;
  return './';
}

function targetFromParams(params) {
  const dia = params.get('dia');
  if (/^\d{4}-\d{2}-\d{2}$/.test(dia || '')) return { dia };
  const receta = params.get('receta');
  if (receta && /^[-\w]{1,40}$/.test(receta)) return { receta };
  const ir = params.get('ir');
  // nuevo=1: acceso directo «Añadir a la compra» (deja el cuadro listo para escribir).
  if (['calendario', 'compra', 'inventario', 'recetas'].includes(ir)) return params.get('nuevo') === '1' ? { ir, nuevo: true } : { ir };
  return null;
}

// Lleva la app al sitio indicado.
function goToTarget(t) {
  if (!t) return;
  if (t.dia) {
    state.selectedDate = t.dia;
    syncOffsetsToSelected();
    navigateState({ activeTab: 'calendar', calMode: 'day' });
    window.scrollTo(0, 0);
  } else if (t.receta) {
    navigateState({ activeTab: 'recipes' });
    if (data.recipes[t.receta]) openRecipeDetail(t.receta);
  } else if (t.ir) {
    const tab = { calendario: 'calendar', compra: 'shopping', inventario: 'inventory', recetas: 'recipes' }[t.ir];
    if (tab === 'calendar') {
      state.selectedDate = toDateKey(new Date());
      syncOffsetsToSelected();
    }
    navigateState(tab === 'inventory' ? { activeTab: tab, invSubTab: 'cooked' } : { activeTab: tab });
    if (tab === 'shopping' && t.nuevo) {
      window.scrollTo(0, 0);
      setTimeout(() => document.getElementById('shopInput').focus(), 150);
    }
  }
}

function getIncomingNotifications() {
  return Object.entries(data.notifications || {})
    .filter(([id, n]) => n && n.actorClientId !== MY_CLIENT_ID && !notifMeta.dismissedIds[id])
    .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
}

function renderNotificationsBadge() {
  const incoming = getIncomingNotifications();
  const unreadCount = incoming.filter(([id]) => !notifMeta.readIds[id]).length;
  const badge = document.getElementById('notifBadge');
  badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
  badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
}

function processIncomingNotifications(isLiveEvent = false) {
  const incoming = getIncomingNotifications();
  let newlyAlerted = [];
  let metaChanged = false;

  incoming.forEach(([id, n]) => {
    if (!notifMeta.alertedIds[id]) {
      notifMeta.alertedIds[id] = true;
      metaChanged = true;
      if (isLiveEvent || (n.createdAt && n.createdAt > appBootTime - 3000)) {
        newlyAlerted.push([id, n]);
      }
    }
  });

  if (metaChanged) saveNotifMeta();
  renderNotificationsBadge();

  if (newlyAlerted.length > 0) {
    const [latestId, latestNotif] = newlyAlerted[0];
    const parts = formatNotifParts(latestNotif);
    toast(`${parts.icon} ${parts.text}`, 3800);
    if (navigator.vibrate) {
      try { navigator.vibrate([90, 50, 90]); } catch (e) {}
    }
    // Con la app a la vista basta el mensajito de arriba. Si está en segundo plano y este móvil
    // no recibe avisos de la nube (que ya llegan solos), se muestra el aviso del sistema.
    if (document.visibilityState !== 'visible' && !cfg.pushOn) {
      showDeviceNotification(`${parts.icon} ${parts.text}`, latestId, targetUrl(notifTarget(latestNotif)));
    }
  }
}

// Muestra un aviso del sistema. En Android solo funciona a través del service worker;
// si no está disponible (p. ej. en algún navegador de ordenador antiguo) se usa el aviso clásico.
async function showDeviceNotification(body, tag, url = './') {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const options = { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url } };
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) { await reg.showNotification('Nuestra Cocina', options); return; }
    }
    new Notification('Nuestra Cocina', options);
  } catch (e) {}
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!/^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(location.href)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
  // Mensajes del service worker: se ha pulsado un aviso, o llega uno con la app a la vista.
  navigator.serviceWorker.addEventListener('message', (e) => {
    const msg = e.data || {};
    if (msg.type === 'abrir') {
      try { goToTarget(targetFromParams(new URL(msg.url, location.href).searchParams)); } catch (err) {}
    } else if (msg.type === 'aviso') {
      // Los cambios de la familia ya salen por la nube; aquí solo los recordatorios y avisos de la nevera.
      if (/^(rec-|nevera-)/.test(msg.tag || '')) {
        toast(`${msg.title ? msg.title + ': ' : ''}${msg.body || ''}`, 6000);
        if (navigator.vibrate) { try { navigator.vibrate([120, 60, 120]); } catch (err) {} }
      }
    }
  });
}

function openNotificationsModal(skipHistory = false) {
  const incoming = getIncomingNotifications();
  const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';

  let permHtml = '';
  if (perm === 'default') {
    permHtml = `<button type="button" class="btn btn-soft btn-sm btn-block" id="btnEnableDeviceNotif" style="margin-bottom:12px;">🔔 Activar avisos del dispositivo</button>`;
  } else if (perm === 'denied') {
    permHtml = `<div style="font-size:0.76rem; color:var(--muted); margin-bottom:10px;">Avisos del navegador bloqueados en los ajustes de tu móvil.</div>`;
  } else if (perm === 'granted') {
    permHtml = `<div style="font-size:0.76rem; color:var(--green); font-weight:600; margin-bottom:10px;">✓ Avisos del dispositivo activados</div>`;
  }

  const listHtml = incoming.length === 0
    ? '<div class="empty-msg">No hay notificaciones nuevas.<br><span style="font-size:0.76rem;">Aquí verás lo que añade, cambia o borra el resto de la familia: comidas, tareas, recetas y platos hechos.</span></div>'
    : incoming.map(([id, n]) => {
        const parts = formatNotifParts(n);
        const isUnread = !notifMeta.readIds[id];
        const timeStr = n.createdAt
          ? new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(n.createdAt))
          : '';
        return `
          <div class="notif-item ${isUnread ? 'unread' : ''}">
            <div class="notif-icon">${parts.icon}</div>
            <div class="notif-body" data-open-notif="${esc(id)}" role="button" tabindex="0">
              <div class="notif-text">${esc(parts.text)}</div>
              <div class="notif-time">${esc(timeStr)}</div>
            </div>
            <button type="button" class="btn btn-ghost btn-xs" data-dismiss-notif="${esc(id)}" title="Ocultar">✕</button>
          </div>
        `;
      }).join('');

  openModal(`
    <div class="modal-head">
      <h2>🔔 Notificaciones</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    ${permHtml}
    <div style="max-height:55vh; overflow-y:auto;">${listHtml}</div>
    ${incoming.length ? `
      <div class="row-gap" style="margin-top:12px;">
        <button type="button" class="btn btn-ghost btn-sm" id="btnClearAllNotifs" style="flex:1;">Limpiar todas</button>
      </div>
    ` : ''}
  `, {
    skipHistory,
    onRestore: () => openNotificationsModal(true)
  });

  let changed = false;
  incoming.forEach(([id]) => {
    if (!notifMeta.readIds[id]) {
      notifMeta.readIds[id] = true;
      changed = true;
    }
  });
  if (changed) {
    saveNotifMeta();
    renderNotificationsBadge();
  }

  const enableBtn = document.getElementById('btnEnableDeviceNotif');
  if (enableBtn && typeof Notification !== 'undefined') {
    enableBtn.onclick = async () => {
      try {
        const res = await Notification.requestPermission();
        if (res === 'granted') toast('🔔 Avisos activados');
        else toast('Permiso de notificaciones no concedido');
        openNotificationsModal(true);
      } catch (e) {}
    };
  }

  // Pulsar un aviso lleva a lo que cuenta (el día del calendario, la receta o los platos hechos).
  sheet.querySelectorAll('[data-open-notif]').forEach(el => {
    el.onclick = () => {
      const n = data.notifications[el.dataset.openNotif];
      if (!n) return;
      closeModal();
      setTimeout(() => goToTarget(notifTarget(n)), 60);
    };
  });

  sheet.querySelectorAll('[data-dismiss-notif]').forEach(btn => {
    btn.onclick = () => {
      notifMeta.dismissedIds[btn.dataset.dismissNotif] = true;
      saveNotifMeta();
      renderNotificationsBadge();
      openNotificationsModal(true);
    };
  });

  const clearAllBtn = document.getElementById('btnClearAllNotifs');
  if (clearAllBtn) {
    clearAllBtn.onclick = () => {
      incoming.forEach(([id]) => { notifMeta.dismissedIds[id] = true; });
      saveNotifMeta();
      renderNotificationsBadge();
      openNotificationsModal(true);
    };
  }
}

document.getElementById('btnNotifications').onclick = () => openNotificationsModal();

