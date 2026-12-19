/* Nuestra Cocina · Inventario: platos hechos, «En casa» (lugar, nivel, caducidad) y qué se puede cocinar.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- RENDER INVENTARIO ----------------
document.querySelectorAll('[data-inv-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    navigateState({ invSubTab: btn.dataset.invTab });
  });
});

// Días que lleva guardado un plato y si conviene comérselo ya.
const FRIDGE_WARN_DAYS = 3;   // en la nevera: 3-4 días como mucho
const FREEZER_WARN_DAYS = 90; // en el congelador: unos 3 meses

function daysSince(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || '')) return null;
  const today = parseDateKey(toDateKey(new Date()));
  return Math.round((today - parseDateKey(dateKey)) / 86400000);
}

function ageText(days) {
  if (days === null) return '';
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 60) return `hace ${days} días`;
  return `hace ${Math.round(days / 30)} meses`;
}

function cookedAgeLevel(c) {
  const days = daysSince(c.date);
  if (days === null) return '';
  const limit = c.location === 'Congelador' ? FREEZER_WARN_DAYS : FRIDGE_WARN_DAYS;
  if (days > limit) return 'old';
  if (days === limit) return 'warn';
  return '';
}

function cookedAgeHtml(c) {
  const days = daysSince(c.date);
  if (days === null) return '';
  const level = cookedAgeLevel(c);
  const tip = level === 'old'
    ? (c.location === 'Congelador' ? ' · mejor gastarlo pronto' : ' · ¿sigue bien?')
    : level === 'warn' ? (c.location === 'Congelador' ? '' : ' · cómelo hoy o congélalo') : '';
  const cls = level === 'old' ? 'age-old' : level === 'warn' ? 'age-warn' : '';
  return ` · <span class="cooked-age ${cls}" title="${esc(formatShortDateKey(c.date))}">${level ? '⚠️ ' : ''}${esc(ageText(days))}${tip}</span>`;
}

function renderInventory() {
  document.querySelectorAll('[data-inv-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.invTab === state.invSubTab);
  });
  ['cooked', 'pantry', 'cookable'].forEach(tab => {
    document.getElementById(`invPanel-${tab}`).style.display = state.invSubTab === tab ? 'block' : 'none';
  });

  const cookedEl = document.getElementById('cookedList');
  // Lo más antiguo primero: es lo que antes hay que comerse.
  const cookedEntries = Object.entries(data.inventory.cooked || {})
    .sort((a, b) => String(a[1].date || '').localeCompare(String(b[1].date || '')));
  document.getElementById('cntInvCooked').textContent = cookedEntries.length;

  cookedEl.innerHTML = '';
  if (cookedEntries.length === 0) {
    cookedEl.innerHTML = '<div class="empty-msg">No hay platos cocinados guardados en nevera o congelador.</div>';
  } else {
    cookedEntries.forEach(([id, c]) => {
      const row = document.createElement('div');
      row.className = 'entry-item';
      const locClass = c.location === 'Congelador' ? 'inv-freezer' : 'inv-fridge';
      const locIcon = c.location === 'Congelador' ? '❄️' : '🧊';
      row.innerHTML = `
        <div class="entry-main">
          <div class="entry-title">${esc(c.title)}</div>
          <div class="entry-meta">
            <span class="inv-badge ${locClass}">${locIcon} ${esc(c.location || 'Nevera')}</span>
            · <strong>${Number(c.portions || 1)} rac.</strong>
            ${cookedAgeHtml(c)}
          </div>
        </div>
        <div class="row-gap" style="gap:4px;">
          <button class="btn btn-ghost btn-xs" data-act="minus" title="Comer 1 ración">-1</button>
          <button class="btn btn-ghost btn-xs" data-act="plus" title="Añadir 1 ración">+1</button>
          <button class="btn btn-soft btn-xs" data-act="sched" title="Poner en calendario">📅</button>
          <button class="btn btn-ghost btn-xs" data-act="del" title="Eliminar">✕</button>
        </div>
      `;
      row.querySelector('[data-act="minus"]').onclick = () => {
        const before = { ...c };
        c.portions = (Number(c.portions) || 1) - 1;
        if (c.portions <= 0) {
          delete data.inventory.cooked[id];
          cloudWrite(`inventory/cooked/${id}`, 'DELETE');
          saveLocal();
          renderInventory();
          showUndoPopup(`🍽️ "${c.title}" terminado`, undoInventoryDelete('cooked', id, before));
          return;
        }
        cloudWrite(`inventory/cooked/${id}`, 'PATCH', { portions: c.portions });
        saveLocal();
        renderInventory();
      };
      row.querySelector('[data-act="plus"]').onclick = () => {
        c.portions = (Number(c.portions) || 1) + 1;
        saveLocal();
        cloudWrite(`inventory/cooked/${id}`, 'PATCH', { portions: c.portions });
        renderInventory();
      };
      row.querySelector('[data-act="sched"]').onclick = () => openQuickScheduleModal(c.title, c.recipeId || '');
      row.querySelector('[data-act="del"]').onclick = () => {
        const snapshot = { ...c };
        delete data.inventory.cooked[id];
        saveLocal();
        cloudWrite(`inventory/cooked/${id}`, 'DELETE');
        renderInventory();
        showUndoPopup(`🗑️ "${c.title}" borrado`, undoInventoryDelete('cooked', id, snapshot));
      };
      cookedEl.appendChild(row);
    });
  }

  const pantryEntries = Object.entries(data.inventory.pantry || {});
  const pantryNames = pantryEntries.map(([, p]) => p?.name || '').filter(Boolean);
  document.getElementById('cntInvPantry').textContent = pantryEntries.length;

  // Atajos: solo los que aún no tenemos (lo que ya hay se ve en la lista de abajo).
  const quickEl = document.getElementById('pantryQuickChips');
  quickEl.innerHTML = '';
  QUICK_PANTRY.filter(qName => !pantryNames.some(n => sameProduct(n, qName))).forEach(qName => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = '+ ' + qName;
    chip.onclick = () => toggleQuickPantry(qName);
    quickEl.appendChild(chip);
  });
  quickEl.hidden = !quickEl.children.length;
  renderPantryList(pantryEntries);

  const autoEl = document.getElementById('autoCookableList');
  autoEl.innerHTML = '';
  const recEntries = Object.entries(data.recipes || {});
  let scored = [];

  if (recEntries.length === 0) {
    autoEl.innerHTML = '<div class="empty-msg">Añade recetas en la pestaña Recetas para calcular cuáles puedes cocinar.</div>';
  } else if (pantryNames.length === 0) {
    autoEl.innerHTML = '<div class="empty-msg">Marca en "🥦 En casa" los ingredientes que tienes para ver qué recetas puedes cocinar.</div>';
  } else {
    scored = recEntries.map(([id, r]) => {
      const ings = (r.ingredients || []).filter(i => !/^(sal|agua|pimienta|aceite)\b/i.test(norm(getIngName(i))));
      const missing = [];
      let matched = 0;
      ings.forEach(ing => {
        const ingName = getIngName(ing);
        const hit = pantryNames.some(n => sameProduct(n, ingName));
        if (hit) matched++;
        else missing.push(ing);
      });
      return { id, r, total: ings.length, matched, missing };
    }).filter(x => x.total > 0 && x.matched > 0)
      .sort((a, b) => a.missing.length - b.missing.length || b.matched - a.matched);

    if (scored.length === 0) {
      autoEl.innerHTML = '<div class="empty-msg">Ninguna receta coincide todavía con los ingredientes marcados en "🥦 En casa".</div>';
    } else {
      scored.forEach(item => {
        const row = document.createElement('div');
        row.className = 'entry-item';
        const isReady = item.missing.length === 0;
        const missingLabels = item.missing.map(getIngName);
        row.innerHTML = `
          <div class="entry-main">
            <div class="entry-title entry-link">${esc(item.r.title)}</div>
            <div class="entry-meta">
              <span class="inv-badge ${isReady ? 'inv-ready' : 'inv-almost'}">
                ${isReady ? '✅ Listo para cocinar' : `🟡 Falta ${item.missing.length}`}
              </span>
              ${!isReady ? ` · <span style="color:var(--muted)">${esc(missingLabels.slice(0, 2).join(', '))}${missingLabels.length > 2 ? '...' : ''}</span>` : ''}
            </div>
          </div>
          <div class="row-gap" style="gap:4px;">
            ${!isReady ? `<button class="btn btn-soft btn-xs" data-act="buy" title="Enviar lo que falta a la compra">+🛒</button>` : ''}
            <button class="btn btn-green btn-xs" data-act="cooked" title="Marcar como cocinado">🍳</button>
          </div>
        `;
        row.querySelector('.entry-title').onclick = () => openRecipeDetail(item.id);
        const buyBtn = row.querySelector('[data-act="buy"]');
        if (buyBtn) buyBtn.onclick = () => {
          let added = 0, already = 0;
          item.missing.forEach(ing => {
            const name = getIngName(ing) || formatIng(ing);
            // Pulsar dos veces no repite: lo que ya está pendiente en la lista no se vuelve a añadir.
            const res = addShoppingItem(name, findPendingShop(name) ? '' : getIngQtyText(ing));
            if (res.status === 'added') added++; else already++;
          });
          saveLocal();
          renderShopping();
          toast(shopAddSummary(added, already));
        };
        row.querySelector('[data-act="cooked"]').onclick = () => openAddCookedModal(item.r.title, item.id);
        autoEl.appendChild(row);
      });
    }
  }

  const cookEl = document.getElementById('cookableList');
  const cookEntries = Object.entries(data.inventory.cookable || {});
  document.getElementById('cntInvCookable').textContent = scored.length + cookEntries.length;

  cookEl.innerHTML = cookEntries.length ? '' : '<div class="empty-msg" style="padding:6px;">Sin platos apuntados manualmente.</div>';
  cookEntries.forEach(([id, item]) => {
    const row = document.createElement('div');
    row.className = 'entry-item';
    row.innerHTML = `
      <div class="entry-main">
        <div class="entry-title">${esc(item.title)}</div>
        <div class="entry-meta">por ${esc(item.author || 'Casa')}</div>
      </div>
      <div class="row-gap" style="gap:4px;">
        <button class="btn btn-green btn-xs" data-act="done" title="¡Ya cocinado! Pasar a platos hechos">🍳 ¡Hecho!</button>
        <button class="btn btn-soft btn-xs" data-act="sched" title="Programar">📅</button>
        <button class="btn btn-ghost btn-xs" data-act="del">✕</button>
      </div>
    `;
    row.querySelector('[data-act="done"]').onclick = () => {
      // Solo se quita de la lista cuando se guarda el plato (si se cierra la ventana, se queda).
      openAddCookedModal(item.title, '', false, () => {
        if (!data.inventory.cookable[id]) return;
        delete data.inventory.cookable[id];
        cloudWrite(`inventory/cookable/${id}`, 'DELETE');
        saveLocal();
      });
    };
    row.querySelector('[data-act="sched"]').onclick = () => openQuickScheduleModal(item.title, '');
    row.querySelector('[data-act="del"]').onclick = () => {
      const snapshot = { ...item };
      delete data.inventory.cookable[id];
      saveLocal();
      cloudWrite(`inventory/cookable/${id}`, 'DELETE');
      renderInventory();
      showUndoPopup(`🗑️ "${item.title}" borrado`, undoInventoryDelete('cookable', id, snapshot));
    };
    cookEl.appendChild(row);
  });
}

// ---------------- INVENTARIO DINÁMICO ----------------
// Comparar productos por palabras: «Huevos» = «Huevo», «Tomate» ⊂ «Tomates maduros»,
// pero «Leche entera» ≠ «Leche desnatada» y «Pan» ≠ «Panceta».
const PRODUCT_STOPWORDS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'con', 'sin', 'y', 'e', 'en', 'a', 'al', 'para', 'un', 'una', 'unos', 'unas']);

function productKey(word) {
  let w = stemEs(word);
  if (w.length > 3 && /[aeo]$/.test(w)) w = w.slice(0, -1);
  return w;
}

function productWords(name) {
  return norm(name).split(/[^a-z0-9]+/)
    .filter(w => w && !/^\d/.test(w) && !PRODUCT_STOPWORDS.has(w))
    .map(productKey);
}

// Mismo producto si todas las palabras del nombre más corto están en el más largo.
function sameProduct(a, b) {
  const wa = new Set(productWords(a));
  const wb = new Set(productWords(b));
  if (!wa.size || !wb.size) return false;
  const [small, big] = wa.size <= wb.size ? [wa, wb] : [wb, wa];
  for (const w of small) if (!big.has(w)) return false;
  return true;
}

function findPantryMatches(name) {
  return Object.entries(data.inventory.pantry || {}).filter(([, p]) => p && sameProduct(p.name, name));
}

// ---------------- COMPRA SIN REPETIDOS ----------------
// Mismo producto exacto (mismas palabras, sin importar plurales): «Huevos» = «huevo»,
// pero «Leche» ≠ «Leche desnatada».
function sameExactProduct(a, b) {
  const wa = new Set(productWords(a));
  const wb = new Set(productWords(b));
  if (!wa.size || wa.size !== wb.size) return norm(a) === norm(b) && Boolean(norm(a));
  for (const w of wa) if (!wb.has(w)) return false;
  return true;
}

function findPendingShop(name) {
  return Object.entries(data.shopping || {}).find(([, s]) => s && !s.done && sameExactProduct(s.text, name)) || null;
}

// Añade a la compra sin repetir. Si ya está pendiente, solo suma la cantidad nueva (si la hay).
// Devuelve { status: 'added' | 'updated' | 'dup', id, item }. No llama a saveLocal ni pinta.
// ---- Sumar cantidades: «1 kg» + «500 g» = «1,5 kg»; «2 latas» + «1 lata» = «3 latas» ----
// Lo que no se puede sumar (2 latas + 300 g, «un poco») se junta con «+».
const QTY_MASS = { g: 1, gr: 1, grs: 1, gramo: 1, gramos: 1, kg: 1000, kilo: 1000, kilos: 1000 };
const QTY_VOL = { ml: 1, cl: 10, l: 1000, litro: 1000, litros: 1000 };
const QTY_COUNT = new Set(['', 'ud', 'uds', 'u', 'unidad', 'unidades']);

function parseQtyPart(text) {
  const m = String(text || '').trim().match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)\s*([a-záéíóúñ]*)\.?$/i);
  if (!m) return null;
  const n = parseQty(m[1]);
  if (n === null) return null;
  const word = m[2].toLowerCase();
  if (QTY_MASS[word]) return { family: 'masa', n: n * QTY_MASS[word] };
  if (QTY_VOL[word]) return { family: 'volumen', n: n * QTY_VOL[word] };
  if (QTY_COUNT.has(word)) return { family: 'ud', n };
  return { family: 'palabra:' + stemEs(norm(word)), n, word: m[2] };
}

function sumQtyTexts(a, b) {
  const totals = new Map(); // familia → { n, word }
  const loose = [];         // trozos que no se pueden sumar
  [a, b].join(' + ').split('+').map(s => s.trim()).filter(Boolean).forEach(part => {
    const p = parseQtyPart(part);
    if (!p) { if (!loose.includes(part)) loose.push(part); return; }
    const cur = totals.get(p.family);
    if (cur) {
      cur.n += p.n;
      if ((p.word || '').length > cur.word.length) cur.word = p.word; // «latas» mejor que «lata»
    } else totals.set(p.family, { n: p.n, word: p.word || '' });
  });
  const parts = [...totals.entries()].map(([family, t]) => {
    if (family === 'masa') return t.n >= 1000 ? `${formatQty(t.n / 1000)} kg` : `${formatQty(t.n)} g`;
    if (family === 'volumen') return t.n >= 1000 ? `${formatQty(t.n / 1000)} l` : `${formatQty(t.n)} ml`;
    if (family === 'ud') return formatQty(t.n);
    return `${formatQty(t.n)} ${t.word}`;
  });
  return [...parts, ...loose].join(' + ');
}

function addShoppingItem(text, qty = '', cat = '') {
  const name = String(text || '').trim().slice(0, 200);
  qty = String(qty || '').trim();
  const dup = findPendingShop(name);
  if (dup) {
    const [sid, s] = dup;
    if (qty && qty !== s.qty) {
      s.qty = sumQtyTexts(s.qty, qty).slice(0, 60);
      cloudWrite(`shopping/${sid}`, 'PATCH', { qty: s.qty });
      return { status: 'updated', id: sid, item: s };
    }
    return { status: 'dup', id: sid, item: s };
  }
  const id = uid();
  const item = { text: name, qty: qty.slice(0, 60), cat: cat || guessShopCat(name), done: false, author: cfg.userName || 'Yo' };
  recordShopHistory(name);
  queueShopAddedNotice(name);
  data.shopping[id] = item;
  cloudWrite(`shopping/${id}`, 'PUT', item);
  return { status: 'added', id, item };
}

function shopAddSummary(added, already) {
  if (!added && !already) return 'No se seleccionó ninguno';
  const parts = [];
  if (added) parts.push(`🛒 ${added} añadido${added === 1 ? '' : 's'} a la compra`);
  if (already) parts.push(`${already} ya estaba${already === 1 ? '' : 'n'} en la lista`);
  return parts.join(' · ');
}

// ---------------- «EN CASA»: LUGAR, TIPO Y NIVEL ----------------
// Cada producto: { name, author, addedAt, lugar?: nevera|despensa|congelador, cat?: sección, nivel?: 'poco' }.
// Si no tiene lugar o sección guardados, la app los adivina (así lo antiguo también sale ordenado).
const PANTRY_PLACES = [
  { key: 'nevera', label: 'Nevera', icon: '🧊' },
  { key: 'despensa', label: 'Despensa', icon: '🥫' },
  { key: 'congelador', label: 'Congelador', icon: '❄️' }
];
const FRIDGE_PRODUCE_RE = /\b(lechuga|escarola|canonigo|rucula|espinaca|acelga|fresa|frambuesa|arandano|mora|uva|cereza|kiwi|champinon|seta|calabacin|pepino|pimiento|brocoli|coliflor|zanahoria|esparrago|apio|perejil|cilantro|albahaca|limon|lima)\b/;
let pantryFilter = 'todo'; // todo | nevera | despensa | congelador | poco

function guessPantryPlace(name, cat) {
  const s = norm(name);
  if (/\b(congelad\w*|helado\w*|hielo)\b/.test(s)) return 'congelador';
  if (cat === '🥛 Lácteos y Nevera' || cat === '🥩 Carne y Pescado') return 'nevera';
  if (cat === '🥦 Fruta y Verdura') {
    const sing = s.split(/\s+/).map(stemEs).join(' ');
    return FRIDGE_PRODUCE_RE.test(s) || FRIDGE_PRODUCE_RE.test(sing) ? 'nevera' : 'despensa';
  }
  return 'despensa';
}
function pantryCat(p) {
  return p && p.cat && SHOP_AISLES.some(a => a.name === p.cat) ? p.cat : guessShopCat(p?.name || '');
}
function pantryPlace(p) {
  return p && PANTRY_PLACES.some(x => x.key === p.lugar) ? p.lugar : guessPantryPlace(p?.name || '', pantryCat(p));
}
function placeInfo(key) { return PANTRY_PLACES.find(x => x.key === key) || PANTRY_PLACES[1]; }

// Crea un producto en «En casa». Si se está viendo un lugar concreto, va a ese lugar.
function addPantryItem(name, extra = {}) {
  const id = uid();
  const item = { name: String(name).trim().slice(0, 200), author: cfg.userName || 'Yo', addedAt: Date.now(), ...extra };
  if (!item.lugar && PANTRY_PLACES.some(x => x.key === pantryFilter)) item.lugar = pantryFilter;
  data.inventory.pantry[id] = item;
  cloudWrite(`inventory/pantry/${id}`, 'PUT', item);
  return id;
}

// Al marcar un artículo como comprado: entra en «En casa» (salvo Hogar).
// Si ya estaba con «queda poco», vuelve a «hay». Devuelve el nombre o '' si no cambia nada.
function addBoughtToPantry(shopId, item) {
  const name = String(item?.text || '').trim();
  if (!name) return '';
  const cat = item.cat || guessShopCat(name);
  if (cat === '🧼 Hogar') return '';
  const matches = findPantryMatches(name);
  if (matches.length) {
    let refilled = false;
    matches.forEach(([pid, p]) => {
      if (p.nivel === 'poco') {
        p.nivel = null;
        p.refillFrom = shopId;
        cloudWrite(`inventory/pantry/${pid}`, 'PATCH', { nivel: null, refillFrom: shopId });
        refilled = true;
      }
    });
    return refilled ? name : '';
  }
  addPantryItem(name, { fromShop: shopId, cat, lugar: guessPantryPlace(name, cat) });
  return name;
}

// Al devolver un artículo a pendiente: se deshace lo que hizo addBoughtToPantry.
function removeUnboughtFromPantry(shopId) {
  let removed = false;
  Object.entries(data.inventory.pantry || {}).forEach(([pid, p]) => {
    if (p && p.fromShop === shopId) {
      delete data.inventory.pantry[pid];
      cloudWrite(`inventory/pantry/${pid}`, 'DELETE');
      removed = true;
    } else if (p && p.refillFrom === shopId) {
      p.nivel = 'poco';
      delete p.refillFrom;
      cloudWrite(`inventory/pantry/${pid}`, 'PATCH', { nivel: 'poco', refillFrom: null });
      removed = true;
    }
  });
  return removed;
}

function toggleQuickPantry(name) {
  const existing = findPantryMatches(name);
  if (existing.length) { markPantryOut(existing[0][0]); return; }
  const newId = addPantryItem(name);
  saveLocal();
  renderInventory();
  toast(`🥦 ${name} en ${placeInfo(pantryPlace(data.inventory.pantry[newId])).label.toLowerCase()}`);
}

// ---- Caducidad (opcional) de lo que hay en casa: p.caduca = 'AAAA-MM-DD' ----
const EXPIRY_SOON_DAYS = 3;
function daysUntil(dateKey) {
  const d = daysSince(dateKey);
  return d === null ? null : -d;
}
// '' | 'pronto' (hoy o en los próximos días) | 'caducado'
function expiryLevel(p) {
  const left = p && p.caduca ? daysUntil(p.caduca) : null;
  if (left === null) return '';
  if (left < 0) return 'caducado';
  if (left <= EXPIRY_SOON_DAYS) return 'pronto';
  return '';
}
function expiryText(p) {
  const left = p && p.caduca ? daysUntil(p.caduca) : null;
  if (left === null) return '';
  if (left < 0) return left === -1 ? 'caducó ayer' : `caducado hace ${-left} días`;
  if (left === 0) return 'caduca hoy';
  if (left === 1) return 'caduca mañana';
  if (left <= EXPIRY_SOON_DAYS) return `caduca en ${left} días`;
  return `cad. ${new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(parseDateKey(p.caduca))}`;
}
// Para ordenar: lo caducado y lo que caduca antes, arriba.
function expirySortKey(p) {
  const left = p && p.caduca ? daysUntil(p.caduca) : null;
  return left === null ? 9999 : left;
}

function renderPantryList(entries) {
  const counts = { todo: entries.length, poco: 0, caduca: 0 };
  PANTRY_PLACES.forEach(pl => { counts[pl.key] = 0; });
  entries.forEach(([, p]) => {
    counts[pantryPlace(p)]++;
    if (p.nivel === 'poco') counts.poco++;
    if (expiryLevel(p)) counts.caduca++;
  });
  if (pantryFilter === 'poco' && !counts.poco) pantryFilter = 'todo';
  if (pantryFilter === 'caduca' && !counts.caduca) pantryFilter = 'todo';

  const filterEl = document.getElementById('pantryFilter');
  const filters = [
    { key: 'todo', label: 'Todo', icon: '🏠' },
    ...PANTRY_PLACES,
    ...(counts.poco ? [{ key: 'poco', label: 'Poco', icon: '⚠️' }] : []),
    ...(counts.caduca ? [{ key: 'caduca', label: 'Caduca', icon: '⏳' }] : [])
  ];
  filterEl.innerHTML = filters.map(f => `
    <button type="button" role="tab" class="pantry-place ${pantryFilter === f.key ? 'active' : ''} ${f.key === 'poco' || f.key === 'caduca' ? 'is-low' : ''}" data-pantry-filter="${f.key}" aria-selected="${pantryFilter === f.key}">
      <span class="pp-icon">${f.icon}</span><span class="pp-label">${esc(f.label)}</span><span class="pp-count">${counts[f.key] || 0}</span>
    </button>`).join('');
  filterEl.querySelectorAll('[data-pantry-filter]').forEach(b => {
    b.onclick = () => { pantryFilter = b.dataset.pantryFilter; renderInventory(); };
  });

  const place = PANTRY_PLACES.find(x => x.key === pantryFilter);
  document.getElementById('pantryInput').placeholder = place
    ? `Añadir a ${place.label.toLowerCase()}: huevos, pollo...`
    : 'Ej. huevos, patatas, pollo, arroz...';
  document.getElementById('pantryAddHint').textContent = place
    ? `Lo que añadas ahora irá a ${place.icon} ${place.label}.`
    : 'Separa varios con comas. La app adivina si va a la nevera, la despensa o el congelador.';

  const listEl = document.getElementById('pantryList');
  listEl.innerHTML = '';
  const shown = entries.filter(([, p]) =>
    pantryFilter === 'todo' ? true
      : pantryFilter === 'poco' ? p.nivel === 'poco'
        : pantryFilter === 'caduca' ? Boolean(expiryLevel(p))
          : pantryPlace(p) === pantryFilter);
  if (!shown.length) {
    listEl.innerHTML = `<div class="empty-msg">${entries.length
      ? 'Aquí no hay nada guardado.'
      : 'Aún no habéis apuntado nada. Lo que marquéis como comprado en la compra aparecerá aquí solo.'}</div>`;
    return;
  }

  SHOP_AISLES.forEach(aisle => {
    // Primero lo que caduca pronto (o ya caducó), luego lo que queda poco, luego por nombre.
    const items = shown.filter(([, p]) => pantryCat(p) === aisle.name)
      .sort((a, b) => (expiryLevel(a[1]) ? 0 : 1) - (expiryLevel(b[1]) ? 0 : 1)
        || expirySortKey(a[1]) - expirySortKey(b[1])
        || (a[1].nivel === 'poco' ? 0 : 1) - (b[1].nivel === 'poco' ? 0 : 1)
        || String(a[1].name || '').localeCompare(String(b[1].name || '')));
    if (!items.length) return;
    const group = document.createElement('div');
    group.className = 'aisle-group';
    group.innerHTML = `
      <div class="aisle-header" style="--aisle-color: ${aisle.color};">
        <span>${esc(aisle.name)}</span><span class="aisle-count">${items.length}</span>
      </div>`;
    items.forEach(([id, p]) => group.appendChild(buildPantryRow(id, p)));
    listEl.appendChild(group);
  });
}

function buildPantryRow(id, p) {
  const low = p.nivel === 'poco';
  const pl = placeInfo(pantryPlace(p));
  const days = p.addedAt ? daysSince(toDateKey(new Date(p.addedAt))) : null;
  const row = document.createElement('div');
  row.className = 'pantry-item' + (low ? ' is-low' : '') + (expiryLevel(p) === 'caducado' ? ' is-caducado' : '');
  row.innerHTML = `
    <div class="entry-main" role="button" tabindex="0" title="Editar">
      <div class="entry-title">${esc(p.name)}</div>
      <div class="entry-meta">
        ${PANTRY_PLACES.some(x => x.key === pantryFilter) ? '' : `<span>${pl.icon} ${esc(pl.label)}</span>`}
        ${days !== null && !p.caduca ? `<span>${esc(ageText(days))}</span>` : ''}
        ${p.caduca ? `<span class="pantry-expiry ${expiryLevel(p) ? 'is-' + expiryLevel(p) : ''}">⏳ ${esc(expiryText(p))}</span>` : ''}
        ${low ? '<span class="pantry-low-badge">⚠️ Queda poco</span>' : ''}
      </div>
    </div>
    <div class="pantry-level" aria-hidden="true"><span class="on"></span><span class="${low ? '' : 'on'}"></span><span class="${low ? '' : 'on'}"></span></div>
    <button type="button" class="btn btn-xs ${low ? 'btn-soft' : 'btn-ghost'}" data-act="low">${low ? '👍 Hay' : '🤏 Poco'}</button>
    <button type="button" class="btn btn-xs btn-ghost" data-act="out" title="Se acabó">🚫 Se acabó</button>
  `;
  const main = row.querySelector('.entry-main');
  main.onclick = () => openEditPantryModal(id);
  main.onkeydown = (e) => { if (e.key === 'Enter') openEditPantryModal(id); };
  row.querySelector('[data-act="low"]').onclick = () => (low ? setPantryLevel(id, null) : markPantryLow(id));
  row.querySelector('[data-act="out"]').onclick = () => markPantryOut(id);
  return row;
}

function setPantryLevel(id, nivel) {
  const p = data.inventory.pantry[id];
  if (!p) return;
  p.nivel = nivel || null;
  if (!p.nivel) delete p.nivel;
  cloudWrite(`inventory/pantry/${id}`, 'PATCH', { nivel: nivel || null });
  saveLocal();
  renderInventory();
}

// «Queda poco»: lo marca y pregunta si va a la compra.
function markPantryLow(id) {
  const p = data.inventory.pantry[id];
  if (!p) return;
  setPantryLevel(id, 'poco');
  afterModalClosed(() => askAddToShopping([{ name: p.name, cat: pantryCat(p) }], {
    title: `🤏 Queda poco de ${p.name}`,
    onAlready: () => toast(`⚠️ Queda poco · ${p.name} ya está en la compra`)
  }));
}

// «Se acabó»: sale de «En casa» (con Deshacer) y pregunta si va a la compra.
function markPantryOut(id) {
  const p = data.inventory.pantry[id];
  if (!p) return;
  const snapshot = { ...p };
  delete data.inventory.pantry[id];
  cloudWrite(`inventory/pantry/${id}`, 'DELETE');
  saveLocal();
  renderInventory();
  const restore = undoInventoryDelete('pantry', id, snapshot);
  const inList = Boolean(findPendingShop(p.name));
  // El «Deshacer» sale ya, por si se cierra la pregunta sin contestar.
  showUndoPopup(inList ? `🚫 ${p.name} se acabó · ya estaba en la compra` : `🚫 ${p.name} quitado de En casa`, restore);
  if (inList) return;
  afterModalClosed(() => askAddToShopping([{ name: p.name, cat: pantryCat(p) }], {
    title: `🚫 Se acabó: ${p.name}`,
    onDone: (addedIds) => {
      if (!addedIds.length) return;
      showUndoPopup(`🛒 ${p.name} añadido a la compra`, () => {
        addedIds.forEach(sid => { delete data.shopping[sid]; cloudWrite(`shopping/${sid}`, 'DELETE'); });
        restore();
        renderShopping();
      });
    }
  }));
}

// Abre algo justo después de cerrar una ventana, cuando el móvil ya ha hecho el «atrás» del historial.
function afterModalClosed(fn) {
  let waited = 0;
  const tick = () => {
    if (ignoreNextPopCount > 0 && waited < 600) { waited += 30; setTimeout(tick, 30); return; }
    fn();
  };
  setTimeout(tick, 0); // siempre después de lo que se esté haciendo ahora (p. ej. cerrar la ventana)
}

// Pregunta si añadir a la compra. items: [{ name, cat }]. Lo que ya está en la lista no se pregunta.
// opts: { title, intro, onAlready(), onDone(addedShopIds) }
function askAddToShopping(items, opts = {}, skipHistory = false) {
  const pending = items.filter(it => it.name && !findPendingShop(it.name));
  const already = items.length - pending.length;
  if (!pending.length) { if (opts.onAlready) opts.onAlready(); else if (already) toast('🛒 Ya está en la lista de la compra'); return; }
  const single = pending.length === 1;
  let answered = false;
  const finish = (ids) => {
    if (answered) return;
    answered = true;
    if (opts.onDone) opts.onDone(ids);
    else if (ids.length) toast(shopAddSummary(ids.length, 0));
  };
  openModal(`
    <div class="modal-head">
      <h2>${esc(opts.title || '🛒 ¿A la compra?')}</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p style="margin-top:0;">${single
      ? `¿Añado <strong>${esc(pending[0].name)}</strong> a la lista de la compra?`
      : esc(opts.intro || '¿Añado estos productos a la lista de la compra?')}</p>
    ${single ? '' : `<div style="max-height:40vh; overflow-y:auto; margin-bottom:10px;">${pending.map((it, i) => `
      <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
        <div class="row-gap" style="flex:1;">
          <input type="checkbox" class="check-box ask-shop-pick" data-idx="${i}" checked />
          <span>${esc(it.name)}</span>
        </div>
        <span class="cat-tag">${esc(it.cat || guessShopCat(it.name))}</span>
      </label>`).join('')}</div>`}
    ${already ? `<p class="settings-hint">${already === 1 ? '1 ya estaba' : `${already} ya estaban`} en la lista.</p>` : ''}
    <div class="row-gap" style="margin-top:12px;">
      <button type="button" class="btn btn-ghost" id="btnAskShopNo" style="flex:1;">No, gracias</button>
      <button type="button" class="btn btn-primary" id="btnAskShopYes" style="flex:1.4;">🛒 Sí, añadir</button>
    </div>
  `, { skipHistory, onRestore: () => askAddToShopping(items, opts, true) });

  // Cerrar con la ✕ o tocando fuera cuenta como «No».
  const prevClose = sheet.querySelector('[data-close-modal]');
  if (prevClose) prevClose.onclick = () => { closeModal(); finish([]); };
  document.getElementById('btnAskShopNo').onclick = () => { closeModal(); finish([]); };
  document.getElementById('btnAskShopYes').onclick = () => {
    const chosen = single ? pending : [...sheet.querySelectorAll('.ask-shop-pick:checked')].map(cb => pending[Number(cb.dataset.idx)]);
    const ids = [];
    chosen.forEach(it => {
      const res = addShoppingItem(it.name, '', it.cat || '');
      if (res.status === 'added') ids.push(res.id);
    });
    saveLocal();
    closeModal();
    renderShopping();
    finish(ids);
  };
}

function openEditPantryModal(id, skipHistory = false) {
  const p = data.inventory.pantry[id];
  if (!p) return;
  const cat = pantryCat(p);
  const lugar = pantryPlace(p);
  openModal(`
    <div class="modal-head">
      <h2>✏️ ${esc(p.name)}</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <form id="pantryEditForm">
      <label>Producto</label>
      <input type="text" id="pantryEditName" value="${esc(p.name)}" maxlength="200" required />
      <label>Dónde está</label>
      <div class="seg-toggle" id="pantryEditPlace" style="grid-template-columns:repeat(3,1fr); margin-bottom:0;">
        ${PANTRY_PLACES.map(pl => `<button type="button" class="seg-btn ${pl.key === lugar ? 'active' : ''}" data-place="${pl.key}">${pl.icon} ${esc(pl.label)}</button>`).join('')}
      </div>
      <label>Tipo</label>
      <select id="pantryEditCat">
        ${SHOP_AISLES.map(a => `<option value="${esc(a.name)}" ${a.name === cat ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
      </select>
      <label>Cuánto queda</label>
      <div class="seg-toggle" id="pantryEditLevel" style="grid-template-columns:1fr 1fr; margin-bottom:0;">
        <button type="button" class="seg-btn ${p.nivel === 'poco' ? '' : 'active'}" data-level="">👍 Hay</button>
        <button type="button" class="seg-btn ${p.nivel === 'poco' ? 'active' : ''}" data-level="poco">🤏 Queda poco</button>
      </div>
      <label>⏳ Caduca el (opcional)</label>
      <div class="row-gap">
        <input type="date" id="pantryEditCaduca" value="${esc(p.caduca || '')}" style="flex:1;" />
        <button type="button" class="btn btn-ghost btn-xs" id="btnPantryNoCaduca">Quitar</button>
      </div>
      <p class="settings-hint">${p.addedAt ? `En casa desde ${esc(ageText(daysSince(toDateKey(new Date(p.addedAt)))))}` : ''}${p.author ? ` · lo apuntó ${esc(p.author)}` : ''}</p>
      <div class="row-gap" style="margin-top:14px;">
        <button type="button" class="btn btn-ghost" id="btnPantryOut">🚫 Se acabó</button>
        <button type="submit" class="btn btn-primary" style="flex:1;">Guardar</button>
      </div>
    </form>
  `, { skipHistory, onRestore: () => openEditPantryModal(id, true) });

  let place = lugar;
  let level = p.nivel === 'poco' ? 'poco' : '';
  sheet.querySelectorAll('#pantryEditPlace [data-place]').forEach(b => {
    b.onclick = () => { place = b.dataset.place; sheet.querySelectorAll('#pantryEditPlace .seg-btn').forEach(x => x.classList.toggle('active', x === b)); };
  });
  sheet.querySelectorAll('#pantryEditLevel [data-level]').forEach(b => {
    b.onclick = () => { level = b.dataset.level; sheet.querySelectorAll('#pantryEditLevel .seg-btn').forEach(x => x.classList.toggle('active', x === b)); };
  });
  document.getElementById('btnPantryOut').onclick = () => { closeModal(); markPantryOut(id); };
  document.getElementById('btnPantryNoCaduca').onclick = () => { document.getElementById('pantryEditCaduca').value = ''; };
  document.getElementById('pantryEditForm').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('pantryEditName').value.trim();
    if (!name) return;
    const newCat = document.getElementById('pantryEditCat').value;
    const becameLow = level === 'poco' && p.nivel !== 'poco';
    const caduca = /^\d{4}-\d{2}-\d{2}$/.test(document.getElementById('pantryEditCaduca').value) ? document.getElementById('pantryEditCaduca').value : null;
    const changes = { name, cat: newCat, lugar: place, nivel: level || null, caduca };
    Object.assign(p, changes);
    if (!p.nivel) delete p.nivel;
    if (!p.caduca) delete p.caduca;
    cloudWrite(`inventory/pantry/${id}`, 'PATCH', changes);
    if (newCat !== cat) learnShopCat(name, newCat);
    saveLocal();
    closeModal();
    renderInventory();
    if (becameLow) markPantryLow(id);
    else toast('Cambios guardados');
  };
}

document.getElementById('pantryForm').onsubmit = (e) => {
  e.preventDefault();
  const raw = document.getElementById('pantryInput').value.trim();
  if (!raw) return;
  const added = [], already = [];
  raw.split(',').map(s => s.trim()).filter(Boolean).forEach(name => {
    const matches = findPantryMatches(name);
    if (matches.length) {
      already.push(name);
      // Si quedaba poco y lo volvéis a apuntar, es que ya hay otra vez.
      matches.forEach(([pid, p]) => { if (p.nivel === 'poco') setPantryLevel(pid, null); });
    } else {
      addPantryItem(name);
      added.push(name);
    }
  });
  document.getElementById('pantryInput').value = '';
  saveLocal();
  renderInventory();
  if (added.length === 1 && !already.length) {
    const p = Object.values(data.inventory.pantry).find(x => x.name === added[0]);
    const pl = placeInfo(pantryPlace(p));
    toast(`${pl.icon} ${added[0]} en ${pl.label.toLowerCase()} · tócalo para cambiarlo`);
  } else if (added.length || already.length) {
    toast([added.length ? `🥦 ${added.length} añadido${added.length === 1 ? '' : 's'}` : '', already.length ? `${already.length} ya estaba${already.length === 1 ? '' : 'n'}` : ''].filter(Boolean).join(' · '));
  }
};

document.getElementById('cookableForm').onsubmit = (e) => {
  e.preventDefault();
  const title = document.getElementById('cookableInput').value.trim().slice(0, 200);
  if (!title) return;
  const id = uid();
  const item = { title, author: cfg.userName || 'Yo' };
  data.inventory.cookable[id] = item;
  saveLocal();
  cloudWrite(`inventory/cookable/${id}`, 'PUT', item);
  document.getElementById('cookableInput').value = '';
  renderInventory();
};

document.getElementById('btnNewCooked').onclick = () => openAddCookedModal();

