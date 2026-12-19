/* Nuestra Cocina · Compra: deshacer, lista por pasillos, dictado, avisos de la compra y sugerencias.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- UNDO POPUP ----------------
function hideUndoPopup() {
  if (undoState?.timer) clearTimeout(undoState.timer);
  undoState = null;
  document.getElementById('undoBar').classList.remove('show');
}

// Muestra «Deshacer» unos segundos. restore() vuelve a poner lo borrado (datos, nube y pantalla).
function showUndoPopup(label, restore, seconds = 5) {
  if (undoState?.timer) clearTimeout(undoState.timer);
  const bar = document.getElementById('undoBar');
  const msgEl = document.getElementById('undoMsg');
  const prog = document.getElementById('undoProgress');

  msgEl.textContent = label;
  prog.style.animation = 'none';
  void prog.offsetWidth;
  prog.style.animation = `undoShrink ${seconds}s linear forwards`;

  bar.classList.add('show');
  undoState = {
    restore,
    timer: setTimeout(hideUndoPopup, seconds * 1000)
  };
}

document.getElementById('btnUndoDelete').onclick = () => {
  if (!undoState || typeof undoState.restore !== 'function') return;
  const restore = undoState.restore;
  hideUndoPopup();
  restore();
  saveLocal();
  toast('↩️ Eliminación deshecha');
};

// Deshacer el borrado de artículos de la compra.
function undoShoppingDelete(items) {
  return () => {
    items.forEach(({ id, item }) => {
      data.shopping[id] = item;
      cloudWrite(`shopping/${id}`, 'PUT', item);
    });
    renderShopping();
  };
}

// Deshacer el borrado de algo del inventario (cooked | pantry | cookable).
function undoInventoryDelete(kind, id, item) {
  return () => {
    data.inventory[kind][id] = item;
    cloudWrite(`inventory/${kind}/${id}`, 'PUT', item);
    renderInventory();
  };
}

// Deshacer el borrado de comidas o tareas del calendario: [{ dateKey, slotKey, id, item }].
function undoCalendarDelete(entries) {
  return () => {
    entries.forEach(({ dateKey, slotKey, id, item }) => {
      data.calendar[dateKey] = data.calendar[dateKey] || {};
      data.calendar[dateKey][slotKey] = data.calendar[dateKey][slotKey] || {};
      if (slotKey === 'tareas') { item.recordatorio = null; item.recordatorioFecha = null; }
      data.calendar[dateKey][slotKey][id] = item;
      cloudWrite(`calendar/${dateKey}/${slotKey}/${id}`, 'PUT', item);
      if (slotKey === 'tareas') syncTaskReminder(dateKey, id, item);
    });
    renderCalendar();
  };
}

// ---------------- RENDER LISTA DE LA COMPRA ----------------
// Artículos que se acaban de marcar como comprados: se quedan un instante
// en verde antes de pasar a "Comprado" (id -> temporizador).
const SHOP_MARK_FLASH_MS = 650;
const SHOP_MARK_COLLAPSE_MS = 220;
const shopMarking = new Map();

function startShopMark(id, wrap) {
  wrap.classList.add('marking');
  const timer = setTimeout(() => {
    const el = document.querySelector(`.shop-swipe-wrap[data-shop-id="${CSS.escape(id)}"]`) || wrap;
    el.style.height = el.offsetHeight + 'px';
    requestAnimationFrame(() => {
      el.style.height = '0px';
      el.style.opacity = '0';
      el.style.marginBottom = '0px';
    });
    const finish = setTimeout(() => {
      shopMarking.delete(id);
      const item = data.shopping && data.shopping[id];
      let addedName = '';
      if (item && !item.done) {
        item.done = true;
        addedName = addBoughtToPantry(id, item);
        saveLocal();
        cloudWrite(`shopping/${id}`, 'PATCH', { done: true });
      }
      renderShopping();
      if (addedName) {
        renderInventory();
        toast(`🥦 ${addedName} añadido a En casa`);
      }
    }, SHOP_MARK_COLLAPSE_MS);
    shopMarking.set(id, finish);
  }, SHOP_MARK_FLASH_MS);
  shopMarking.set(id, timer);
}

function cancelShopMark(id, wrap) {
  clearTimeout(shopMarking.get(id));
  shopMarking.delete(id);
  wrap.classList.remove('marking');
  wrap.style.height = '';
  wrap.style.opacity = '';
  wrap.style.marginBottom = '';
}

// Secciones en el orden de vuestro súper (se guarda en este móvil; por defecto, el de siempre).
function orderedAisles() {
  const order = Array.isArray(cfg.aisleOrder) ? cfg.aisleOrder : [];
  const pos = (a) => { const i = order.indexOf(a.name); return i < 0 ? order.length + SHOP_AISLES.indexOf(a) : i; };
  return [...SHOP_AISLES].sort((a, b) => pos(a) - pos(b));
}

function openAisleOrderModal(skipHistory = false) {
  const aisles = orderedAisles();
  openModal(`
    <div class="modal-head">
      <h2>↕️ Orden de las secciones</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p class="settings-hint" style="margin-top:0;">Ponlas en el orden en que recorres tu súper. Se guarda en este móvil.</p>
    <div class="aisle-order-list">
      ${aisles.map((a, i) => `
        <div class="aisle-order-row" style="--aisle-color:${a.color};">
          <span class="aisle-order-name">${esc(a.name)}</span>
          <button type="button" class="btn btn-ghost btn-xs" data-move="${i}" data-dir="-1" aria-label="Subir ${esc(a.name)}" ${i === 0 ? 'disabled' : ''}>▲</button>
          <button type="button" class="btn btn-ghost btn-xs" data-move="${i}" data-dir="1" aria-label="Bajar ${esc(a.name)}" ${i === aisles.length - 1 ? 'disabled' : ''}>▼</button>
        </div>`).join('')}
    </div>
    <div class="row-gap" style="margin-top:12px;">
      <button type="button" class="btn btn-ghost" id="btnAisleReset" style="flex:1;">Orden de siempre</button>
      <button type="button" class="btn btn-primary" id="btnAisleDone" style="flex:1;">Listo</button>
    </div>
  `, { skipHistory, onRestore: () => openAisleOrderModal(true) });

  sheet.querySelectorAll('[data-move]').forEach(b => {
    b.onclick = () => {
      const i = Number(b.dataset.move), j = i + Number(b.dataset.dir);
      const names = aisles.map(a => a.name);
      [names[i], names[j]] = [names[j], names[i]];
      cfg.aisleOrder = names;
      saveCfg();
      renderShopping();
      openAisleOrderModal(true);
    };
  });
  document.getElementById('btnAisleReset').onclick = () => {
    delete cfg.aisleOrder;
    saveCfg();
    renderShopping();
    openAisleOrderModal(true);
  };
  document.getElementById('btnAisleDone').onclick = closeModal;
}
document.getElementById('btnAisleOrder').onclick = () => openAisleOrderModal();

// ---- Dictar a la compra con la voz ----
// «leche, huevos y pan» → tres artículos, cada uno en su sección. Solo si el navegador sabe escuchar.
function splitSpokenList(text) {
  return String(text || '')
    .replace(/\s+(?:y|e|también|además)\s+/gi, ',')
    .split(/[,.;]+/)
    .map(s => s.trim().replace(/^(?:añade|añadir|apunta|apuntar|comprar|compra|hay que comprar)\s+/i, '').trim())
    .filter(s => s.length > 1)
    .map(s => s.charAt(0).toUpperCase() + s.slice(1));
}

(function setupShopMic() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById('btnShopMic');
  if (!Recognition || !btn) return;
  btn.hidden = false;
  btn.closest('.shop-add-grid').classList.add('has-mic');
  let rec = null;
  btn.onclick = () => {
    if (rec) { rec.stop(); return; }
    rec = new Recognition();
    rec.lang = 'es-ES';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    btn.classList.add('listening');
    toast('🎤 Te escucho: di lo que hace falta (p. ej. «leche, huevos y pan»)', 4000);
    rec.onresult = (e) => {
      const said = e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
      const names = splitSpokenList(said);
      if (!names.length) { toast('No he entendido nada. Prueba otra vez.'); return; }
      let added = 0, already = 0;
      names.forEach(n => { const res = addShoppingItem(n); if (res.status === 'added') added++; else already++; });
      saveLocal();
      renderShopping();
      toast(`🎤 «${said}» · ${shopAddSummary(added, already)}`, 4500);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Sin permiso para el micrófono. Actívalo en los ajustes del móvil.', 4500);
      else if (e.error === 'no-speech') toast('No he oído nada. Prueba otra vez.');
      else if (e.error !== 'aborted') toast('No se pudo usar el dictado ahora.');
    };
    rec.onend = () => { btn.classList.remove('listening'); rec = null; };
    try { rec.start(); } catch (err) { btn.classList.remove('listening'); rec = null; }
  };
})();

// ---- Avisos de la compra a la familia ----
// «Voy al súper»: avisa al resto para que añada lo que falte (como mucho uno cada 10 minutos).
const SHOP_TRIP_COOLDOWN_MS = 10 * 60000;
document.getElementById('btnShopTrip').onclick = () => {
  if (!isCloudEnabled()) { toast('Para avisar a la familia hace falta entrar con Google y estar en una casa', 4000); return; }
  const since = Date.now() - (cfg.lastShopTrip || 0);
  if (since < SHOP_TRIP_COOLDOWN_MS) { toast('Ya avisaste hace un momento 👍'); return; }
  cfg.lastShopTrip = Date.now();
  saveCfg();
  emitNotification({ kind: 'shop_trip', title: '', targetAuthor: '', targetClientId: '' });
  toast('🛒 Avisado: la familia puede añadir lo que falte', 3500);
};

// Lo que se añade a la compra se avisa agrupado: se espera un poco por si se añaden más cosas
// y, después de un aviso, no se manda otro hasta pasados 15 minutos (lo de en medio va junto).
const SHOP_NOTICE_WAIT_MS = 45000;
const SHOP_NOTICE_GAP_MS = 15 * 60000;
let shopNoticeNames = [];
let shopNoticeTimer = null;
function queueShopAddedNotice(name) {
  if (!isCloudEnabled()) return;
  if (!shopNoticeNames.includes(name)) shopNoticeNames.push(name);
  if (shopNoticeTimer) return;
  const nextAllowed = (cfg.lastShopNotice || 0) + SHOP_NOTICE_GAP_MS;
  const delay = Math.max(SHOP_NOTICE_WAIT_MS, nextAllowed - Date.now());
  shopNoticeTimer = setTimeout(sendShopAddedNotice, delay);
}
function sendShopAddedNotice() {
  shopNoticeTimer = null;
  const names = shopNoticeNames.filter(n => findPendingShop(n)); // lo que se borró enseguida no se avisa
  shopNoticeNames = [];
  if (!names.length || !isCloudEnabled()) return;
  const title = names.length <= 3
    ? names.join(', ').replace(/, ([^,]*)$/, ' y $1')
    : `${names.slice(0, 3).join(', ')} y ${names.length - 3} más`;
  cfg.lastShopNotice = Date.now();
  saveCfg();
  emitNotification({ kind: 'shop_added', title: title.slice(0, 160), targetAuthor: '', targetClientId: '' });
}

function renderShopping() {
  const items = Object.entries(data.shopping || {});
  const pending = items.filter(([, v]) => !v.done);
  const done = items.filter(([, v]) => v.done);

  const badge = document.getElementById('shopBadge');
  badge.textContent = pending.length;
  badge.style.display = pending.length > 0 ? 'inline-block' : 'none';
  document.getElementById('pendingCount').textContent = `${pending.length} artículo${pending.length === 1 ? '' : 's'}`;

  const pendingEl = document.getElementById('shopPendingList');
  pendingEl.innerHTML = '';

  if (pending.length === 0) {
    pendingEl.innerHTML = '<div class="empty-msg">¡Lista vacía! No hace falta comprar nada.</div>';
  } else {
    const groupsMap = new Map();
    orderedAisles().forEach(a => groupsMap.set(a.name, []));

    pending.forEach(([id, item]) => {
      const catName = item.cat || '📦 Otros';
      if (!groupsMap.has(catName)) groupsMap.set(catName, []);
      groupsMap.get(catName).push([id, item]);
    });

    groupsMap.forEach((groupItems, aisleName) => {
      if (groupItems.length === 0) return;
      groupItems.sort((a, b) => (a[1].text || '').localeCompare(b[1].text || ''));

      const aisleMeta = SHOP_AISLES.find(a => a.name === aisleName) || { name: aisleName, color: '#64748b' };
      const groupEl = document.createElement('div');
      groupEl.className = 'aisle-group';
      groupEl.innerHTML = `
        <div class="aisle-header" style="--aisle-color: ${aisleMeta.color};">
          <span>${esc(aisleName)}</span>
          <span class="aisle-count">${groupItems.length}</span>
        </div>
        <div class="aisle-items"></div>
      `;
      const itemsWrap = groupEl.querySelector('.aisle-items');
      groupItems.forEach(([id, item]) => itemsWrap.appendChild(buildShopRow(id, item, false)));
      pendingEl.appendChild(groupEl);
    });
  }

  const doneCard = document.getElementById('shopDoneCard');
  const doneEl = document.getElementById('shopDoneList');
  doneCard.style.display = done.length ? 'block' : 'none';
  doneEl.innerHTML = '';
  done.forEach(([id, item]) => doneEl.appendChild(buildShopRow(id, item, true)));
}

function buildShopRow(id, item, showCatTag = false) {
  const wrap = document.createElement('div');
  const isMarking = shopMarking.has(id);
  wrap.className = 'shop-swipe-wrap' + (isMarking ? ' marking' : '');
  wrap.dataset.shopId = id;

  const rightMarkLabel = item.done ? '↩️ Pendiente' : '✓ Comprado';
  wrap.innerHTML = `
    <div class="shop-swipe-bg">
      <span class="shop-swipe-label-left">${rightMarkLabel}</span>
      <span class="shop-swipe-label-right">🗑️ Eliminar</span>
    </div>
    <div class="shop-item">
      <input type="checkbox" class="check-box" ${item.done || isMarking ? 'checked' : ''} />
      <div class="entry-main">
        <div class="entry-title ${item.done ? 'done' : ''}">
          ${esc(item.text)} ${item.qty ? `<span style="color:var(--primary-dark); font-weight:600;">(${esc(item.qty)})</span>` : ''}
        </div>
        <div class="entry-meta">
          ${showCatTag ? `<span class="cat-tag">${esc(item.cat || '📦 Otros')}</span> · ` : ''}por ${esc(item.author || 'Casa')}
        </div>
      </div>
    </div>
  `;

  const row = wrap.querySelector('.shop-item');
  const bg = wrap.querySelector('.shop-swipe-bg');
  const lblLeft = wrap.querySelector('.shop-swipe-label-left');
  const lblRight = wrap.querySelector('.shop-swipe-label-right');
  const checkbox = wrap.querySelector('input[type="checkbox"]');

  checkbox.onchange = (e) => {
    // Marcar como comprado: se queda un instante en verde antes de moverse.
    if (!item.done) {
      if (e.target.checked && !shopMarking.has(id)) startShopMark(id, wrap);
      else if (!e.target.checked) cancelShopMark(id, wrap);
      return;
    }
    item.done = e.target.checked;
    const removed = !item.done && removeUnboughtFromPantry(id);
    saveLocal();
    cloudWrite(`shopping/${id}`, 'PATCH', { done: item.done });
    renderShopping();
    if (removed) {
      renderInventory();
      toast('↩️ Movido a pendiente y quitado de En casa');
    }
  };

  let startX = 0, startY = 0, dx = 0;
  let axis = null;
  let activePointerId = null;

  row.addEventListener('pointerdown', (e) => {
    if (e.target.closest('input[type="checkbox"]')) return;
    if (shopMarking.has(id)) return;
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
    axis = null;
    activePointerId = e.pointerId;
    row.style.transition = 'none';
  });

  row.addEventListener('pointermove', (e) => {
    if (activePointerId !== e.pointerId) return;
    const curDx = e.clientX - startX;
    const curDy = e.clientY - startY;

    if (axis === null) {
      if (Math.abs(curDy) > 8 && Math.abs(curDy) > Math.abs(curDx)) {
        axis = 'y';
        activePointerId = null;
        return;
      }
      if (Math.abs(curDx) > 8 && Math.abs(curDx) > Math.abs(curDy)) {
        axis = 'x';
        try { row.setPointerCapture(e.pointerId); } catch (err) {}
      } else {
        return;
      }
    }

    if (axis === 'x') {
      dx = curDx;
      row.style.transform = `translateX(${dx}px)`;
      const ratio = Math.min(1, Math.abs(dx) / 95);

      if (dx > 0) {
        bg.style.backgroundColor = `rgba(22, 163, 74, ${0.38 + ratio * 0.62})`;
        lblLeft.style.opacity = Math.min(1, ratio * 1.2);
        lblRight.style.opacity = 0;
      } else if (dx < 0) {
        bg.style.backgroundColor = `rgba(220, 38, 38, ${0.38 + ratio * 0.62})`;
        lblRight.style.opacity = Math.min(1, ratio * 1.2);
        lblLeft.style.opacity = 0;
      } else {
        bg.style.backgroundColor = 'transparent';
        lblLeft.style.opacity = 0;
        lblRight.style.opacity = 0;
      }
    }
  });

  const finishSwipe = (e) => {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;

    if (axis !== 'x') {
      axis = null;
      return;
    }
    axis = null;

    const threshold = Math.min(95, wrap.offsetWidth * 0.28);
    row.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)';

    if (dx >= threshold) {
      bg.style.backgroundColor = '#16a34a';
      row.style.transform = 'translateX(105%)';
      setTimeout(() => {
        item.done = !item.done;
        const addedName = item.done ? addBoughtToPantry(id, item) : '';
        const removed = !item.done && removeUnboughtFromPantry(id);
        saveLocal();
        cloudWrite(`shopping/${id}`, 'PATCH', { done: item.done });
        renderShopping();
        if (addedName || removed) renderInventory();
        if (item.done) toast(addedName ? `✓ Comprado · 🥦 ${addedName} a En casa` : '✓ Marcado como comprado');
        else toast(removed ? '↩️ Movido a pendiente y quitado de En casa' : '↩️ Movido a pendiente');
      }, 190);
    } else if (dx <= -threshold) {
      bg.style.backgroundColor = '#dc2626';
      row.style.transform = 'translateX(-105%)';
      wrap.style.height = wrap.offsetHeight + 'px';
      requestAnimationFrame(() => {
        wrap.style.height = '0px';
        wrap.style.opacity = '0';
        wrap.style.marginBottom = '0px';
      });
      setTimeout(() => {
        const snapshot = { ...item };
        delete data.shopping[id];
        saveLocal();
        cloudWrite(`shopping/${id}`, 'DELETE');
        renderShopping();
        showUndoPopup(`🗑️ "${snapshot.text}" eliminado`, undoShoppingDelete([{ id, item: snapshot }]));
      }, 210);
    } else {
      row.style.transform = 'translateX(0)';
      setTimeout(() => {
        bg.style.backgroundColor = 'transparent';
        lblLeft.style.opacity = 0;
        lblRight.style.opacity = 0;
      }, 200);
    }
  };

  row.addEventListener('pointerup', finishSwipe);
  row.addEventListener('pointercancel', finishSwipe);

  // Pulsar el artículo (sin deslizar) abre la ventana para cambiar nombre, cantidad o sección.
  wrap.querySelector('.entry-main').addEventListener('click', () => {
    if (Math.abs(dx) > 6 || shopMarking.has(id)) return;
    openEditShopItemModal(id);
  });

  return wrap;
}

function openEditShopItemModal(id, skipHistory = false) {
  const item = data.shopping[id];
  if (!item) return;
  const currentCat = item.cat || '📦 Otros';
  openModal(`
    <div class="modal-head">
      <h2>✏️ Editar artículo</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <form id="editShopForm">
      <label style="margin-top:0;">Artículo</label>
      <input type="text" id="editShopText" value="${esc(item.text)}" maxlength="200" required />
      <label>Cantidad</label>
      <input type="text" id="editShopQty" value="${esc(item.qty || '')}" maxlength="60" placeholder="Opcional" />
      <label>Sección del súper</label>
      <select id="editShopCat">
        ${SHOP_AISLES.map(a => `<option value="${esc(a.name)}" ${a.name === currentCat ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
      </select>
      <div class="settings-hint">Si cambias la sección, la app la recordará para la próxima vez.</div>
      <div style="margin-top:16px;">
        <button type="submit" class="btn btn-primary btn-block">Guardar</button>
      </div>
    </form>
  `, { skipHistory, onRestore: () => openEditShopItemModal(id, true) });

  document.getElementById('editShopForm').onsubmit = (e) => {
    e.preventDefault();
    const it = data.shopping[id];
    if (!it) { closeModal(); return; }
    const text = document.getElementById('editShopText').value.trim().slice(0, 200);
    if (!text) return;
    const qty = document.getElementById('editShopQty').value.trim().slice(0, 60);
    const cat = document.getElementById('editShopCat').value;
    const changes = { text, qty, cat };
    Object.assign(it, changes);
    cloudWrite(`shopping/${id}`, 'PATCH', changes);
    if (cat !== currentCat) learnShopCat(text, cat);
    saveLocal();
    closeModal();
    renderShopping();
    toast('Artículo guardado');
  };
}

const shopInputEl = document.getElementById('shopInput');
const shopCatEl = document.getElementById('shopCat');
const autoCatBadgeEl = document.getElementById('autoCatBadge');

shopCatEl.addEventListener('change', () => {
  shopCatManualOverride = true;
  autoCatBadgeEl.classList.remove('visible');
});

const shopDupHintEl = document.getElementById('shopDupHint');
function updateShopDupHint() {
  const val = shopInputEl.value.trim();
  const dup = val ? findPendingShop(val) : null;
  if (dup) {
    const s = dup[1];
    shopDupHintEl.textContent = `⚠️ «${s.text}» ya está en la lista${s.qty ? ` (${s.qty})` : ''}. Si pones cantidad, se sumará.`;
    shopDupHintEl.hidden = false;
  } else {
    shopDupHintEl.hidden = true;
  }
}

// ---- Sugerencias al escribir: lo que soléis comprar ----
// Historial de este móvil (lo añadido a la compra, cuántas veces) + productos de la casa
// («En casa», ingredientes de las recetas, lo que hay en la lista).
const SHOP_HIST_KEY = 'nuestra_cocina_shop_hist_v1';
let shopHist = (() => {
  try { const v = JSON.parse(localStorage.getItem(SHOP_HIST_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; }
  catch (e) { return {}; }
})();

function recordShopHistory(text) {
  const key = norm(text);
  if (!key) return;
  const h = shopHist[key] || { text, n: 0 };
  h.text = text;
  h.n += 1;
  h.last = Date.now();
  shopHist[key] = h;
  // Como mucho 300 productos: se olvidan los menos usados.
  const keys = Object.keys(shopHist);
  if (keys.length > 300) {
    keys.sort((a, b) => (shopHist[a].n - shopHist[b].n) || ((shopHist[a].last || 0) - (shopHist[b].last || 0)))
      .slice(0, keys.length - 300).forEach(k => delete shopHist[k]);
  }
  try { localStorage.setItem(SHOP_HIST_KEY, JSON.stringify(shopHist)); } catch (e) {}
}

function shopSuggestions(query) {
  const q = norm(query);
  if (!q) return [];
  const cands = new Map(); // nombre normalizado → { text, score }
  const add = (text, score) => {
    const t = String(text || '').trim();
    const k = norm(t);
    if (!k || k === q || !k.includes(q)) return;
    const bonus = k.startsWith(q) ? 50 : 0;
    const cur = cands.get(k);
    if (!cur || cur.score < score + bonus) cands.set(k, { text: t, score: score + bonus });
  };
  Object.values(shopHist).forEach(h => add(h.text, 100 + h.n * 10));
  Object.values(data.shopping || {}).forEach(s => s && s.done && add(s.text, 40));
  Object.values(data.inventory.pantry || {}).forEach(p => p && add(p.name, 20));
  Object.values(data.recipes || {}).forEach(r => (r.ingredients || []).forEach(i => add(getIngName(i), 10)));
  return [...cands.values()]
    .filter(c => !findPendingShop(c.text))
    .sort((a, b) => b.score - a.score || a.text.localeCompare(b.text))
    .slice(0, 6);
}

const shopSuggestEl = document.getElementById('shopSuggest');
function renderShopSuggestions() {
  const list = shopSuggestions(shopInputEl.value);
  shopSuggestEl.hidden = !list.length;
  shopSuggestEl.innerHTML = list.map((c, i) => `<button type="button" role="option" data-sug="${i}">${esc(c.text)}</button>`).join('');
  shopSuggestEl.querySelectorAll('[data-sug]').forEach(b => {
    b.onclick = () => {
      shopInputEl.value = list[Number(b.dataset.sug)].text;
      shopInputEl.dispatchEvent(new Event('input'));
      shopSuggestEl.hidden = true;
      document.getElementById('shopQty').focus();
    };
  });
}

shopInputEl.addEventListener('input', () => {
  const val = shopInputEl.value.trim();
  updateShopDupHint();
  renderShopSuggestions();
  if (!val) {
    shopCatManualOverride = false;
    autoCatBadgeEl.classList.remove('visible');
    return;
  }
  if (shopCatManualOverride) return;

  const detected = learnedShopCat(val) || detectShopCat(val);
  if (detected) {
    shopCatEl.value = detected;
    autoCatBadgeEl.classList.add('visible');
  } else {
    shopCatEl.value = '📦 Otros';
    autoCatBadgeEl.classList.remove('visible');
  }
});

document.getElementById('shopForm').onsubmit = (e) => {
  e.preventDefault();
  const text = shopInputEl.value.trim();
  if (!text) return;

  const finalCat = shopCatManualOverride ? shopCatEl.value : guessShopCat(text);
  const qty = document.getElementById('shopQty').value.trim();
  const res = addShoppingItem(text, qty, finalCat);
  // Si se eligió la sección a mano, se recuerda para la próxima vez.
  if (shopCatManualOverride && res.status === 'added') learnShopCat(text, finalCat);
  saveLocal();
  if (res.status === 'dup') toast(`«${res.item.text}» ya estaba en la lista`);
  else if (res.status === 'updated') toast(`«${res.item.text}» ya estaba: ahora ${res.item.qty}`);

  shopInputEl.value = '';
  document.getElementById('shopQty').value = '';
  shopCatManualOverride = false;
  autoCatBadgeEl.classList.remove('visible');
  updateShopDupHint();
  shopSuggestEl.hidden = true;
  renderShopping();
};

document.getElementById('btnClearDone').onclick = () => {
  const deletedBatch = [];
  Object.entries(data.shopping).forEach(([id, item]) => {
    if (item.done) {
      deletedBatch.push({ id, item: { ...item } });
      delete data.shopping[id];
      cloudWrite(`shopping/${id}`, 'DELETE');
    }
  });
  if (!deletedBatch.length) return;
  saveLocal();
  renderShopping();
  showUndoPopup(`🗑️ ${deletedBatch.length} comprados eliminados`, undoShoppingDelete(deletedBatch));
};

