/* Nuestra Cocina · Recetas y ventanas: lista de recetas, ventanas (atrás del móvil), añadir al calendario, platos hechos, modo cocina y formulario de receta.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- RENDER RECETAS (MULTI-TAG) ----------------
function toggleRecipeFilterTag(tag) {
  const idx = state.recipeTags.indexOf(tag);
  if (idx >= 0) state.recipeTags.splice(idx, 1);
  else state.recipeTags.push(tag);
  renderRecipes();
}

function renderRecipes() {
  const usageMap = getTagUsageMap();
  const usedTags = Array.from(usageMap.keys()).sort((a, b) => (usageMap.get(b) - usageMap.get(a)) || a.localeCompare(b));
  const quickTags = [...new Set([...state.recipeTags, ...usedTags])];

  const summaryEl = document.getElementById('recipeFilterSummary');
  const clearBtn = document.getElementById('btnClearRecipeTags');
  const toggleAllBtn = document.getElementById('btnToggleAllRecipeTags');
  const drawerEl = document.getElementById('recipeTagDrawer');
  const chipsEl = document.getElementById('recipeTagChips');

  summaryEl.textContent = state.recipeTags.length
    ? `Filtrando por ${state.recipeTags.length} tag${state.recipeTags.length === 1 ? '' : 's'}`
    : 'Filtrar por tags (puedes elegir varios)';
  clearBtn.style.display = state.recipeTags.length ? 'inline-flex' : 'none';
  toggleAllBtn.textContent = state.showAllRecipeTags ? '🏷️ Ocultar tags' : '🏷️ Todos los tags';

  chipsEl.innerHTML = '';
  if (quickTags.length === 0) {
    const hint = document.createElement('span');
    hint.style.cssText = 'font-size:0.78rem; color:var(--muted); padding:4px 0;';
    hint.textContent = 'Aún no hay tags asignados en tus recetas.';
    chipsEl.appendChild(hint);
  } else {
    quickTags.forEach(tag => {
      const isActive = state.recipeTags.includes(tag);
      const cnt = usageMap.get(tag) || 0;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip' + (isActive ? ' active' : '');
      chip.textContent = `${tag}${cnt ? ` (${cnt})` : ''}`;
      chip.onclick = () => toggleRecipeFilterTag(tag);
      chipsEl.appendChild(chip);
    });
  }

  if (state.showAllRecipeTags) {
    drawerEl.style.display = 'block';
    drawerEl.innerHTML = '';
    const custom = getCustomTags();
    const groups = custom.length
      ? [...RECIPE_TAG_GROUPS, { label: 'Personalizados', tags: custom }]
      : RECIPE_TAG_GROUPS;

    groups.forEach(grp => {
      const gt = document.createElement('div');
      gt.className = 'tag-group-title';
      gt.textContent = grp.label;
      drawerEl.appendChild(gt);

      const cloud = document.createElement('div');
      cloud.className = 'tag-picker-cloud';
      grp.tags.forEach(tag => {
        const isActive = state.recipeTags.includes(tag);
        const cnt = usageMap.get(tag) || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tag-pick-btn' + (isActive ? ' active' : '');
        btn.textContent = (isActive ? '✓ ' : '') + tag + (cnt ? ` (${cnt})` : '');
        btn.onclick = () => toggleRecipeFilterTag(tag);
        cloud.appendChild(btn);
      });
      drawerEl.appendChild(cloud);
    });
  } else {
    drawerEl.style.display = 'none';
  }

  const q = norm(state.recipeSearch);
  const favOnly = Boolean(state.recipeFavOnly);
  const favBtn = document.getElementById('btnRecipeFavs');
  favBtn.classList.toggle('active', favOnly);
  favBtn.setAttribute('aria-pressed', String(favOnly));
  const last = lastMadeMap();
  const list = Object.entries(data.recipes || {}).filter(([, r]) => {
    if (favOnly && !r.favorita) return false;
    const rTags = getRecipeTags(r);
    const matchTags = state.recipeTags.every(t => rTags.includes(t));
    const ingText = norm((r.ingredients || []).map(formatIng).join(' '));
    const tagText = norm(rTags.join(' '));
    const matchQ = !q || norm(r.title).includes(q) || ingText.includes(q) || tagText.includes(q);
    return matchTags && matchQ;
  });
  // Orden: A–Z, «hace más tiempo» (lo que nunca se ha hecho, primero) o «hechas hace poco».
  const sort = cfg.recipeSort || 'nombre';
  document.getElementById('recipeSort').value = sort;
  list.sort((a, b) => {
    const la = last[a[0]] || '', lb = last[b[0]] || '';
    if (sort === 'antigua' && la !== lb) return la < lb ? -1 : 1;
    if (sort === 'reciente' && la !== lb) return la > lb ? -1 : 1;
    return String(a[1].title || '').localeCompare(String(b[1].title || ''));
  });

  const grid = document.getElementById('recipesGrid');
  grid.innerHTML = '';
  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-msg" style="grid-column:1/-1;">
      ${favOnly && !state.recipeTags.length && !q
        ? 'Aún no hay favoritas. Abre una receta y pulsa «☆ Favorita».'
        : (state.recipeTags.length || q || favOnly)
        ? 'No hay recetas que coincidan con esa búsqueda o combinación de tags.'
        : 'No hay recetas aquí todavía. ¡Pulsa "+ Nueva" para añadir tu primera receta!'}
    </div>`;
    return;
  }

  list.forEach(([id, r]) => {
    const rTags = getRecipeTags(r);
    const visibleTags = rTags.slice(0, 3);
    const extraCount = rTags.length - visibleTags.length;

    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
      ${r.image
        ? `<img class="recipe-thumb" src="${esc(r.image)}" alt="${esc(r.title)}" loading="lazy" />`
        : `<div class="recipe-thumb">🍲</div>`}
      <div class="recipe-body">
        <div>
          <div class="recipe-name">${r.favorita ? '⭐ ' : ''}${esc(r.title)}</div>
          ${r.time ? `<div class="recipe-sub">⏱️ ${esc(r.time)}</div>` : ''}
          <div class="recipe-sub">🕒 ${esc(lastMadeText(last[id]))}</div>
        </div>
        <div class="recipe-tags-wrap">
          ${visibleTags.map(t => `<span class="recipe-tag-badge">${esc(t)}</span>`).join('')}
          ${extraCount > 0 ? `<span class="recipe-tag-badge neutral">+${extraCount}</span>` : ''}
        </div>
      </div>
    `;
    card.onclick = () => openRecipeDetail(id);
    grid.appendChild(card);
  });
}

// Última vez que cada receta estuvo en el calendario (hasta hoy): { recipeId: 'AAAA-MM-DD' }.
function lastMadeMap() {
  const today = toDateKey(new Date());
  const out = {};
  Object.entries(data.calendar || {}).forEach(([day, slots]) => {
    if (day > today || !slots) return;
    ['desayuno', 'comida', 'cena'].forEach(s => Object.values(slots[s] || {}).forEach(e => {
      if (e && e.recipeId && (!out[e.recipeId] || out[e.recipeId] < day)) out[e.recipeId] = day;
    }));
  });
  return out;
}
function lastMadeText(dateKey) {
  if (!dateKey) return 'nunca en el calendario';
  const days = daysSince(dateKey);
  if (days === 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 60) return `hace ${days} días`;
  return `hace ${Math.round(days / 30)} meses`;
}

document.getElementById('btnRecipeFavs').onclick = () => {
  state.recipeFavOnly = !state.recipeFavOnly;
  renderRecipes();
};
document.getElementById('recipeSort').onchange = (e) => {
  cfg.recipeSort = e.target.value;
  saveCfg();
  renderRecipes();
};

document.getElementById('recipeSearch').oninput = (e) => {
  state.recipeSearch = e.target.value;
  renderRecipes();
};
document.getElementById('btnClearRecipeTags').onclick = () => {
  state.recipeTags = [];
  renderRecipes();
};
document.getElementById('btnToggleAllRecipeTags').onclick = () => {
  navigateState({ showAllRecipeTags: !state.showAllRecipeTags });
};
document.getElementById('btnNewRecipe').onclick = () => openRecipeForm();

// ---------------- MODALES (INTEGRADOS CON ATRÁS) ----------------
const overlay = document.getElementById('modalOverlay');
const sheet = document.getElementById('modalSheet');

function closeModalUIOnly() {
  overlay.classList.remove('open');
  sheet.innerHTML = '';
  if (sheet.classList.contains('cook-sheet')) { sheet.classList.remove('cook-sheet'); setCookWakeLock(false); }
  currentModalDepth = 0;
  currentModalRestore = null;
  modalRestoreStack = [];
}

function openModal(html, opts = {}) {
  const { skipHistory = false, onRestore = null } = opts;

  if (!skipHistory) {
    if (currentModalDepth === 0) {
      modalRestoreStack = [];
      currentModalDepth = 1;
      currentModalRestore = onRestore;
      pushAppHistory(1);
    } else {
      modalRestoreStack.push(currentModalRestore);
      currentModalDepth++;
      currentModalRestore = onRestore;
      pushAppHistory(currentModalDepth);
    }
  } else {
    currentModalRestore = onRestore;
  }

  // El modo cocina usa la ventana a pantalla completa; cualquier otra ventana vuelve a la normal.
  if (sheet.classList.contains('cook-sheet')) { sheet.classList.remove('cook-sheet'); setCookWakeLock(false); }
  sheet.innerHTML = html;
  overlay.classList.add('open');
  const closeBtn = sheet.querySelector('[data-close-modal]');
  if (closeBtn) closeBtn.onclick = closeModal;
}

function closeModal() {
  const steps = currentModalDepth;
  closeModalUIOnly();
  if (steps > 0) {
    ignoreNextPopCount++;
    try { history.go(-steps); } catch (e) { ignoreNextPopCount = 0; }
  }
}

overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };

function openAddCalendarModal(dateKey, slotKey, skipHistory = false) {
  const slotInfo = SLOTS.find(s => s.key === slotKey);
  const isTask = slotKey === 'tareas';

  if (isTask) {
    openModal(`
      <div class="modal-head">
        <h2>${slotInfo.icon} Añadir a ${slotInfo.label}</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <form id="calAddForm">
        <label>Tarea o recordatorio</label>
        <input type="text" id="calTaskText" placeholder="Ej. Poner garbanzos en agua" maxlength="300" required />
        <label>Hora aproximada (opcional)</label>
        <input type="time" id="calTaskTime" />
        <label class="switch-row" id="calTaskAvisarRow" style="display:none; margin-top:10px;">
          <span style="font-size:0.85rem;">🔔 Avisar a la familia a esa hora</span>
          <input type="checkbox" id="calTaskAvisar" checked />
        </label>
        <div class="row-gap" style="align-items:flex-end;">
          <div style="flex:1;">
            <label>🔁 Repetir</label>
            <select id="calTaskRepeat">
              ${Object.entries(REPEAT_OPTIONS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}
            </select>
          </div>
          <div style="flex:1;" id="calTaskUntilWrap" hidden>
            <label>Hasta el</label>
            <input type="date" id="calTaskUntil" min="${esc(dateKey)}" value="${esc(addMonthsKey(dateKey, 3))}" />
          </div>
        </div>
        <div style="margin-top:16px;">
          <button type="submit" class="btn btn-primary btn-block">Guardar en el calendario</button>
        </div>
      </form>
    `, {
      skipHistory,
      onRestore: () => openAddCalendarModal(dateKey, slotKey, true)
    });

    const taskTimeEl = document.getElementById('calTaskTime');
    const avisarRow = document.getElementById('calTaskAvisarRow');
    taskTimeEl.oninput = () => { avisarRow.style.display = (taskTimeEl.value && isCloudEnabled()) ? 'flex' : 'none'; };
    const repeatEl = document.getElementById('calTaskRepeat');
    repeatEl.onchange = () => { document.getElementById('calTaskUntilWrap').hidden = repeatEl.value === 'no'; };

    document.getElementById('calAddForm').onsubmit = (e) => {
      e.preventDefault();
      const text = document.getElementById('calTaskText').value.trim();
      if (!text) return;
      const repeat = repeatEl.value;
      const days = repeat === 'no' ? [dateKey] : repeatDates(dateKey, repeat, document.getElementById('calTaskUntil').value);
      const serie = days.length > 1 ? uid() : '';
      const updates = {};
      const created = [];
      days.forEach(day => {
        const id = uid();
        const entry = {
          text,
          time: document.getElementById('calTaskTime').value,
          avisar: document.getElementById('calTaskAvisar').checked,
          done: false,
          author: cfg.userName || 'Yo',
          authorClientId: MY_CLIENT_ID
        };
        if (serie) { entry.serie = serie; entry.repite = repeat; }
        data.calendar[day] = data.calendar[day] || {};
        data.calendar[day].tareas = data.calendar[day].tareas || {};
        data.calendar[day].tareas[id] = entry;
        updates[`calendar/${day}/tareas/${id}`] = entry;
        created.push([day, id, entry]);
      });
      saveLocal();
      if (created.length === 1) cloudWrite(`calendar/${dateKey}/tareas/${created[0][1]}`, 'PUT', created[0][2]);
      else cloudWrite('', 'PATCH', updates);
      created.forEach(([day, id, entry]) => syncTaskReminder(day, id, entry));

      emitNotification({
        kind: 'task_created',
        title: created.length > 1 ? `${text} (🔁 ${REPEAT_OPTIONS[repeat].toLowerCase()})` : text,
        date: dateKey,
        slot: 'tareas',
        targetAuthor: '',
        targetClientId: ''
      });

      closeModal();
      renderCalendar();
      toast(created.length > 1 ? `🔁 Añadida ${created.length} veces, hasta el ${new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' }).format(parseDateKey(created[created.length - 1][0]))}` : 'Añadido al calendario');
    };
    return;
  }

  const allRecipes = Object.entries(data.recipes || {})
    .sort((a, b) => a[1].title.localeCompare(b[1].title));
  const usageMap = getTagUsageMap();
  const usedTags = Array.from(usageMap.keys()).sort((a, b) => (usageMap.get(b) - usageMap.get(a)) || a.localeCompare(b));

  let searchQuery = '';
  let activeTags = [];
  let selectedRecipeId = '';
  let showAllPickerTags = false;

  openModal(`
    <div class="modal-head">
      <h2>${slotInfo.icon} Añadir a ${slotInfo.label}</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <form id="calAddForm">
      <label style="margin-top:0;">Elegir receta guardada (busca por nombre, ingrediente o tags)</label>
      <div class="cal-rec-box">
        <input type="search" id="calRecSearch" placeholder="🔍 Buscar receta o tag..." autocomplete="off" />
        <div class="row-gap" style="justify-content:space-between; margin-top:8px; margin-bottom:4px;">
          <span id="calTagStatus" style="font-size:0.74rem; color:var(--muted); font-weight:600;">Filtrar por tags</span>
          <div class="row-gap" style="gap:5px;">
            <button type="button" class="btn btn-ghost btn-xs" id="btnCalClearTags" style="display:none;">✕ Limpiar</button>
            <button type="button" class="btn btn-soft btn-xs" id="btnCalAllTags">🏷️ Todos</button>
          </div>
        </div>
        <div class="chips" id="calRecTagChips" style="margin-bottom:2px;"></div>
        <div class="tag-drawer" id="calRecTagDrawer" style="display:none; margin-top:6px; margin-bottom:4px;"></div>
        <div class="cal-rec-list" id="calRecResults"></div>
      </div>

      <label>Plato a agendar (puedes editarlo o escribir comida libre)</label>
      <input type="text" id="calMealTitle" placeholder="Ej. Tortilla francesa con ensalada" />
      <div id="calLinkedWrap" style="display:none;"></div>
      ${dinersFieldHtml('calMealDiners', cfg.comensales || '')}

      <div style="margin-top:16px;">
        <button type="submit" class="btn btn-primary btn-block">Guardar en el calendario</button>
      </div>
    </form>
  `, {
    skipHistory,
    onRestore: () => openAddCalendarModal(dateKey, slotKey, true)
  });

  const searchInp = document.getElementById('calRecSearch');
  const chipsEl = document.getElementById('calRecTagChips');
  const drawerEl = document.getElementById('calRecTagDrawer');
  const resultsEl = document.getElementById('calRecResults');
  const mealTitleInp = document.getElementById('calMealTitle');
  const linkedWrap = document.getElementById('calLinkedWrap');
  const clearTagsBtn = document.getElementById('btnCalClearTags');
  const allTagsBtn = document.getElementById('btnCalAllTags');
  const tagStatusEl = document.getElementById('calTagStatus');

  function togglePickerTag(tag) {
    const idx = activeTags.indexOf(tag);
    if (idx >= 0) activeTags.splice(idx, 1);
    else activeTags.push(tag);
    renderPicker();
  }

  function renderLinkedBadge() {
    if (selectedRecipeId && data.recipes[selectedRecipeId]) {
      linkedWrap.style.display = 'block';
      linkedWrap.innerHTML = `
        <span class="cal-linked-pill">
          <span>📖 Vinculada a: ${esc(data.recipes[selectedRecipeId].title)}</span>
          <button type="button" id="btnUnlinkRec" title="Desvincular receta">✕</button>
        </span>
      `;
      document.getElementById('btnUnlinkRec').onclick = () => {
        selectedRecipeId = '';
        renderLinkedBadge();
        renderRecipeList();
      };
    } else {
      linkedWrap.style.display = 'none';
      linkedWrap.innerHTML = '';
    }
  }

  function renderRecipeList() {
    const q = norm(searchQuery);
    const filtered = allRecipes.filter(([, r]) => {
      const rTags = getRecipeTags(r);
      const matchTags = activeTags.every(t => rTags.includes(t));
      const ingText = norm((r.ingredients || []).map(formatIng).join(' '));
      const tagText = norm(rTags.join(' '));
      const matchQ = !q || norm(r.title).includes(q) || ingText.includes(q) || tagText.includes(q);
      return matchTags && matchQ;
    });

    resultsEl.innerHTML = '';
    if (allRecipes.length === 0) {
      resultsEl.innerHTML = '<div class="empty-msg" style="padding:8px;">No tienes recetas guardadas aún. Escribe el plato abajo.</div>';
      return;
    }
    if (filtered.length === 0) {
      resultsEl.innerHTML = '<div class="empty-msg" style="padding:8px;">Ninguna receta coincide con la búsqueda o tags elegidos.</div>';
      return;
    }

    filtered.forEach(([id, r]) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'cal-rec-item' + (id === selectedRecipeId ? ' selected' : '');
      itemEl.innerHTML = `
        <div class="cal-rec-title">
          <span>${id === selectedRecipeId ? '✅ ' : '📖 '}${esc(r.title)}</span>
          ${r.time ? `<span style="font-size:0.73rem; color:var(--muted); font-weight:600; white-space:nowrap;">⏱️ ${esc(r.time)}</span>` : ''}
        </div>
      `;
      itemEl.onclick = () => {
        selectedRecipeId = id;
        mealTitleInp.value = r.title;
        renderLinkedBadge();
        renderRecipeList();
      };
      resultsEl.appendChild(itemEl);
    });
  }

  function renderPicker() {
    tagStatusEl.textContent = activeTags.length
      ? `${activeTags.length} tag${activeTags.length === 1 ? '' : 's'} activo${activeTags.length === 1 ? '' : 's'}`
      : 'Filtrar por tags';
    clearTagsBtn.style.display = activeTags.length ? 'inline-flex' : 'none';
    allTagsBtn.textContent = showAllPickerTags ? '🏷️ Ocultar' : '🏷️ Todos';

    const quickList = [...new Set([...activeTags, ...usedTags])];
    chipsEl.innerHTML = '';
    if (quickList.length === 0) {
      chipsEl.innerHTML = '<span style="font-size:0.75rem; color:var(--muted);">Sin tags creados todavía</span>';
    } else {
      quickList.forEach(tag => {
        const isActive = activeTags.includes(tag);
        const cnt = usageMap.get(tag) || 0;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip' + (isActive ? ' active' : '');
        chip.textContent = `${tag}${cnt ? ` (${cnt})` : ''}`;
        chip.onclick = () => togglePickerTag(tag);
        chipsEl.appendChild(chip);
      });
    }

    if (showAllPickerTags) {
      drawerEl.style.display = 'block';
      drawerEl.innerHTML = '';
      const custom = getCustomTags();
      const groups = custom.length
        ? [...RECIPE_TAG_GROUPS, { label: 'Personalizados', tags: custom }]
        : RECIPE_TAG_GROUPS;

      groups.forEach(grp => {
        const gt = document.createElement('div');
        gt.className = 'tag-group-title';
        gt.textContent = grp.label;
        drawerEl.appendChild(gt);

        const cloud = document.createElement('div');
        cloud.className = 'tag-picker-cloud';
        grp.tags.forEach(tag => {
          const isActive = activeTags.includes(tag);
          const cnt = usageMap.get(tag) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tag-pick-btn' + (isActive ? ' active' : '');
          btn.textContent = (isActive ? '✓ ' : '') + tag + (cnt ? ` (${cnt})` : '');
          btn.onclick = () => togglePickerTag(tag);
          cloud.appendChild(btn);
        });
        drawerEl.appendChild(cloud);
      });
    } else {
      drawerEl.style.display = 'none';
    }

    renderRecipeList();
  }

  searchInp.oninput = (e) => {
    searchQuery = e.target.value;
    renderRecipeList();
  };
  clearTagsBtn.onclick = () => {
    activeTags = [];
    renderPicker();
  };
  allTagsBtn.onclick = () => {
    showAllPickerTags = !showAllPickerTags;
    renderPicker();
  };

  renderPicker();
  renderLinkedBadge();

  document.getElementById('calAddForm').onsubmit = (e) => {
    e.preventDefault();
    const title = mealTitleInp.value.trim() || (selectedRecipeId && data.recipes[selectedRecipeId]?.title);
    if (!title) {
      toast('Escribe un plato o selecciona una receta');
      return;
    }

    const id = uid();
    data.calendar[dateKey] = data.calendar[dateKey] || {};
    data.calendar[dateKey][slotKey] = data.calendar[dateKey][slotKey] || {};
    const entry = {
      title,
      recipeId: selectedRecipeId || '',
      author: cfg.userName || 'Yo',
      authorClientId: MY_CLIENT_ID
    };
    const diners = readDiners('calMealDiners');
    if (diners) entry.comensales = diners;

    data.calendar[dateKey][slotKey][id] = entry;
    saveLocal();
    cloudWrite(`calendar/${dateKey}/${slotKey}/${id}`, 'PUT', entry);
    emitNotification({ kind: 'meal_added', title, date: dateKey, slot: slotKey, targetAuthor: '', targetClientId: '' });
    closeModal();
    renderCalendar();
    toast('Añadido al calendario');
  };
}

function openAddCookedModal(defaultTitle = '', recipeId = '', skipHistory = false, onSaved = null) {
  const recipeOptions = Object.entries(data.recipes || {})
    .sort((a, b) => a[1].title.localeCompare(b[1].title))
    .map(([id, r]) => `<option value="${esc(id)}" ${id === recipeId ? 'selected' : ''}>${esc(r.title)}</option>`)
    .join('');

  openModal(`
    <div class="modal-head">
      <h2>🍱 Añadir plato hecho</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <form id="cookedForm">
      ${!defaultTitle ? `
        <label>De tus recetas (opcional)</label>
        <select id="cookedRecPick">
          <option value="">-- Escribir plato libre --</option>
          ${recipeOptions}
        </select>
      ` : ''}
      <label>Plato cocinado</label>
      <input type="text" id="cookedTitle" value="${esc(defaultTitle)}" placeholder="Ej. Lentejas estofadas" maxlength="200" required />
      <div class="row-gap">
        <div style="flex:1;">
          <label>Dónde se guarda</label>
          <select id="cookedLoc">
            <option value="Nevera">🧊 Nevera</option>
            <option value="Congelador">❄️ Congelador</option>
          </select>
        </div>
        <div style="width:110px;">
          <label>Raciones</label>
          <input type="number" id="cookedPortions" value="2" min="1" max="30" required />
        </div>
      </div>
      <div id="cookedUsedWrap"></div>
      <div style="margin-top:16px;">
        <button type="submit" class="btn btn-primary btn-block">Guardar en platos hechos</button>
      </div>
    </form>
  `, {
    skipHistory,
    onRestore: () => openAddCookedModal(defaultTitle, recipeId, true, onSaved)
  });

  const sel = document.getElementById('cookedRecPick');

  // «¿Se ha terminado algo?»: ingredientes de la receta que están en «En casa», sin marcar.
  const usedWrap = document.getElementById('cookedUsedWrap');
  const renderUsedIngredients = (recId) => {
    const r = recId && data.recipes[recId];
    const ingNames = r ? (r.ingredients || []).map(getIngName).filter(Boolean) : [];
    const hits = Object.entries(data.inventory.pantry || {})
      .filter(([, p]) => p && ingNames.some(n => sameProduct(p.name, n)));
    if (!hits.length) {
      usedWrap.innerHTML = '';
      return;
    }
    usedWrap.innerHTML = `
      <label style="margin-top:12px;">¿Se ha terminado algo?</label>
      <p style="margin:0 0 6px; font-size:0.85rem; color:var(--muted);">
        Marca lo que ya no queda en casa. Lo demás se queda en «🥦 En casa».
      </p>
      ${hits.map(([pid, p]) => `
        <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
          <div class="row-gap" style="flex:1;">
            <input type="checkbox" class="check-box used-pick" data-pantry-id="${esc(pid)}" />
            <span>${esc(p.name)}</span>
          </div>
        </label>
      `).join('')}
    `;
  };
  renderUsedIngredients(sel ? sel.value : recipeId);

  if (sel) {
    sel.onchange = () => {
      if (sel.value && data.recipes[sel.value]) {
        document.getElementById('cookedTitle').value = data.recipes[sel.value].title;
      }
      renderUsedIngredients(sel.value);
    };
  }

  document.getElementById('cookedForm').onsubmit = (e) => {
    e.preventDefault();
    const id = uid();
    const chosenRec = sel ? sel.value : recipeId;
    const item = {
      title: document.getElementById('cookedTitle').value.trim().slice(0, 200),
      recipeId: chosenRec || '',
      location: document.getElementById('cookedLoc').value,
      portions: Number(document.getElementById('cookedPortions').value) || 1,
      date: toDateKey(new Date()),
      author: cfg.userName || 'Yo'
    };
    data.inventory.cooked[id] = item;
    const usedItems = [];
    usedWrap.querySelectorAll('.used-pick:checked').forEach(cb => {
      const pid = cb.dataset.pantryId;
      const p = data.inventory.pantry[pid];
      if (p) {
        usedItems.push({ name: p.name, cat: pantryCat(p) });
        delete data.inventory.pantry[pid];
        cloudWrite(`inventory/pantry/${pid}`, 'DELETE');
      }
    });
    const usedUp = usedItems.length;
    if (usedUp) {
      afterModalClosed(() => askAddToShopping(usedItems, {
        title: '🚫 Se ha terminado',
        intro: 'Se ha terminado al cocinar. ¿Lo añado a la compra?',
        onAlready: () => {}
      }));
    }
    if (typeof onSaved === 'function') onSaved(id, item);
    saveLocal();
    cloudWrite(`inventory/cooked/${id}`, 'PUT', item);
    emitNotification({ kind: 'cooked_added', title: item.title, portions: item.portions, location: item.location, targetAuthor: '', targetClientId: '' });
    closeModal();
    renderInventory();
    toast(usedUp ? `Guardado en Platos hechos · ${usedUp} quitado${usedUp === 1 ? '' : 's'} de En casa` : 'Guardado en Platos hechos');
  };
}

// ---- Raciones: recalcular cantidades ----
// «300» → 300, «1/2» → 0,5, «1,5» → 1,5, «1 1/2» → 1,5. Lo que no es un número devuelve null.
function parseQty(str) {
  const s = String(str || '').trim().replace(',', '.');
  let m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : null;
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}
function formatQty(n) {
  const r = Math.round(n * 100) / 100;
  return String(r).replace('.', ',');
}
function scaleIng(ing, factor) {
  const o = normalizeIng(ing);
  if (!factor || factor === 1 || o.unit === 'al gusto') return o;
  const n = parseQty(o.qty);
  return n === null ? o : { ...o, qty: formatQty(n * factor) };
}

function openRecipeDetail(id, skipHistory = false, servings = null) {
  const r = data.recipes[id];
  if (!r) return;
  const rTags = getRecipeTags(r);
  // Con raciones: «Para N personas». Sin raciones: multiplicar (×1, ×1,5, ×2...).
  const base = Number(r.raciones) > 0 ? Number(r.raciones) : null;
  let amount = servings || base || 1;
  const factor = () => base ? amount / base : amount;
  const ingListHtml = () => (r.ingredients || []).map(i => `<li>${esc(formatIng(scaleIng(i, factor())))}</li>`).join('');
  const servingsLabel = () => base ? `👥 Para <strong>${amount}</strong> ${amount === 1 ? 'persona' : 'personas'}` : `✖️ Cantidades <strong>×${formatQty(amount)}</strong>`;
  openModal(`
    <div class="modal-head">
      <h2>📖 ${esc(r.title)}</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    ${r.image ? `<img class="preview-img" src="${esc(r.image)}" alt="${esc(r.title)}" style="margin-top:0; margin-bottom:10px;" />` : ''}
    <div style="font-size:0.85rem; color:var(--muted); margin-bottom:8px;">
      ${r.time ? `⏱️ ${esc(r.time)}` : ''}
      ${r.author ? `${r.time ? ' · ' : ''}por ${esc(r.author)}` : ''}
    </div>
    ${rTags.length ? `
      <div class="recipe-tags-wrap" style="margin-top:0; margin-bottom:12px;">
        ${rTags.map(t => `<span class="recipe-tag-badge">${esc(t)}</span>`).join('')}
      </div>
    ` : ''}
    <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
      <button class="btn btn-primary btn-block" id="btnScheduleRec">📅 Programar en calendario</button>
      ${(r.ingredients && r.ingredients.length) || r.steps ? `<button class="btn btn-soft btn-block" id="btnCookMode">👩‍🍳 Modo cocina</button>` : ''}
      ${(r.ingredients && r.ingredients.length) ? `<button class="btn btn-soft btn-block" id="btnSendIngShop">🛒 Enviar ingredientes a la compra</button>` : ''}
    </div>
    <div class="row-gap" style="justify-content:space-between; flex-wrap:wrap;">
      <strong>Ingredientes:</strong>
      ${(r.ingredients && r.ingredients.length) ? `
        <div class="servings-stepper">
          <button type="button" class="btn btn-ghost btn-xs" id="btnServLess" aria-label="Menos">−</button>
          <span id="servLabel">${servingsLabel()}</span>
          <button type="button" class="btn btn-ghost btn-xs" id="btnServMore" aria-label="Más">+</button>
        </div>` : ''}
    </div>
    <ul id="recIngList" style="margin:6px 0 14px; padding-left:20px; font-size:0.92rem;">${ingListHtml() || '<li>Sin ingredientes especificados</li>'}</ul>
    <strong>Preparación:</strong>
    <p style="white-space:pre-line; font-size:0.92rem; margin:6px 0 16px;">${esc(r.steps || 'Sin instrucciones.')}</p>
    <div class="row-gap">
      <button class="btn ${r.favorita ? 'btn-soft' : 'btn-ghost'}" id="btnFavRec" aria-pressed="${r.favorita ? 'true' : 'false'}">${r.favorita ? '⭐ Favorita' : '☆ Favorita'}</button>
      <button class="btn btn-ghost" id="btnEditRec" style="flex:1;">✏️ Editar</button>
      <button class="btn btn-danger" id="btnDelRec">🗑️ Eliminar</button>
    </div>
  `, {
    skipHistory,
    onRestore: () => openRecipeDetail(id, true, amount)
  });

  const less = document.getElementById('btnServLess');
  const more = document.getElementById('btnServMore');
  const refreshServings = () => {
    document.getElementById('servLabel').innerHTML = servingsLabel();
    document.getElementById('recIngList').innerHTML = ingListHtml();
  };
  if (less) less.onclick = () => { amount = base ? Math.max(1, amount - 1) : Math.max(0.5, amount - 0.5); refreshServings(); };
  if (more) more.onclick = () => { amount = base ? Math.min(40, amount + 1) : Math.min(10, amount + 0.5); refreshServings(); };

  document.getElementById('btnScheduleRec').onclick = () => openQuickScheduleModal(r.title, id);
  const btnCook = document.getElementById('btnCookMode');
  if (btnCook) btnCook.onclick = () => openCookMode(id, factor());
  const btnSend = document.getElementById('btnSendIngShop');
  if (btnSend) btnSend.onclick = () => openSendIngredientsModal(id, false, factor());
  document.getElementById('btnEditRec').onclick = () => openRecipeForm(id);
  document.getElementById('btnFavRec').onclick = (e) => {
    r.favorita = !r.favorita;
    cloudWrite(`recipes/${id}`, 'PATCH', { favorita: r.favorita || null });
    if (!r.favorita) delete r.favorita;
    saveLocal();
    const b = e.currentTarget;
    b.textContent = r.favorita ? '⭐ Favorita' : '☆ Favorita';
    b.classList.toggle('btn-soft', Boolean(r.favorita));
    b.classList.toggle('btn-ghost', !r.favorita);
    b.setAttribute('aria-pressed', String(Boolean(r.favorita)));
    renderRecipes();
    toast(r.favorita ? '⭐ Añadida a favoritas' : 'Quitada de favoritas');
  };
  document.getElementById('btnDelRec').onclick = () => openDeleteRecipeModal(id);
}

// Confirmar el borrado de una receta con una ventana de la app (encima de la receta).
// «Cancelar», la ✕ y el botón atrás vuelven a la receta.
function openDeleteRecipeModal(id, skipHistory = false) {
  const r = data.recipes[id];
  if (!r) return;
  openModal(`
    <div class="modal-head">
      <h2>🗑️ Eliminar receta</h2>
      <button class="close-x" id="btnDelRecX" aria-label="Cancelar">✕</button>
    </div>
    <p style="margin-top:0;">¿Eliminar <strong>${esc(r.title)}</strong>? Durante unos segundos podrás deshacerlo.</p>
    <div class="row-gap" style="margin-top:12px;">
      <button type="button" class="btn btn-ghost" id="btnDelRecNo" style="flex:1;">Cancelar</button>
      <button type="button" class="btn btn-danger" id="btnDelRecYes" style="flex:1.4;">🗑️ Sí, eliminar</button>
    </div>
  `, { skipHistory, onRestore: () => openDeleteRecipeModal(id, true) });

  const back = () => history.back();
  document.getElementById('btnDelRecX').onclick = back;
  document.getElementById('btnDelRecNo').onclick = back;
  document.getElementById('btnDelRecYes').onclick = () => {
    const snapshot = data.recipes[id];
    if (!snapshot) { closeModal(); return; }
    delete data.recipes[id];
    saveLocal();
    cloudWrite(`recipes/${id}`, 'DELETE');
    closeModal();
    renderRecipes();
    renderCalendar();
    renderInventory();
    showUndoPopup(`🗑️ "${snapshot.title}" eliminada`, () => {
      data.recipes[id] = snapshot;
      cloudWrite(`recipes/${id}`, 'PUT', snapshot);
      renderRecipes();
      renderCalendar();
      renderInventory();
    }, 8);
  };
}

// ---- Modo cocina: pantalla completa, un paso cada vez en letra grande y la pantalla sin apagarse ----
// Los pasos salen de la preparación: una línea por paso (si es un solo párrafo, se parte por frases).
function recipeSteps(r) {
  const lines = String(r.steps || '').split(/\r?\n/).map(s => s.replace(/^\s*(?:paso\s*)?\d+\s*[.)º:-]\s*/i, '').trim()).filter(Boolean);
  if (lines.length === 1 && lines[0].length > 160) {
    return lines[0].split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¡¿])/).map(s => s.trim()).filter(Boolean);
  }
  return lines;
}

let cookWakeLock = null;
async function setCookWakeLock(on) {
  if (!('wakeLock' in navigator)) return;
  try {
    if (on && !cookWakeLock) {
      cookWakeLock = await navigator.wakeLock.request('screen');
      cookWakeLock.addEventListener('release', () => { cookWakeLock = null; });
    } else if (!on && cookWakeLock) {
      const s = cookWakeLock;
      cookWakeLock = null;
      await s.release();
    }
  } catch (e) { cookWakeLock = null; }
}
// Al volver a la app con el modo cocina abierto, se vuelve a pedir que la pantalla no se apague.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && sheet.classList.contains('cook-sheet')) setCookWakeLock(true);
});

function openCookMode(recipeId, factor = 1, step = 0, skipHistory = false) {
  const r = data.recipes[recipeId];
  if (!r) return;
  const steps = recipeSteps(r);
  const ings = (r.ingredients || []).map(i => formatIng(scaleIng(i, factor))).filter(Boolean);
  // Pantalla 0 = ingredientes; 1..N = pasos.
  const total = steps.length;
  let page = Math.max(0, Math.min(step, total));
  const checked = new Set();

  openModal(`
    <div class="cook-head">
      <div class="cook-title">👩‍🍳 ${esc(r.title)}</div>
      <button class="close-x" data-close-modal aria-label="Salir del modo cocina">✕</button>
    </div>
    <div class="cook-progress" id="cookProgress"></div>
    <div class="cook-body" id="cookBody"></div>
    <div class="cook-nav">
      <button type="button" class="btn btn-ghost" id="btnCookPrev">◀ Anterior</button>
      <button type="button" class="btn btn-primary" id="btnCookNext">Siguiente ▶</button>
    </div>
  `, { skipHistory, onRestore: () => openCookMode(recipeId, factor, page, true) });
  sheet.classList.add('cook-sheet');
  setCookWakeLock(true);

  const body = document.getElementById('cookBody');
  const progress = document.getElementById('cookProgress');
  const prev = document.getElementById('btnCookPrev');
  const next = document.getElementById('btnCookNext');
  const render = () => {
    if (page === 0) {
      progress.textContent = total ? `Ingredientes · luego ${total} paso${total === 1 ? '' : 's'}` : 'Ingredientes';
      body.innerHTML = ings.length
        ? `<ul class="cook-ings">${ings.map((t, i) => `
            <li><label><input type="checkbox" class="check-box" data-ing="${i}" ${checked.has(i) ? 'checked' : ''} /> <span>${esc(t)}</span></label></li>`).join('')}</ul>
           <p class="settings-hint">Marca lo que ya tienes preparado.</p>`
        : '<p class="cook-step">Esta receta no tiene ingredientes apuntados.</p>';
      body.querySelectorAll('[data-ing]').forEach(cb => {
        cb.onchange = () => { const i = Number(cb.dataset.ing); if (cb.checked) checked.add(i); else checked.delete(i); };
      });
    } else {
      progress.textContent = `Paso ${page} de ${total}`;
      body.innerHTML = `<p class="cook-step">${esc(steps[page - 1])}</p>`;
    }
    prev.disabled = page === 0;
    next.textContent = page >= total ? '✓ Terminar' : (page === 0 ? 'Empezar ▶' : 'Siguiente ▶');
  };
  prev.onclick = () => { if (page > 0) { page--; render(); } };
  next.onclick = () => {
    if (page >= total) { closeModal(); toast('👩‍🍳 ¡Que aproveche!'); return; }
    page++;
    render();
  };
  render();
}

function openSendIngredientsModal(recipeId, skipHistory = false, factor = 1) {
  const r = data.recipes[recipeId];
  if (!r) return;
  const ingredients = (r.ingredients || []).map(i => scaleIng(i, factor));
  const rowsHtml = ingredients.map((ing, idx) => {
    const name = getIngName(ing) || formatIng(ing);
    // Lo que ya está en la lista o en casa sale sin marcar, para no repetirlo.
    const inList = Boolean(findPendingShop(name));
    const atHome = !inList && findPantryMatches(name).length > 0;
    const note = inList ? '🛒 ya en la lista' : atHome ? '🥦 en casa' : '';
    return `
      <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
        <div class="row-gap" style="flex:1;">
          <input type="checkbox" class="check-box ing-pick" data-idx="${idx}" ${note ? '' : 'checked'} />
          <span>${esc(formatIng(ing))}${note ? ` <span class="ing-note">${note}</span>` : ''}</span>
        </div>
        <span class="cat-tag">${esc(guessShopCat(name))}</span>
      </label>
    `;
  }).join('');

  openModal(`
    <div class="modal-head">
      <h2>🛒 Añadir a la compra</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p style="margin:0 0 8px; font-size:0.85rem; color:var(--muted);">
      Desmarca lo que ya tengas en casa de <strong>${esc(r.title)}</strong>:
    </p>
    <div class="row-gap" style="margin-bottom:8px;">
      <button type="button" class="btn btn-ghost btn-xs" id="btnToggleAllIng">Desmarcar todos</button>
    </div>
    <div style="max-height:48vh; overflow-y:auto; margin-bottom:14px;">${rowsHtml}</div>
    <button class="btn btn-primary btn-block" id="btnConfirmSendIng">Añadir seleccionados a la cesta</button>
  `, {
    skipHistory,
    onRestore: () => openSendIngredientsModal(recipeId, true, factor)
  });

  let allChecked = true;
  document.getElementById('btnToggleAllIng').onclick = (e) => {
    allChecked = !allChecked;
    sheet.querySelectorAll('.ing-pick').forEach(cb => { cb.checked = allChecked; });
    e.target.textContent = allChecked ? 'Desmarcar todos' : 'Marcar todos';
  };

  document.getElementById('btnConfirmSendIng').onclick = () => {
    let added = 0, already = 0;
    sheet.querySelectorAll('.ing-pick:checked').forEach(cb => {
      const ing = ingredients[Number(cb.dataset.idx)];
      if (!ing) return;
      const name = getIngName(ing) || formatIng(ing);
      const res = addShoppingItem(name, getIngQtyText(ing));
      if (res.status === 'added') added++; else already++;
    });
    saveLocal();
    closeModal();
    renderShopping();
    toast(shopAddSummary(added, already));
  };
}

function openQuickScheduleModal(title, recipeId = '', skipHistory = false) {
  openModal(`
    <div class="modal-head">
      <h2>📅 Programar en calendario</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p style="margin-top:0; font-weight:600;">${esc(title)}</p>
    <form id="schedForm">
      <label>Fecha</label>
      <input type="date" id="schedDate" value="${esc(state.selectedDate)}" required />
      <label>Comida del día</label>
      <select id="schedSlot">
        <option value="desayuno">☀️ Desayuno</option>
        <option value="comida" selected>🍽️ Comida</option>
        <option value="cena">🌙 Cena</option>
      </select>
      <label>Añadir tarea previa opcional (ej. poner en remojo)</label>
      <input type="text" id="schedTask" placeholder="Opcional: ej. Sacar del congelador" />
      <div class="seg-toggle" id="schedTaskWhen" style="grid-template-columns:1fr 1fr; margin:8px 0 0;" role="group" aria-label="Cuándo va la tarea previa">
        <button type="button" class="seg-btn active" data-when="antes">🌙 El día antes</button>
        <button type="button" class="seg-btn" data-when="mismo">📅 El mismo día</button>
      </div>
      <div style="margin-top:16px;">
        <button type="submit" class="btn btn-primary btn-block">Asignar al calendario</button>
      </div>
    </form>
  `, {
    skipHistory,
    onRestore: () => openQuickScheduleModal(title, recipeId, true)
  });

  // La tarea previa (remojo, descongelar...) va por defecto el día antes de la comida.
  let taskWhen = 'antes';
  sheet.querySelectorAll('#schedTaskWhen [data-when]').forEach(b => {
    b.onclick = () => {
      taskWhen = b.dataset.when;
      sheet.querySelectorAll('#schedTaskWhen .seg-btn').forEach(x => x.classList.toggle('active', x === b));
    };
  });

  document.getElementById('schedForm').onsubmit = (e) => {
    e.preventDefault();
    const dKey = document.getElementById('schedDate').value;
    const slot = document.getElementById('schedSlot').value;
    const prepTask = document.getElementById('schedTask').value.trim();
    let taskKey = dKey;
    let taskNote = '';
    if (prepTask && taskWhen === 'antes') {
      const prev = parseDateKey(dKey);
      prev.setDate(prev.getDate() - 1);
      const prevKey = toDateKey(prev);
      // Si el día antes ya ha pasado, nadie vería la tarea: se queda el mismo día de la comida.
      if (prevKey < toDateKey(new Date())) taskNote = ' (el día antes ya pasó)';
      else taskKey = prevKey;
    }

    data.calendar[dKey] = data.calendar[dKey] || {};
    data.calendar[dKey][slot] = data.calendar[dKey][slot] || {};
    const id = uid();
    const entry = {
      title,
      recipeId: recipeId || '',
      author: cfg.userName || 'Yo',
      authorClientId: MY_CLIENT_ID
    };
    data.calendar[dKey][slot][id] = entry;
    cloudWrite(`calendar/${dKey}/${slot}/${id}`, 'PUT', entry);
    emitNotification({ kind: 'meal_added', title, date: dKey, slot, targetAuthor: '', targetClientId: '' });

    if (prepTask) {
      const tid = uid();
      const taskText = `${prepTask} (${title})`;
      const tEntry = {
        text: taskText,
        time: '',
        done: false,
        author: cfg.userName || 'Yo',
        authorClientId: MY_CLIENT_ID
      };
      data.calendar[taskKey] = data.calendar[taskKey] || {};
      data.calendar[taskKey].tareas = data.calendar[taskKey].tareas || {};
      data.calendar[taskKey].tareas[tid] = tEntry;
      cloudWrite(`calendar/${taskKey}/tareas/${tid}`, 'PUT', tEntry);

      emitNotification({
        kind: 'task_created',
        title: taskText,
        date: taskKey,
        slot: 'tareas',
        targetAuthor: '',
        targetClientId: ''
      });
    }

    state.selectedDate = dKey;
    syncOffsetsToSelected();
    saveLocal();
    closeModal();
    renderCalendar();
    const slotLabel = SLOTS.find(s => s.key === slot)?.label || 'Comida';
    toast(prepTask
      ? `${slotLabel}: ${formatShortDateKey(dKey)} · tarea: ${formatShortDateKey(taskKey)}${taskNote}`
      : 'Asignado al calendario', prepTask ? 4000 : 2600);
  };
}

// Encoge la foto a 480 px como mucho. Devuelve null si el móvil no puede abrirla (p. ej. HEIC o archivo dañado).
function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        try {
          const maxSide = 480;
          let w = img.width, h = img.height;
          if (!w || !h) { resolve(null); return; }
          if (w > h && w > maxSide) { h = Math.round(h * maxSide / w); w = maxSide; }
          else if (h >= w && h > maxSide) { w = Math.round(w * maxSide / h); h = maxSide; }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        } catch (err) {
          resolve(null);
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function unitOptionsHtml(selectedUnit = 'ud') {
  return ING_UNITS.map(u =>
    `<option value="${esc(u.value)}" ${u.value === selectedUnit ? 'selected' : ''}>${esc(u.label)}</option>`
  ).join('');
}

function openRecipeForm(editId = null, skipHistory = false) {
  const r = editId ? data.recipes[editId] : { title: '', tags: [], time: '', image: '', ingredients: [], steps: '' };
  let selectedTags = [...getRecipeTags(r)];
  let draftIngredients = (r.ingredients || []).map(normalizeIng).filter(i => i.name);

  openModal(`
    <div class="modal-head">
      <h2>${editId ? '✏️ Editar receta' : '➕ Nueva receta'}</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <form id="recForm">
      <label>Nombre del plato</label>
      <input type="text" id="recTitle" value="${esc(r.title)}" required placeholder="Ej. Paella mixta" />

      <div class="row-gap" style="align-items:flex-end;">
        <div style="flex:1;">
          <label>Tiempo estimado (opcional)</label>
          <input type="text" id="recTime" value="${esc(r.time || '')}" placeholder="Ej. 30 min" />
        </div>
        <div style="width:120px;">
          <label>Raciones</label>
          <input type="number" id="recServings" value="${Number(r.raciones) > 0 ? Number(r.raciones) : ''}" min="1" max="40" inputmode="numeric" placeholder="Ej. 4" />
        </div>
      </div>

      <label id="recTagsCountLabel">Tags (selecciona todos los que apliquen)</label>
      <div id="recTagsContainer" style="border:1px solid var(--border); border-radius:12px; padding:10px; background:var(--card);"></div>
      <div class="row-gap" style="margin-top:8px;">
        <input type="text" id="customTagInput" placeholder="Añadir tag personalizado (ej. Sin gluten)" />
        <button type="button" class="btn btn-soft btn-sm" id="btnAddCustomTag" style="white-space:nowrap;">+ Tag</button>
      </div>

      <label>Foto del plato (subir desde móvil o pegar enlace)</label>
      <input type="file" id="recFile" accept="image/*" style="padding:7px;" />
      <input type="url" id="recImgUrl" value="${esc(r.image || '')}" placeholder="O pega aquí una URL de imagen (https://...)" style="margin-top:6px;" />
      <img id="recImgPreview" class="preview-img" src="${esc(r.image || '')}" style="display:${r.image ? 'block' : 'none'};" />

      <label>Ingredientes (añade elemento a elemento)</label>
      <div class="ing-builder-list" id="ingBuilderList"></div>
      <div class="ing-add-bar">
        <input type="text" id="newIngQty" placeholder="Cant." inputmode="decimal" />
        <select id="newIngUnit">${unitOptionsHtml('ud')}</select>
        <input type="text" id="newIngName" placeholder="Ingrediente..." />
        <button type="button" class="btn btn-soft btn-sm" id="btnAddIng">+ Añadir</button>
      </div>
      <button type="button" class="btn btn-ghost btn-sm btn-block" id="btnPasteIngs" style="margin-top:8px;">📋 Pegar lista de ingredientes</button>
      <div id="pasteIngsBox" class="paste-ings-box" hidden>
        <textarea id="pasteIngsText" rows="5" placeholder="Pega aquí la lista, un ingrediente por línea:&#10;200 g de harina&#10;2 huevos&#10;1 cucharadita de sal"></textarea>
        <div id="pasteIngsPreview" class="paste-ings-preview"></div>
        <div class="row-gap" style="margin-top:8px;">
          <button type="button" class="btn btn-ghost btn-sm" id="btnPasteIngsCancel" style="flex:1;">Cancelar</button>
          <button type="button" class="btn btn-primary btn-sm" id="btnPasteIngsAdd" style="flex:1.4;" disabled>Añadir</button>
        </div>
      </div>

      <label>Proceso / Preparación</label>
      <textarea id="recSteps" rows="5" placeholder="1. Sofríe la verdura...&#10;2. Añade el caldo...">${esc(r.steps || '')}</textarea>

      <div style="margin-top:16px;">
        <button type="submit" class="btn btn-primary btn-block">Guardar receta</button>
      </div>
    </form>
  `, {
    skipHistory,
    onRestore: () => openRecipeForm(editId, true)
  });

  const tagsContainer = document.getElementById('recTagsContainer');
  const tagsCountLbl = document.getElementById('recTagsCountLabel');
  const customTagInp = document.getElementById('customTagInput');

  function renderTagSelector() {
    tagsCountLbl.textContent = `Tags (${selectedTags.length} seleccionado${selectedTags.length === 1 ? '' : 's'})`;
    tagsContainer.innerHTML = '';

    const knownSet = new Set(DEFAULT_RECIPE_TAGS);
    const extraTags = [...new Set([
      ...getCustomTags(),
      ...selectedTags.filter(t => !knownSet.has(t))
    ])].sort((a, b) => a.localeCompare(b));

    const groups = extraTags.length
      ? [...RECIPE_TAG_GROUPS, { label: 'Personalizados', tags: extraTags }]
      : RECIPE_TAG_GROUPS;

    groups.forEach((grp, gIdx) => {
      const titleEl = document.createElement('div');
      titleEl.className = 'tag-group-title';
      if (gIdx === 0) titleEl.style.marginTop = '0';
      titleEl.textContent = grp.label;
      tagsContainer.appendChild(titleEl);

      const cloud = document.createElement('div');
      cloud.className = 'tag-picker-cloud';
      grp.tags.forEach(tag => {
        const active = selectedTags.includes(tag);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tag-pick-btn' + (active ? ' active' : '');
        btn.textContent = (active ? '✓ ' : '') + tag;
        btn.onclick = () => {
          const idx = selectedTags.indexOf(tag);
          if (idx >= 0) selectedTags.splice(idx, 1);
          else selectedTags.push(tag);
          renderTagSelector();
        };
        cloud.appendChild(btn);
      });
      tagsContainer.appendChild(cloud);
    });
  }

  function addCustomTag() {
    const val = customTagInp.value.trim();
    if (!val) return;
    const matchExisting = [...DEFAULT_RECIPE_TAGS, ...getCustomTags(), ...selectedTags]
      .find(t => norm(t) === norm(val));
    const finalTag = matchExisting || val;
    if (!selectedTags.includes(finalTag)) selectedTags.push(finalTag);
    customTagInp.value = '';
    renderTagSelector();
  }

  document.getElementById('btnAddCustomTag').onclick = addCustomTag;
  customTagInp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomTag();
    }
  });
  renderTagSelector();

  const listEl = document.getElementById('ingBuilderList');
  const qtyEl = document.getElementById('newIngQty');
  const unitEl = document.getElementById('newIngUnit');
  const nameEl = document.getElementById('newIngName');

  function renderIngBuilder() {
    listEl.innerHTML = '';
    if (draftIngredients.length === 0) {
      listEl.innerHTML = '<div style="font-size:0.8rem; color:var(--muted); padding:4px 2px;">Aún no has añadido ingredientes.</div>';
      return;
    }
    draftIngredients.forEach((ing, idx) => {
      const row = document.createElement('div');
      row.className = 'ing-builder-row';
      row.innerHTML = `
        <input type="text" value="${esc(ing.qty)}" placeholder="Cant." data-f="qty" />
        <select data-f="unit">${unitOptionsHtml(ing.unit)}</select>
        <input type="text" value="${esc(ing.name)}" placeholder="Ingrediente" data-f="name" />
        <button type="button" class="btn btn-danger btn-xs" title="Quitar">✕</button>
      `;
      row.querySelector('[data-f="qty"]').oninput = (e) => { draftIngredients[idx].qty = e.target.value.trim(); };
      row.querySelector('[data-f="unit"]').onchange = (e) => { draftIngredients[idx].unit = e.target.value; };
      row.querySelector('[data-f="name"]').oninput = (e) => { draftIngredients[idx].name = e.target.value; };
      row.querySelector('button').onclick = () => {
        draftIngredients.splice(idx, 1);
        renderIngBuilder();
      };
      listEl.appendChild(row);
    });
  }

  function addIngredientFromBar() {
    const name = nameEl.value.trim();
    if (!name) {
      nameEl.focus();
      return false;
    }
    draftIngredients.push({
      qty: qtyEl.value.trim(),
      unit: unitEl.value,
      name
    });
    qtyEl.value = '';
    nameEl.value = '';
    renderIngBuilder();
    qtyEl.focus();
    return true;
  }

  document.getElementById('btnAddIng').onclick = addIngredientFromBar;

  // «Pegar lista de ingredientes»: un ingrediente por línea; se ve cómo queda antes de añadir.
  const pasteBox = document.getElementById('pasteIngsBox');
  const pasteText = document.getElementById('pasteIngsText');
  const pastePreview = document.getElementById('pasteIngsPreview');
  const pasteAdd = document.getElementById('btnPasteIngsAdd');
  const pastedIngs = () => parseIngredientList(pasteText.value);
  const refreshPaste = () => {
    const ings = pastedIngs();
    pasteAdd.disabled = !ings.length;
    pasteAdd.textContent = ings.length ? `Añadir ${ings.length} ingrediente${ings.length === 1 ? '' : 's'}` : 'Añadir';
    pastePreview.innerHTML = ings.map(i => `
      <div class="paste-ing-row"><span class="paste-ing-qty">${esc([i.qty, i.unit].filter(Boolean).join(' ') || '—')}</span><span>${esc(i.name)}</span></div>`).join('');
  };
  document.getElementById('btnPasteIngs').onclick = () => {
    pasteBox.hidden = !pasteBox.hidden;
    if (!pasteBox.hidden) pasteText.focus();
  };
  pasteText.oninput = refreshPaste;
  document.getElementById('btnPasteIngsCancel').onclick = () => { pasteText.value = ''; refreshPaste(); pasteBox.hidden = true; };
  pasteAdd.onclick = () => {
    const ings = pastedIngs();
    if (!ings.length) return;
    draftIngredients.push(...ings);
    renderIngBuilder();
    pasteText.value = '';
    refreshPaste();
    pasteBox.hidden = true;
    toast(`📋 ${ings.length} ingrediente${ings.length === 1 ? '' : 's'} añadido${ings.length === 1 ? '' : 's'}: revísalos en la lista`);
  };
  nameEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addIngredientFromBar();
    }
  });

  renderIngBuilder();

  const imgInput = document.getElementById('recImgUrl');
  const preview = document.getElementById('recImgPreview');
  imgInput.oninput = () => {
    preview.src = imgInput.value;
    preview.style.display = imgInput.value ? 'block' : 'none';
  };
  document.getElementById('recFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    toast('Optimizando foto...');
    const dataUrl = await compressImage(file);
    if (!dataUrl) {
      // No se toca la foto que hubiera: solo se avisa y se deja elegir otra.
      e.target.value = '';
      toast('⚠️ No se pudo usar esa foto. Prueba con otra (JPG o PNG).', 4500);
      return;
    }
    toast('📷 Foto lista');
    imgInput.value = dataUrl;
    preview.src = dataUrl;
    preview.style.display = 'block';
  };

  document.getElementById('recForm').onsubmit = (e) => {
    e.preventDefault();
    if (customTagInp.value.trim()) addCustomTag();
    if (nameEl.value.trim()) addIngredientFromBar();

    const cleanIngredients = draftIngredients
      .map(i => ({ qty: i.qty.trim(), unit: i.unit, name: i.name.trim() }))
      .filter(i => i.name);

    const id = editId || uid();
    const rec = {
      title: document.getElementById('recTitle').value.trim(),
      tags: [...new Set(selectedTags)],
      time: document.getElementById('recTime').value.trim(),
      raciones: Math.min(40, Math.max(0, Math.round(Number(document.getElementById('recServings').value) || 0))) || null,
      image: imgInput.value.trim(),
      ingredients: cleanIngredients,
      steps: document.getElementById('recSteps').value.trim(),
      author: r.author || cfg.userName || 'Yo',
      ...(r.favorita ? { favorita: true } : {})
    };
    data.recipes[id] = rec;
    saveLocal();
    cloudWrite(`recipes/${id}`, 'PUT', rec);
    if (!editId) emitNotification({ kind: 'recipe_added', title: rec.title, recipeId: id, targetAuthor: '', targetClientId: '' });
    closeModal();
    renderRecipes();
    renderInventory();
    toast('Receta guardada');
  };
}

