/* Nuestra Cocina · Calendario: deslizar, mover, vistas día/semana/mes, tareas que se repiten, compra del menú, compartir y proponer menú.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- NAVEGACIÓN ----------------
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    navigateState({ activeTab: btn.dataset.tab });
  });
});

// ---------------- SWIPE EN CALENDARIO (DÍA / SEMANA / MES CON FLECHA REVELADA) ----------------
function shiftSelectedDay(delta) {
  const d = parseDateKey(state.selectedDate);
  d.setDate(d.getDate() + delta);
  state.selectedDate = toDateKey(d);
  syncOffsetsToSelected();
  renderCalendar();
}

function shiftWeek(delta, scrollToEnd = false) {
  state.weekOffset += delta;
  state.selectedDate = toDateKey(getMonday(new Date(), state.weekOffset));
  syncOffsetsToSelected();
  renderCalendar();
  const wg = document.getElementById('weekGrid');
  if (wg) {
    const target = scrollToEnd ? wg.scrollWidth : 0;
    wg.scrollLeft = target;
    requestAnimationFrame(() => { wg.scrollLeft = target; });
  }
}

function shiftMonth(delta) {
  state.monthOffset += delta;
  const today = new Date();
  const d = new Date(today.getFullYear(), today.getMonth() + state.monthOffset, 1);
  state.selectedDate = toDateKey(d);
  syncOffsetsToSelected();
  renderCalendar();
}

function setupCalendarSwipe() {
  const dayWrap = document.getElementById('dayViewWrap');
  const weekWrap = document.getElementById('weekViewWrap');
  const monthWrap = document.getElementById('monthViewWrap');
  const weekGrid = document.getElementById('weekGrid');

  function attachSwipeStage(stageEl, onJump, isWeekStage = false) {
    const contentEl = stageEl.querySelector('.cal-swipe-content');
    const leftArrow = stageEl.querySelector('.cal-swipe-arrow-box.left');
    const rightArrow = stageEl.querySelector('.cal-swipe-arrow-box.right');

    let startX = 0, startY = 0, dx = 0;
    let axis = null;
    let mode = null; // 'touch' | 'mouse'
    let activeId = null;
    let startedInWeekGrid = false;
    let startScrollLeft = 0;
    let maxScrollLeft = 0;
    let stageRect = null;
    let wasReady = false;

    const hideArrows = () => {
      stageEl.classList.remove('swiping');
      leftArrow.classList.remove('visible', 'ready');
      rightArrow.classList.remove('visible', 'ready');
      leftArrow.style.opacity = '';
      rightArrow.style.opacity = '';
      leftArrow.style.transform = '';
      rightArrow.style.transform = '';
    };

    const updateArrows = (curDx, threshold) => {
      const offset = Math.sign(curDx) * Math.min(115, Math.abs(curDx) * 0.72);
      contentEl.style.transform = `translateX(${offset}px)`;

      const progress = Math.min(1, Math.abs(curDx) / threshold);
      const ready = Math.abs(curDx) >= threshold;

      if (ready && !wasReady && mode === 'touch' && navigator.vibrate) {
        try { navigator.vibrate(12); } catch (e) {}
      }
      wasReady = ready;

      const r = stageRect || stageEl.getBoundingClientRect();
      if (curDx > 0) {
        // Espacio en blanco a la izquierda -> mostrar flecha izquierda (anterior)
        rightArrow.classList.remove('visible', 'ready');
        leftArrow.classList.add('visible');
        leftArrow.classList.toggle('ready', ready);
        const arrowCenterOffset = Math.max(6, (Math.abs(offset) - 68) / 2);
        leftArrow.style.left = `${r.left + arrowCenterOffset}px`;
        leftArrow.style.right = 'auto';
        leftArrow.style.opacity = String(Math.min(1, 0.25 + progress * 0.85));
        leftArrow.style.transform = `translateY(-50%) scale(${0.76 + progress * 0.28})`;
      } else {
        // Espacio en blanco a la derecha -> mostrar flecha derecha (siguiente)
        leftArrow.classList.remove('visible', 'ready');
        rightArrow.classList.add('visible');
        rightArrow.classList.toggle('ready', ready);
        const arrowCenterOffset = Math.max(6, (Math.abs(offset) - 68) / 2);
        rightArrow.style.left = 'auto';
        rightArrow.style.right = `${window.innerWidth - r.right + arrowCenterOffset}px`;
        rightArrow.style.opacity = String(Math.min(1, 0.25 + progress * 0.85));
        rightArrow.style.transform = `translateY(-50%) scale(${0.76 + progress * 0.28})`;
      }
    };

    const startGesture = (clientX, clientY, target, gestureMode, gestureId) => {
      if (target.closest('.drag-handle, input, select, textarea, button')) return false;
      startX = clientX;
      startY = clientY;
      dx = 0;
      axis = null;
      wasReady = false;
      mode = gestureMode;
      activeId = gestureId;
      stageRect = stageEl.getBoundingClientRect();
      startedInWeekGrid = isWeekStage && Boolean(target.closest('#weekGrid'));
      if (startedInWeekGrid && weekGrid) {
        startScrollLeft = weekGrid.scrollLeft;
        maxScrollLeft = Math.max(0, weekGrid.scrollWidth - weekGrid.clientWidth);
      } else {
        startScrollLeft = 0;
        maxScrollLeft = 0;
      }
      contentEl.style.transition = 'none';
      return true;
    };

    const moveGesture = (clientX, clientY, ev) => {
      const curDx = clientX - startX;
      const curDy = clientY - startY;

      if (axis === null) {
        if (Math.abs(curDy) > 7 && Math.abs(curDy) >= Math.abs(curDx)) {
          axis = 'y';
          activeId = null;
          return;
        }
        if (Math.abs(curDx) > 6 && Math.abs(curDx) > Math.abs(curDy) * 1.1) {
          if (startedInWeekGrid && maxScrollLeft > 4) {
            // En Semana: solo capturamos swipe si estamos en Lunes tirando a la derecha
            // o en Domingo tirando a la izquierda. El resto lo dejamos al scroll nativo.
            const atMondayPullPrev = startScrollLeft <= 24 && curDx > 0;
            const atSundayPullNext = startScrollLeft >= maxScrollLeft - 24 && curDx < 0;
            if (!atMondayPullPrev && !atSundayPullNext) {
              axis = 'scroll';
              activeId = null;
              return;
            }
            if (atMondayPullPrev) weekGrid.scrollLeft = 0;
            if (atSundayPullNext) weekGrid.scrollLeft = maxScrollLeft;
          }
          axis = 'x';
          stageEl.classList.add('swiping');
        } else {
          return;
        }
      }

      if (axis === 'x') {
        if (ev && ev.cancelable) ev.preventDefault();
        dx = curDx;
        const threshold = Math.min(82, Math.max(54, stageEl.offsetWidth * 0.21));
        updateArrows(dx, threshold);
      }
    };

    const endGesture = () => {
      activeId = null;
      if (axis !== 'x') {
        axis = null;
        hideArrows();
        return;
      }
      axis = null;

      const threshold = Math.min(82, Math.max(54, stageEl.offsetWidth * 0.21));
      if (Math.abs(dx) >= threshold) {
        suppressNextClickUntil = Date.now() + 260;
        const dir = dx > 0 ? -1 : 1; // dx > 0 (tirar dcha) = anterior, dx < 0 (tirar izq) = siguiente
        hideArrows();
        contentEl.style.transition = 'transform 0.13s ease, opacity 0.13s ease';
        contentEl.style.transform = `translateX(${dx > 0 ? 70 : -70}px)`;
        contentEl.style.opacity = '0.55';

        setTimeout(() => {
          onJump(dir, startedInWeekGrid);
          contentEl.style.transition = 'none';
          contentEl.style.transform = `translateX(${dx > 0 ? -36 : 36}px)`;
          contentEl.style.opacity = '0.75';
          requestAnimationFrame(() => {
            contentEl.style.transition = 'transform 0.18s ease, opacity 0.18s ease';
            contentEl.style.transform = 'translateX(0)';
            contentEl.style.opacity = '1';
            setTimeout(() => {
              if (axis === null) {
                contentEl.style.transition = '';
                contentEl.style.transform = '';
                contentEl.style.opacity = '';
              }
            }, 190);
          });
        }, 115);
      } else {
        hideArrows();
        contentEl.style.transition = 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)';
        contentEl.style.transform = 'translateX(0)';
        setTimeout(() => {
          if (axis === null) {
            contentEl.style.transition = '';
            contentEl.style.transform = '';
          }
        }, 210);
      }
    };

    // Eventos táctiles nativos (evitan cancelaciones de Chrome Android en week-grid)
    stageEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      startGesture(t.clientX, t.clientY, e.target, 'touch', t.identifier);
    }, { passive: true });

    stageEl.addEventListener('touchmove', (e) => {
      if (mode !== 'touch' || activeId === null) return;
      const t = Array.from(e.touches).find(x => x.identifier === activeId) || e.touches[0];
      if (!t) return;
      moveGesture(t.clientX, t.clientY, e);
    }, { passive: false });

    stageEl.addEventListener('touchend', () => {
      if (mode !== 'touch') return;
      endGesture();
    });

    stageEl.addEventListener('touchcancel', () => {
      if (mode !== 'touch') return;
      axis = null;
      activeId = null;
      hideArrows();
      contentEl.style.transition = 'transform 0.18s ease';
      contentEl.style.transform = 'translateX(0)';
    });

    // Soporte ratón (escritorio)
    stageEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      startGesture(e.clientX, e.clientY, e.target, 'mouse', e.pointerId);
    });
    stageEl.addEventListener('pointermove', (e) => {
      if (mode !== 'mouse' || activeId !== e.pointerId) return;
      moveGesture(e.clientX, e.clientY, e);
    });
    stageEl.addEventListener('pointerup', (e) => {
      if (mode !== 'mouse' || activeId !== e.pointerId) return;
      endGesture();
    });
    stageEl.addEventListener('pointercancel', () => {
      if (mode !== 'mouse') return;
      axis = null;
      activeId = null;
      hideArrows();
      contentEl.style.transform = '';
    });
  }

  attachSwipeStage(dayWrap, (dir) => shiftSelectedDay(dir * 7), false);
  attachSwipeStage(weekWrap, (dir, fromGrid) => shiftWeek(dir, fromGrid && dir < 0), true);
  attachSwipeStage(monthWrap, (dir) => shiftMonth(dir), false);
}

// ---------------- MOVER COMIDAS Y TAREAS ----------------
// Mueve una comida o tarea a otro día o comida del día. Se guarda en la nube de una sola vez
// (o se mueve del todo o no se mueve) y, si es una tarea con hora, con su recordatorio nuevo.
// Devuelve false si no hay nada que mover.
function moveCalendarEntry(fromDate, fromSlot, id, toDate, toSlot) {
  const entry = data.calendar[fromDate]?.[fromSlot]?.[id];
  if (!entry || (toDate === fromDate && toSlot === fromSlot)) return false;
  const isTask = fromSlot === 'tareas';

  data.calendar[toDate] = data.calendar[toDate] || {};
  data.calendar[toDate][toSlot] = data.calendar[toDate][toSlot] || {};
  data.calendar[toDate][toSlot][id] = entry;
  delete data.calendar[fromDate][fromSlot][id];

  // El recordatorio se prepara antes para que viaje dentro del mismo guardado.
  if (isTask) syncTaskReminder(toDate, id, entry, { skipTaskWrite: true });
  saveLocal();
  cloudWrite('', 'PATCH', {
    [`calendar/${fromDate}/${fromSlot}/${id}`]: null,
    [`calendar/${toDate}/${toSlot}/${id}`]: entry
  });

  if (isTask) {
    emitNotification({
      kind: 'task_moved', title: entry.text, fromDate, toDate, slot: toSlot,
      targetAuthor: entry.author || '', targetClientId: entry.authorClientId || ''
    });
  } else if (isOtherUsersEntry(entry)) {
    emitNotification({
      kind: 'meal_moved', title: entry.title, fromDate, toDate, fromSlot, slot: toSlot,
      targetAuthor: entry.author || '', targetClientId: entry.authorClientId || ''
    });
  }
  return true;
}

// «vie 18 · Comida»
function moveLabel(dateKey, slotKey) {
  const dayLbl = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric' }).format(parseDateKey(dateKey));
  return `${dayLbl} · ${SLOTS.find(s => s.key === slotKey)?.label || ''}`;
}

// ---------------- DRAG & DROP ----------------
function attachDragHandlers(containerEl, scrollHostEl = null) {
  containerEl.querySelectorAll('.drag-handle').forEach(handle => {
    handle.addEventListener('pointerdown', (e) => {
      const fromDate = handle.dataset.dragDate;
      const fromSlot = handle.dataset.dragSlot;
      const id = handle.dataset.dragId;
      const entry = data.calendar[fromDate]?.[fromSlot]?.[id];
      if (!entry) return;

      const isMouse = e.pointerType === 'mouse';
      if (isMouse) e.preventDefault();

      const startX = e.clientX;
      const startY = e.clientY;
      const isTask = fromSlot === 'tareas';
      const rowEl = handle.closest('.entry-item');

      let isDragging = false;
      let holdTimer = null;
      let ghost = null;
      let lastTarget = null;
      let lastClientX = startX;
      let lastClientY = startY;

      const beginDrag = () => {
        if (isDragging) return;
        isDragging = true;
        handle.classList.add('holding');
        if (rowEl) rowEl.classList.add('drag-armed');
        if (!isMouse && navigator.vibrate) {
          try { navigator.vibrate(20); } catch (err) {}
        }

        ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.textContent = entry.title || entry.text;
        ghost.style.left = lastClientX + 'px';
        ghost.style.top = lastClientY + 'px';
        document.body.appendChild(ghost);
      };

      if (!isMouse) {
        holdTimer = setTimeout(beginDrag, 260);
      }

      const updateHover = (cx, cy) => {
        if (ghost) {
          ghost.style.left = cx + 'px';
          ghost.style.top = cy + 'px';
        }

        if (cy < 80) window.scrollBy(0, -10);
        else if (cy > window.innerHeight - 80) window.scrollBy(0, 10);

        if (scrollHostEl) {
          const rect = scrollHostEl.getBoundingClientRect();
          if (cx < rect.left + 26) scrollHostEl.scrollLeft -= 10;
          else if (cx > rect.right - 26) scrollHostEl.scrollLeft += 10;
        }

        const elUnder = document.elementFromPoint(cx, cy);
        const candidate = elUnder?.closest('[data-drop-date]');
        let validTarget = null;
        if (candidate) {
          const tSlot = candidate.dataset.dropSlot || fromSlot;
          if ((tSlot === 'tareas') === isTask) validTarget = candidate;
        }

        if (lastTarget && lastTarget !== validTarget) lastTarget.classList.remove('drop-hover');
        if (validTarget) validTarget.classList.add('drop-hover');
        lastTarget = validTarget;
      };

      const cleanup = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        handle.classList.remove('holding');
        if (rowEl) rowEl.classList.remove('drag-armed');
        if (ghost) { ghost.remove(); ghost = null; }
        if (lastTarget) { lastTarget.classList.remove('drop-hover'); lastTarget = null; }
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', cleanup);
        window.removeEventListener('touchmove', onTouchMoveBlock);
        window.removeEventListener('touchcancel', cleanup);
      };

      const onTouchMoveBlock = (tev) => {
        if (isDragging && tev.cancelable) {
          tev.preventDefault();
        }
      };

      const onPointerMove = (ev) => {
        lastClientX = ev.clientX;
        lastClientY = ev.clientY;
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);

        if (!isDragging) {
          if (isMouse) {
            if (dist > 4) beginDrag();
            else return;
          } else {
            if (dist > 8) cleanup();
            return;
          }
        }

        updateHover(ev.clientX, ev.clientY);
      };

      const onPointerUp = (ev) => {
        const wasDragging = isDragging;
        const cx = ev.clientX;
        const cy = ev.clientY;
        cleanup();
        if (!wasDragging) return;

        const elUnder = document.elementFromPoint(cx, cy);
        const target = elUnder?.closest('[data-drop-date]');
        if (!target) return;

        const toDate = target.dataset.dropDate;
        const toSlot = target.dataset.dropSlot || fromSlot;
        if ((toSlot === 'tareas') !== isTask) return;
        if (!moveCalendarEntry(fromDate, fromSlot, id, toDate, toSlot)) return;
        renderCalendar();
        toast(`Movido a ${moveLabel(toDate, toSlot)}`);
      };

      window.addEventListener('touchmove', onTouchMoveBlock, { passive: false });
      window.addEventListener('touchcancel', cleanup);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', cleanup);
    });
  });
}

// ---------------- RENDER CALENDARIO ----------------
function buildEntryRow(dateKey, slotKey, id, item, compact = false) {
  const row = document.createElement('div');
  row.className = 'entry-item' + (compact ? ' compact' : '');

  if (slotKey === 'tareas') {
    row.innerHTML = `
      <span class="drag-handle" title="Mantén pulsado para mover" data-drag-date="${esc(dateKey)}" data-drag-slot="tareas" data-drag-id="${esc(id)}">⋮⋮</span>
      <input type="checkbox" class="check-box" ${item.done ? 'checked' : ''} />
      <div class="entry-main">
        <div class="entry-title entry-editable ${item.done ? 'done' : ''}">${esc(item.text)}</div>
        <div class="entry-meta">${item.time ? '🕒 ' + esc(item.time) + ' · ' : ''}${item.serie ? '🔁 · ' : ''}por ${esc(item.author || 'Casa')}</div>
      </div>
      ${compact ? '' : '<button class="btn btn-ghost btn-xs" title="Editar" aria-label="Editar">✏️</button>'}
      <button class="btn btn-ghost btn-xs" title="Eliminar" aria-label="Eliminar">✕</button>
    `;
    row.querySelector('.entry-title').onclick = () => openEditEntryModal(dateKey, slotKey, id);
    row.querySelector('input').onchange = (e) => {
      item.done = e.target.checked;
      saveLocal();
      cloudWrite(`calendar/${dateKey}/tareas/${id}`, 'PATCH', { done: item.done });
      syncTaskReminder(dateKey, id, item);
      renderCalendar();
    };
  } else {
    const hasRecipe = item.recipeId && data.recipes[item.recipeId];
    row.innerHTML = `
      <span class="drag-handle" title="Mantén pulsado para mover" data-drag-date="${esc(dateKey)}" data-drag-slot="${esc(slotKey)}" data-drag-id="${esc(id)}">⋮⋮</span>
      <div class="entry-main">
        <div class="entry-title ${hasRecipe ? 'entry-link' : 'entry-editable'}">${hasRecipe ? '📖 ' : ''}${esc(item.title)}</div>
        ${compact ? '' : `<div class="entry-meta">por ${esc(item.author || 'Casa')}${item.comensales ? ` · 👥 ${esc(item.comensales)}` : ''}</div>`}
      </div>
      ${compact ? '' : '<button class="btn btn-ghost btn-xs" title="Editar" aria-label="Editar">✏️</button>'}
      <button class="btn btn-ghost btn-xs" title="Eliminar" aria-label="Eliminar">✕</button>
    `;
    // Con receta: abre la receta. Sin receta: se edita.
    row.querySelector('.entry-title').onclick = hasRecipe
      ? () => openRecipeDetail(item.recipeId)
      : () => openEditEntryModal(dateKey, slotKey, id);
  }

  const editBtn = row.querySelector('button[title="Editar"]');
  if (editBtn) editBtn.onclick = () => openEditEntryModal(dateKey, slotKey, id);

  row.querySelector('button[title="Eliminar"]').onclick = () => {
    const later = slotKey === 'tareas' && item.serie ? findSerie(item.serie, dateKey) : [];
    if (later.length > 1) openDeleteSerieModal(dateKey, id, later);
    else deleteCalendarEntries([{ dateKey, slotKey, id }]);
  };
  return row;
}

// ---------------- TAREAS QUE SE REPITEN ----------------
// Cada repetición es una tarea normal con el mismo «serie», así se puede tachar o mover una sola.
const REPEAT_OPTIONS = { no: 'No se repite', dia: 'Cada día', semana: 'Cada semana', '2semanas': 'Cada 2 semanas', mes: 'Cada mes' };
const MAX_REPEATS = 100;

function addMonthsKey(dateKey, months) {
  const d = parseDateKey(dateKey);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return toDateKey(d);
}

function repeatDates(startKey, repeat, untilKey) {
  const until = untilKey && untilKey >= startKey ? untilKey : addMonthsKey(startKey, 3);
  const out = [];
  const start = parseDateKey(startKey);
  for (let i = 0; out.length < MAX_REPEATS; i++) {
    let d;
    if (repeat === 'mes') {
      d = new Date(start.getFullYear(), start.getMonth() + i, start.getDate());
      if (d.getDate() !== start.getDate()) { if (i > MAX_REPEATS * 2) break; continue; } // 31 en meses de 30: se salta
    } else {
      const step = repeat === 'dia' ? 1 : repeat === 'semana' ? 7 : 14;
      d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * step);
    }
    const key = toDateKey(d);
    if (key > until) break;
    out.push(key);
  }
  return out;
}

// Esta tarea y las siguientes de la misma serie (por fecha).
function findSerie(serie, fromKey) {
  const out = [];
  Object.keys(data.calendar).sort().forEach(day => {
    if (day < fromKey) return;
    Object.entries(data.calendar[day]?.tareas || {}).forEach(([id, item]) => {
      if (item && item.serie === serie) out.push({ dateKey: day, slotKey: 'tareas', id, item });
    });
  });
  return out;
}

// Para «Editar»: si se marca «aplicar también a las siguientes», todas; si no, solo esta.
function getSerieTargets(dateKey, id, item) {
  const all = document.getElementById('editSerieAll');
  if (item.serie && all && all.checked) return findSerie(item.serie, dateKey);
  return [{ dateKey, id, item }];
}

function openDeleteSerieModal(dateKey, id, later, skipHistory = false) {
  const item = later.find(t => t.id === id)?.item;
  if (!item) return;
  openModal(`
    <div class="modal-head">
      <h2>🔁 Borrar tarea que se repite</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p style="margin-top:0;"><strong>${esc(item.text)}</strong> · ${esc(formatShortDateKey(dateKey))}</p>
    <div style="display:flex; flex-direction:column; gap:8px;">
      <button type="button" class="btn btn-ghost btn-block" id="btnDelOne">Solo esta</button>
      <button type="button" class="btn btn-danger btn-block" id="btnDelLater">Esta y las siguientes (${later.length})</button>
    </div>
  `, { skipHistory, onRestore: () => openDeleteSerieModal(dateKey, id, findSerie(item.serie, dateKey), true) });
  document.getElementById('btnDelOne').onclick = () => { closeModal(); deleteCalendarEntries([{ dateKey, slotKey: 'tareas', id }]); };
  document.getElementById('btnDelLater').onclick = () => { closeModal(); deleteCalendarEntries(later); };
}

// «Repetir semana»: copia las comidas (y si se quiere, las tareas) a la semana siguiente.
function openCopyWeekModal(skipHistory = false) {
  const from = weekRange(state.weekOffset);
  const to = weekRange(state.weekOffset + 1);
  const fmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
  const range = (days) => `${fmt.format(parseDateKey(days[0]))} – ${fmt.format(parseDateKey(days[6]))}`;
  let meals = 0, tasks = 0, targetBusy = 0;
  from.forEach(day => {
    ['desayuno', 'comida', 'cena'].forEach(s => { meals += Object.keys(data.calendar[day]?.[s] || {}).length; });
    tasks += Object.values(data.calendar[day]?.tareas || {}).filter(t => t && !t.serie).length;
  });
  to.forEach(day => SLOTS.forEach(s => { targetBusy += Object.keys(data.calendar[day]?.[s.key] || {}).length; }));

  openModal(`
    <div class="modal-head">
      <h2>📋 Repetir semana</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p style="margin-top:0;">Copiar <strong>${esc(range(from))}</strong> a la semana del <strong>${esc(range(to))}</strong>.</p>
    ${meals || tasks ? `
      <label class="switch-row" style="margin-top:0;">
        <span style="font-size:0.9rem;">🍽️ Comidas (${meals})</span>
        <input type="checkbox" id="cwMeals" ${meals ? 'checked' : 'disabled'} />
      </label>
      <label class="switch-row">
        <span style="font-size:0.9rem;">⏰ Tareas (${tasks})</span>
        <input type="checkbox" id="cwTasks" ${tasks ? '' : 'disabled'} />
      </label>
      ${targetBusy ? `<p class="settings-hint">La semana siguiente ya tiene ${targetBusy} ${targetBusy === 1 ? 'cosa' : 'cosas'}: no se borran, lo copiado se añade.</p>` : ''}
      <p class="settings-hint">Las tareas que ya se repiten solas no se copian.</p>
      <button type="button" class="btn btn-primary btn-block" id="btnCopyWeekGo" style="margin-top:12px;">Copiar a la semana siguiente</button>
    ` : '<div class="empty-msg">Esta semana está vacía: no hay nada que copiar.</div>'}
  `, { skipHistory, onRestore: () => openCopyWeekModal(true) });

  const go = document.getElementById('btnCopyWeekGo');
  if (!go) return;
  go.onclick = () => {
    const withMeals = document.getElementById('cwMeals').checked;
    const withTasks = document.getElementById('cwTasks').checked;
    const updates = {};
    const newTasks = [];
    from.forEach((day, i) => {
      const target = to[i];
      SLOTS.forEach(s => {
        const isTask = s.key === 'tareas';
        if ((isTask && !withTasks) || (!isTask && !withMeals)) return;
        Object.values(data.calendar[day]?.[s.key] || {}).forEach(item => {
          if (!item || (isTask && item.serie)) return;
          const id = uid();
          const copy = isTask
            ? { text: item.text, time: item.time || '', avisar: item.avisar !== false, done: false, author: cfg.userName || 'Yo', authorClientId: MY_CLIENT_ID }
            : { title: item.title, recipeId: item.recipeId || '', author: cfg.userName || 'Yo', authorClientId: MY_CLIENT_ID };
          data.calendar[target] = data.calendar[target] || {};
          data.calendar[target][s.key] = data.calendar[target][s.key] || {};
          data.calendar[target][s.key][id] = copy;
          updates[`calendar/${target}/${s.key}/${id}`] = copy;
          if (isTask) newTasks.push([target, id, copy]);
        });
      });
    });
    const n = Object.keys(updates).length;
    if (!n) { closeModal(); return; }
    saveLocal();
    cloudWrite('', 'PATCH', updates);
    newTasks.forEach(([day, id, t]) => syncTaskReminder(day, id, t));
    emitNotification({ kind: 'week_copied', title: range(to), date: to[0], slot: '', targetAuthor: '', targetClientId: '' });
    closeModal();
    shiftWeek(1);
    toast(`📋 ${n} ${n === 1 ? 'cosa copiada' : 'cosas copiadas'} a la semana siguiente`, 3500);
  };
}

// Borra comidas o tareas del calendario (con «Deshacer» y aviso a la familia si eran de otra persona).
function deleteCalendarEntries(list) {
  const removed = [];
  list.forEach(({ dateKey, slotKey, id }) => {
    const item = data.calendar[dateKey]?.[slotKey]?.[id];
    if (!item) return;
    const snapshot = { ...item };
    delete data.calendar[dateKey][slotKey][id];
    cloudWrite(`calendar/${dateKey}/${slotKey}/${id}`, 'DELETE');
    if (slotKey === 'tareas') removeTaskReminder(id, snapshot);
    removed.push({ dateKey, slotKey, id, item: snapshot });
  });
  if (!removed.length) return;
  saveLocal();

  const first = removed[0];
  if (isOtherUsersEntry(first.item)) {
    emitNotification({
      kind: first.slotKey === 'tareas' ? 'task_deleted' : 'meal_deleted',
      title: first.slotKey === 'tareas' ? first.item.text : first.item.title,
      date: first.dateKey,
      slot: first.slotKey,
      targetAuthor: first.item.author || '',
      targetClientId: first.item.authorClientId || ''
    });
  }

  renderCalendar();
  const name = first.slotKey === 'tareas' ? first.item.text : first.item.title;
  showUndoPopup(removed.length === 1 ? `🗑️ "${name}" borrado` : `🗑️ ${removed.length} borrados`, undoCalendarDelete(removed));
}

// Editar una comida o tarea ya puesta en el calendario.
function openEditEntryModal(dateKey, slotKey, id, skipHistory = false) {
  const item = data.calendar[dateKey]?.[slotKey]?.[id];
  if (!item) return;
  const isTask = slotKey === 'tareas';
  const slotInfo = SLOTS.find(s => s.key === slotKey);
  let recipeId = item.recipeId && data.recipes[item.recipeId] ? item.recipeId : '';

  openModal(`
    <div class="modal-head">
      <h2>✏️ Editar ${isTask ? 'tarea' : esc(slotInfo.label.toLowerCase())}</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <p class="settings-hint" style="margin-top:0;">${esc(formatShortDateKey(dateKey))} · ${slotInfo.icon} ${esc(slotInfo.label)}</p>
    <form id="editEntryForm">
      ${isTask ? `
        <label>Tarea o recordatorio</label>
        <input type="text" id="editText" value="${esc(item.text)}" maxlength="300" required />
        <label>Hora (opcional)</label>
        <input type="time" id="editTime" value="${esc(item.time || '')}" />
        <label class="switch-row" id="editAvisarRow" style="margin-top:10px; ${item.time && isCloudEnabled() ? '' : 'display:none;'}">
          <span style="font-size:0.85rem;">🔔 Avisar a la familia a esa hora</span>
          <input type="checkbox" id="editAvisar" ${item.avisar === false ? '' : 'checked'} />
        </label>
        <div id="editSerieWrap"></div>
      ` : `
        <label>Plato</label>
        <input type="text" id="editTitle" value="${esc(item.title)}" maxlength="200" required />
        <div id="editLinkedWrap"></div>
        ${dinersFieldHtml('editDiners', item.comensales || '')}
      `}
      <div class="row-gap" style="align-items:flex-end;">
        <div style="flex:1;">
          <label>📅 Día</label>
          <input type="date" id="editDate" value="${esc(dateKey)}" required />
        </div>
        ${isTask ? '' : `
          <div style="flex:1;">
            <label>Comida del día</label>
            <select id="editSlot">
              ${SLOTS.filter(s => s.key !== 'tareas').map(s => `<option value="${s.key}" ${s.key === slotKey ? 'selected' : ''}>${s.icon} ${esc(s.label)}</option>`).join('')}
            </select>
          </div>`}
      </div>
      <div style="margin-top:16px;">
        <button type="submit" class="btn btn-primary btn-block">Guardar cambios</button>
      </div>
      ${isTask ? '' : `<button type="button" class="btn btn-soft btn-block" id="btnEditCooked" style="margin-top:8px;">🍳 Lo he cocinado (guardar en Platos hechos)</button>`}
    </form>
  `, { skipHistory, onRestore: () => openEditEntryModal(dateKey, slotKey, id, true) });

  if (isTask) {
    const timeEl = document.getElementById('editTime');
    const avisarRow = document.getElementById('editAvisarRow');
    timeEl.oninput = () => { avisarRow.style.display = (timeEl.value && isCloudEnabled()) ? 'flex' : 'none'; };
    const later = item.serie ? findSerie(item.serie, dateKey) : [];
    if (later.length > 1) {
      document.getElementById('editSerieWrap').innerHTML = `
        <label class="switch-row" style="margin-top:10px;">
          <span style="font-size:0.85rem;">🔁 Cambiar también las siguientes (${later.length - 1})</span>
          <input type="checkbox" id="editSerieAll" checked />
        </label>`;
    }
  } else {
    const linkedWrap = document.getElementById('editLinkedWrap');
    const renderLinked = () => {
      if (!recipeId) { linkedWrap.innerHTML = ''; return; }
      linkedWrap.innerHTML = `
        <div class="row-gap" style="margin-top:8px; flex-wrap:wrap;">
          <span class="cal-linked-pill">
            <span>📖 Vinculada a: ${esc(data.recipes[recipeId].title)}</span>
            <button type="button" id="btnEditUnlink" title="Desvincular receta" aria-label="Desvincular receta">✕</button>
          </span>
          <button type="button" class="btn btn-soft btn-xs" id="btnEditSeeRecipe">Ver receta</button>
        </div>`;
      document.getElementById('btnEditUnlink').onclick = () => { recipeId = ''; renderLinked(); };
      document.getElementById('btnEditSeeRecipe').onclick = () => openRecipeDetail(recipeId);
    };
    renderLinked();
    // «Lo he cocinado»: pasa el plato a «Platos hechos» (con su receta, para saber qué se gasta de «En casa»).
    document.getElementById('btnEditCooked').onclick = () => {
      const title = document.getElementById('editTitle').value.trim() || item.title;
      openAddCookedModal(title, recipeId);
    };
  }

  document.getElementById('editEntryForm').onsubmit = (e) => {
    e.preventDefault();
    let changes;
    if (isTask) {
      const text = document.getElementById('editText').value.trim();
      if (!text) return;
      changes = {
        text,
        time: document.getElementById('editTime').value,
        avisar: document.getElementById('editAvisar').checked
      };
    } else {
      const title = document.getElementById('editTitle').value.trim();
      if (!title) return;
      changes = { title, recipeId, comensales: readDiners('editDiners') };
    }
    const newDate = document.getElementById('editDate').value || dateKey;
    const newSlot = isTask ? slotKey : (document.getElementById('editSlot').value || slotKey);
    const targets = typeof getSerieTargets === 'function' && isTask ? getSerieTargets(dateKey, id, item) : [{ dateKey, id, item }];
    targets.forEach(t => {
      Object.assign(t.item, changes);
      cloudWrite(`calendar/${t.dateKey}/${slotKey}/${t.id}`, 'PATCH', changes);
      if (isTask) syncTaskReminder(t.dateKey, t.id, t.item);
    });
    saveLocal();
    if (isOtherUsersEntry(item)) {
      emitNotification({
        kind: isTask ? 'task_edited' : 'meal_edited',
        title: isTask ? changes.text : changes.title,
        date: dateKey,
        slot: slotKey,
        targetAuthor: item.author || '',
        targetClientId: item.authorClientId || ''
      });
    }
    // Cambio de día o de comida: solo esta (en una serie, las demás se quedan en su día).
    const moved = moveCalendarEntry(dateKey, slotKey, id, newDate, newSlot);
    closeModal();
    if (moved) {
      state.selectedDate = newDate;
      syncOffsetsToSelected();
    }
    renderCalendar();
    const saved = targets.length > 1 ? `Cambios guardados en ${targets.length} tareas` : 'Cambios guardados';
    toast(moved ? `${saved} · movido a ${moveLabel(newDate, newSlot)}` : saved, moved ? 3500 : 2600);
  };
}

function renderSlotDotsHtml(dateKey) {
  const dayData = data.calendar[dateKey] || {};
  const dots = SLOTS
    .filter(s => dayData[s.key] && Object.keys(dayData[s.key]).length > 0)
    .map(s => `<span class="dot-${s.key}" title="${esc(s.label)}"></span>`);
  return { html: dots.join(''), count: dots.length };
}

function renderDaySlotsInto(targetEl, dateKey) {
  const dayObj = data.calendar[dateKey] || {};
  targetEl.innerHTML = '';

  SLOTS.forEach(slot => {
    const entries = dayObj[slot.key] || {};
    const keys = Object.keys(entries);
    const card = document.createElement('div');
    card.className = `card slot-card-${slot.key}`;
    card.dataset.dropDate = dateKey;
    card.dataset.dropSlot = slot.key;
    card.innerHTML = `
      <div class="slot-header">
        <div class="slot-title">${slot.icon} ${slot.label}</div>
        <button class="btn btn-sm btn-slot-add" data-add-slot="${slot.key}">+ Añadir</button>
      </div>
    `;
    if (keys.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size:0.82rem; color:var(--muted); padding:2px 0;';
      empty.textContent = slot.key === 'tareas' ? 'Sin tareas programadas' : 'Nada programado aún';
      card.appendChild(empty);
    } else {
      keys.forEach(id => card.appendChild(buildEntryRow(dateKey, slot.key, id, entries[id], false)));
    }
    card.querySelector('[data-add-slot]').onclick = () => openAddCalendarModal(dateKey, slot.key);
    targetEl.appendChild(card);
  });

  attachDragHandlers(targetEl);
}

// Cómo se ve la semana en este móvil: 'lista' (por defecto) o 'columnas'.
function weekLayout() {
  return cfg.weekLayout === 'columnas' ? 'columnas' : 'lista';
}

// Semana en lista: cada día con sus cuatro franjas en filas compactas.
function renderWeekList(mon, todayKey) {
  const listEl = document.getElementById('weekList');
  listEl.innerHTML = '';
  const fmtDay = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const key = toDateKey(d);
    const dayObj = data.calendar[key] || {};
    const rawTitle = fmtDay.format(d);
    const dayCard = document.createElement('div');
    dayCard.className = 'card wl-day' + (key === todayKey ? ' today' : '');
    dayCard.dataset.dayKey = key;
    dayCard.innerHTML = `
      <div class="week-day-head">
        <strong>${key === todayKey ? 'Hoy · ' : ''}${esc(rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1))}</strong>
        <button class="btn btn-ghost btn-xs" data-open-day>Día</button>
      </div>`;
    dayCard.querySelector('[data-open-day]').onclick = () => {
      state.selectedDate = key;
      syncOffsetsToSelected();
      navigateState({ calMode: 'day' });
    };
    // Franjas con algo: una fila cada una. Franjas vacías: solo un botón pequeño «+» (también sirve para soltar ahí).
    const addRow = document.createElement('div');
    addRow.className = 'wl-add-row';
    SLOTS.forEach(slot => {
      const ids = Object.keys(dayObj[slot.key] || {});
      if (!ids.length) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `wl-add-chip week-slot-${slot.key}`;
        chip.dataset.dropDate = key;
        chip.dataset.dropSlot = slot.key;
        chip.setAttribute('aria-label', `Añadir a ${slot.label}`);
        chip.innerHTML = `<span class="week-slot-top">+ ${slot.icon} ${esc(slot.label.split(' ')[0])}</span>`;
        chip.onclick = () => openAddCalendarModal(key, slot.key);
        addRow.appendChild(chip);
        return;
      }
      const row = document.createElement('div');
      row.className = `wl-slot week-slot-${slot.key}`;
      row.dataset.dropDate = key;
      row.dataset.dropSlot = slot.key;
      row.innerHTML = `
        <div class="wl-slot-label week-slot-top"><span>${slot.icon}</span><span>${esc(slot.label.split(' ')[0])}</span></div>
        <div class="wl-entries"></div>
        <button class="btn btn-xs btn-slot-add" aria-label="Añadir a ${esc(slot.label)}">+</button>`;
      const entriesEl = row.querySelector('.wl-entries');
      ids.forEach(id => entriesEl.appendChild(buildEntryRow(key, slot.key, id, dayObj[slot.key][id], true)));
      row.querySelector('.btn-slot-add').onclick = () => openAddCalendarModal(key, slot.key);
      dayCard.appendChild(row);
    });
    if (addRow.children.length) dayCard.appendChild(addRow);
    listEl.appendChild(dayCard);
  }
  attachDragHandlers(listEl);
}

document.querySelectorAll('[data-week-layout]').forEach(b => {
  b.onclick = () => {
    cfg.weekLayout = b.dataset.weekLayout;
    saveCfg();
    renderCalendar();
    if (weekLayout() === 'columnas') {
      scrollWeekToDate(state.selectedDate);
      requestAnimationFrame(() => scrollWeekToDate(state.selectedDate));
    }
  };
});

function adjustWeekGridMinHeight() {
  const wg = document.getElementById('weekGrid');
  if (!wg || state.activeTab !== 'calendar' || state.calMode !== 'week') return;
  const topFromDoc = wg.getBoundingClientRect().top + window.scrollY;
  const navEl = document.querySelector('.bottom-nav');
  const navH = navEl ? navEl.offsetHeight : 66;
  const avail = Math.max(380, Math.floor(window.innerHeight - topFromDoc - navH - 22));
  wg.style.setProperty('--week-min-h', `${avail}px`);
}
window.addEventListener('resize', adjustWeekGridMinHeight);

function renderCalendar() {
  const today = new Date();
  const todayKey = toDateKey(today);
  const mon = getMonday(today, state.weekOffset);
  const sun = new Date(mon);
  sun.setDate(sun.getDate() + 6);

  const container = document.getElementById('mainContainer');
  const columns = weekLayout() === 'columnas';
  container.classList.toggle('wide-week', state.activeTab === 'calendar' && state.calMode === 'week' && columns);
  // Semana: «Lista» (los 7 días uno debajo de otro) o «Columnas» (un día al lado de otro).
  document.querySelectorAll('[data-week-layout]').forEach(b => b.classList.toggle('active', b.dataset.weekLayout === weekLayout()));
  document.getElementById('weekGrid').style.display = columns ? '' : 'none';
  document.getElementById('weekGridHint').style.display = columns ? '' : 'none';
  document.getElementById('weekList').style.display = columns ? 'none' : '';
  if (columns) document.getElementById('weekList').innerHTML = '';
  else document.getElementById('weekGrid').innerHTML = '';

  if (state.calMode === 'month') {
    const monthDate = new Date(today.getFullYear(), today.getMonth() + state.monthOffset, 1);
    const fmtMonth = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
    const monthStr = fmtMonth.format(monthDate); // «diciembre de 2026» → «Diciembre de 2026»
    document.getElementById('periodTitle').textContent = monthStr.charAt(0).toUpperCase() + monthStr.slice(1);
  } else {
    const fmtShort = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
    document.getElementById('periodTitle').textContent = `${fmtShort.format(mon)} – ${fmtShort.format(sun)}`;
  }

  document.getElementById('btnCalModeDay').classList.toggle('active', state.calMode === 'day');
  document.getElementById('btnCalModeWeek').classList.toggle('active', state.calMode === 'week');
  document.getElementById('btnCalModeMonth').classList.toggle('active', state.calMode === 'month');

  document.getElementById('dayViewWrap').style.display = state.calMode === 'day' ? 'block' : 'none';
  document.getElementById('weekViewWrap').style.display = state.calMode === 'week' ? 'block' : 'none';
  document.getElementById('monthViewWrap').style.display = state.calMode === 'month' ? 'block' : 'none';

  if (state.calMode === 'day') {
    const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const strip = document.getElementById('dayStrip');
    strip.innerHTML = '';

    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      const key = toDateKey(d);
      const dotsInfo = renderSlotDotsHtml(key);

      const pill = document.createElement('div');
      pill.className = 'day-pill' + (key === state.selectedDate ? ' active' : '') + (key === todayKey ? ' today' : '');
      pill.dataset.dropDate = key;
      pill.innerHTML = `
        <span class="d-name">${dayNames[i]}</span>
        <span class="d-num">${d.getDate()}</span>
        <div class="day-dots ${dotsInfo.count ? 'has-dots' : ''}">${dotsInfo.html}</div>
      `;
      pill.onclick = () => {
        state.selectedDate = key;
        syncOffsetsToSelected();
        renderCalendar();
      };
      strip.appendChild(pill);
    }

    const selDateObj = parseDateKey(state.selectedDate);
    const fmtLong = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    const titleStr = fmtLong.format(selDateObj);
    document.getElementById('selectedDayTitle').textContent =
      (state.selectedDate === todayKey ? 'Hoy · ' : '') + titleStr.charAt(0).toUpperCase() + titleStr.slice(1);

    renderDaySlotsInto(document.getElementById('calendarSlots'), state.selectedDate);

  } else if (state.calMode === 'week' && weekLayout() === 'lista') {
    renderWeekList(mon, todayKey);

  } else if (state.calMode === 'week') {
    const weekGrid = document.getElementById('weekGrid');
    weekGrid.innerHTML = '';
    const fmtDay = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });

    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      const key = toDateKey(d);
      const dayObj = data.calendar[key] || {};
      const rawTitle = fmtDay.format(d);
      const dayTitle = (key === todayKey ? 'Hoy · ' : '') + rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);

      const dayCard = document.createElement('div');
      dayCard.className = 'card week-day-card';
      dayCard.dataset.dayKey = key;
      if (key === todayKey) dayCard.style.borderColor = 'var(--primary)';

      dayCard.innerHTML = `
        <div class="week-day-head">
          <strong>${esc(dayTitle)}</strong>
          <button class="btn btn-ghost btn-xs" data-open-day="${key}">Día</button>
        </div>
      `;
      dayCard.querySelector('[data-open-day]').onclick = () => {
        state.selectedDate = key;
        syncOffsetsToSelected();
        navigateState({ calMode: 'day' });
      };

      SLOTS.forEach(slot => {
        const box = document.createElement('div');
        box.className = `week-slot-box week-slot-${slot.key}`;
        box.dataset.dropDate = key;
        box.dataset.dropSlot = slot.key;

        box.innerHTML = `
          <div class="week-slot-top">
            <span>${slot.icon} ${slot.label}</span>
            <button class="btn btn-xs btn-slot-add" data-w-add="${slot.key}">+</button>
          </div>
        `;
        const entries = dayObj[slot.key] || {};
        Object.keys(entries).forEach(id => box.appendChild(buildEntryRow(key, slot.key, id, entries[id], true)));
        box.querySelector('[data-w-add]').onclick = () => openAddCalendarModal(key, slot.key);
        dayCard.appendChild(box);
      });

      weekGrid.appendChild(dayCard);
    }

    attachDragHandlers(weekGrid, weekGrid);
    adjustWeekGridMinHeight();
    requestAnimationFrame(adjustWeekGridMinHeight);

  } else {
    const monthFirst = new Date(today.getFullYear(), today.getMonth() + state.monthOffset, 1);
    const targetMonth = monthFirst.getMonth();
    const gridStart = getMonday(monthFirst, 0);

    const monthGrid = document.getElementById('monthGrid');
    monthGrid.innerHTML = '';

    const monthLast = new Date(monthFirst.getFullYear(), monthFirst.getMonth() + 1, 0);
    const totalDaysNeeded = ((monthFirst.getDay() === 0 ? 6 : monthFirst.getDay() - 1) + monthLast.getDate());
    const cellCount = totalDaysNeeded > 35 ? 42 : 35;

    for (let i = 0; i < cellCount; i++) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      const key = toDateKey(d);
      const isOther = d.getMonth() !== targetMonth;
      const dotsInfo = renderSlotDotsHtml(key);

      const cell = document.createElement('div');
      cell.className = 'month-cell'
        + (isOther ? ' other-month' : '')
        + (key === state.selectedDate ? ' active' : '')
        + (key === todayKey ? ' today' : '');
      cell.innerHTML = `
        <span class="month-day-num">${d.getDate()}</span>
        <div class="month-dots ${dotsInfo.count ? 'has-dots' : ''}">${dotsInfo.html}</div>
      `;
      cell.onclick = () => {
        state.selectedDate = key;
        syncOffsetsToSelected();
        renderCalendar();
      };
      monthGrid.appendChild(cell);
    }

    const summaryWrap = document.getElementById('monthDaySummary');
    const selDateObj = parseDateKey(state.selectedDate);
    const fmtLong = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    const titleStr = fmtLong.format(selDateObj);
    summaryWrap.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin:12px 0 10px;">
        <h3 style="margin:0; font-size:1rem;">${(state.selectedDate === todayKey ? 'Hoy · ' : '') + esc(titleStr.charAt(0).toUpperCase() + titleStr.slice(1))}</h3>
        <button class="btn btn-soft btn-xs" id="btnMonthGoDay">Abrir vista día</button>
      </div>
      <div id="monthSelectedSlots"></div>
    `;
    document.getElementById('btnMonthGoDay').onclick = () => {
      navigateState({ calMode: 'day' });
    };
    renderDaySlotsInto(document.getElementById('monthSelectedSlots'), state.selectedDate);
  }
}

document.getElementById('btnCalModeDay').onclick = () => navigateState({ calMode: 'day' });
document.getElementById('btnCalModeWeek').onclick = () => {
  navigateState({ calMode: 'week' });
  // Al entrar en Semana se ve el día elegido (hoy si no se ha tocado nada), no siempre el lunes.
  scrollWeekToDate(state.selectedDate);
  requestAnimationFrame(() => scrollWeekToDate(state.selectedDate));
};
document.getElementById('btnCalModeMonth').onclick = () => {
  syncOffsetsToSelected();
  navigateState({ calMode: 'month' });
};

document.getElementById('btnPrevPeriod').onclick = () => {
  if (state.calMode === 'month') shiftMonth(-1);
  else shiftWeek(-1);
};
document.getElementById('btnNextPeriod').onclick = () => {
  if (state.calMode === 'month') shiftMonth(1);
  else shiftWeek(1);
};
document.getElementById('btnToday').onclick = () => {
  state.weekOffset = 0;
  state.monthOffset = 0;
  state.selectedDate = toDateKey(new Date());
  renderCalendar();
  if (state.calMode === 'week') {
    scrollWeekToDate(state.selectedDate);
    requestAnimationFrame(() => scrollWeekToDate(state.selectedDate));
  }
};

// Desplaza la vista semana para que la tarjeta del día indicado quede centrada.
function scrollWeekToDate(key) {
  const wg = document.getElementById('weekGrid');
  if (!wg) return;
  const card = wg.querySelector(`[data-day-key="${key}"]`);
  if (!card) return;
  const max = Math.max(0, wg.scrollWidth - wg.clientWidth);
  const cardRect = card.getBoundingClientRect();
  const gridRect = wg.getBoundingClientRect();
  const target = wg.scrollLeft + (cardRect.left - gridRect.left) - (wg.clientWidth - cardRect.width) / 2;
  wg.scrollLeft = Math.min(max, Math.max(0, target));
}

// ---------------- COMPRA DEL MENÚ DE LA SEMANA ----------------
// Junta los ingredientes de las recetas programadas en la semana, suma cantidades
// y deja sin marcar lo que ya está en la lista o en casa.
const BASIC_INGREDIENT_RE = /^(sal|agua|pimienta|aceite)\b/;

function weekRange(weekOffset) {
  const mon = getMonday(new Date(), weekOffset);
  const days = [];
  for (let i = 0; i < 7; i++) { const d = new Date(mon); d.setDate(mon.getDate() + i); days.push(toDateKey(d)); }
  return days;
}

// Cuántos comen en una comida: lo puesto en esa comida o, si no, lo normal de la casa (⚙️, en este móvil).
function mealDiners(entry) {
  const n = Number(entry && entry.comensales) || Number(cfg.comensales) || 0;
  return n > 0 ? Math.min(30, Math.round(n)) : 0;
}
function dinersFieldHtml(id, value) {
  return `
    <label>👥 Cuántos coméis (opcional)</label>
    <input type="number" id="${id}" min="1" max="30" inputmode="numeric" value="${value ? esc(value) : ''}" placeholder="${cfg.comensales ? `Normalmente ${esc(cfg.comensales)}` : 'Ej. 4'}" />`;
}
function readDiners(id) {
  const n = Math.round(Number(document.getElementById(id)?.value) || 0);
  return n >= 1 && n <= 30 ? n : null;
}

function weekShoppingList(weekOffset) {
  const groups = [];
  const noRecipe = [];
  weekRange(weekOffset).forEach(day => {
    ['desayuno', 'comida', 'cena'].forEach(slot => {
      Object.values(data.calendar[day]?.[slot] || {}).forEach(entry => {
        const r = entry && entry.recipeId && data.recipes[entry.recipeId];
        if (!r) { if (entry && entry.title) noRecipe.push(`${entry.title} (${formatShortDateKey(day)})`); return; }
        // Si la receta dice para cuántos es y sabemos cuántos comen, se recalculan las cantidades.
        const diners = mealDiners(entry);
        const factor = diners && Number(r.raciones) > 0 ? diners / Number(r.raciones) : 1;
        (r.ingredients || []).forEach(ing => {
          const o = normalizeIng(ing);
          if (!o.name || BASIC_INGREDIENT_RE.test(norm(o.name))) return;
          let g = groups.find(x => sameExactProduct(x.name, o.name));
          if (!g) { g = { name: o.name, totals: {}, texts: [], dishes: new Set() }; groups.push(g); }
          g.dishes.add(factor !== 1 ? `${r.title} (${diners} pers.)` : r.title);
          let n = parseQty(o.qty), unit = o.unit || '';
          if (n !== null) n *= factor;
          if (unit === 'al gusto' || n === null) {
            const t = getIngQtyText(o);
            if (t && !g.texts.includes(t)) g.texts.push(t);
            return;
          }
          if (unit === 'kg') { n *= 1000; unit = 'g'; }
          if (unit === 'l') { n *= 1000; unit = 'ml'; }
          g.totals[unit] = (g.totals[unit] || 0) + n;
        });
      });
    });
  });
  groups.forEach(g => {
    const parts = Object.entries(g.totals).map(([unit, n]) => {
      if (unit === 'g' && n >= 1000) return `${formatQty(n / 1000)} kg`;
      if (unit === 'ml' && n >= 1000) return `${formatQty(n / 1000)} l`;
      return unit ? `${formatQty(n)} ${unit}` : formatQty(n);
    });
    g.qty = [...parts, ...g.texts].join(' + ').slice(0, 60);
  });
  groups.sort((a, b) => guessShopCat(a.name).localeCompare(guessShopCat(b.name)) || a.name.localeCompare(b.name));
  return { groups, noRecipe };
}

function openWeekShoppingModal(weekOffset = state.weekOffset, skipHistory = false) {
  const days = weekRange(weekOffset);
  const fmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
  const label = `${fmt.format(parseDateKey(days[0]))} – ${fmt.format(parseDateKey(days[6]))}`;
  const { groups, noRecipe } = weekShoppingList(weekOffset);

  const rows = groups.map((g, idx) => {
    const inList = Boolean(findPendingShop(g.name));
    const atHome = !inList && findPantryMatches(g.name).length > 0;
    const note = inList ? '🛒 ya en la lista' : atHome ? '🥦 en casa' : '';
    return `
      <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
        <div class="row-gap" style="flex:1; align-items:flex-start;">
          <input type="checkbox" class="check-box week-pick" data-idx="${idx}" ${note ? '' : 'checked'} />
          <span>
            <strong>${esc(g.name)}</strong>${g.qty ? ` <span style="color:var(--primary-dark);">(${esc(g.qty)})</span>` : ''}
            ${note ? ` <span class="ing-note">${note}</span>` : ''}
            <br><span class="ing-note">para ${esc([...g.dishes].join(', '))}</span>
          </span>
        </div>
      </label>`;
  }).join('');

  openModal(`
    <div class="modal-head">
      <h2>🛒 Compra del menú</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    <div class="week-bar" style="margin-bottom:8px;">
      <button type="button" class="btn btn-ghost btn-sm" id="btnWSPrev" aria-label="Semana anterior">◀</button>
      <div class="week-title">${esc(label)}</div>
      <button type="button" class="btn btn-ghost btn-sm" id="btnWSNext" aria-label="Semana siguiente">▶</button>
    </div>
    ${groups.length ? `
      <p class="settings-hint" style="margin-top:0;">Ingredientes de las recetas programadas esa semana${cfg.comensales ? `, calculados para ${esc(cfg.comensales)} (o los que pusisteis en cada comida)` : ''}. Lo que ya tenéis sale sin marcar.</p>
      <div style="max-height:46vh; overflow-y:auto; margin-bottom:10px;">${rows}</div>
      <button type="button" class="btn btn-primary btn-block" id="btnWSAdd">Añadir marcados a la compra</button>
    ` : `<div class="empty-msg">No hay recetas con ingredientes programadas esa semana.<br>Pon comidas eligiendo una receta guardada para que salgan aquí.</div>`}
    ${noRecipe.length ? `<div class="settings-hint">Sin receta (no cuentan): ${esc(noRecipe.slice(0, 6).join(', '))}${noRecipe.length > 6 ? '...' : ''}</div>` : ''}
  `, { skipHistory, onRestore: () => openWeekShoppingModal(weekOffset, true) });

  document.getElementById('btnWSPrev').onclick = () => openWeekShoppingModal(weekOffset - 1, true);
  document.getElementById('btnWSNext').onclick = () => openWeekShoppingModal(weekOffset + 1, true);
  const addBtn = document.getElementById('btnWSAdd');
  if (addBtn) addBtn.onclick = () => {
    let added = 0, already = 0;
    sheet.querySelectorAll('.week-pick:checked').forEach(cb => {
      const g = groups[Number(cb.dataset.idx)];
      if (!g) return;
      const res = addShoppingItem(g.name, g.qty);
      if (res.status === 'added') added++; else already++;
    });
    saveLocal();
    closeModal();
    renderShopping();
    toast(shopAddSummary(added, already), 3500);
  };
}

if ('wakeLock' in navigator) {
  const keepAwakeToggle = document.getElementById('keepAwakeToggle');
  document.getElementById('keepAwakeRow').hidden = false;
  keepAwakeToggle.checked = Boolean(cfg.keepAwake);
  keepAwakeToggle.onchange = () => {
    cfg.keepAwake = keepAwakeToggle.checked;
    saveCfg();
    updateWakeLock();
    toast(cfg.keepAwake ? '💡 La pantalla no se apagará mientras estés en la compra' : 'La pantalla se apagará como siempre');
  };
}

document.getElementById('btnWeekShop').onclick = () => openWeekShoppingModal(state.weekOffset);
document.getElementById('btnCopyWeek').onclick = () => openCopyWeekModal();
document.getElementById('btnProposeMenu').onclick = () => openProposeMenuModal();

// ---------------- PROPONER EL MENÚ DE LA SEMANA ----------------
// Rellena las comidas y cenas vacías (de hoy en adelante) con recetas. Puntúa cada receta:
// favorita, hace tiempo que no se hace, se puede cocinar con lo que hay en casa; no repite en la semana.
const NOT_MAIN_DISH_RE = /postre|dulce|bebida|c[oó]ctel|salsa|aderezo|dip|aperitivo|picar|tapa|pincho|guarnici|acompa|b[aá]sico|fondo de despensa|masa|panader|desayuno|merienda/i;

function menuCandidates() {
  const all = Object.entries(data.recipes || {}).filter(([, r]) => r && r.title);
  // Solo platos «de comer»: fuera postres, salsas, bebidas... (si quedan muy pocas, valen todas).
  const mains = all.filter(([, r]) => !getRecipeTags(r).some(t => NOT_MAIN_DISH_RE.test(t)));
  return mains.length >= 3 ? mains : all;
}

function recipeMenuScore(id, r, last, pantryNames, jitter = 0) {
  let score = 10 + jitter; // un poco de azar para que no salga siempre lo mismo
  if (r.favorita) score += 15;
  const days = last[id] ? daysSince(last[id]) : null;
  score += days === null ? 18 : Math.min(days, 60) / 3;
  if (days !== null && days < 5) score -= 25; // hecha hace nada
  const ings = (r.ingredients || []).map(getIngName).filter(n => n && !BASIC_INGREDIENT_RE.test(norm(n)));
  if (ings.length && pantryNames.length) {
    const have = ings.filter(n => pantryNames.some(p => sameProduct(p, n))).length;
    score += (have / ings.length) * 15;
  }
  return score;
}

function openProposeMenuModal(skipHistory = false, keep = null) {
  const weekOffset = state.weekOffset;
  const days = weekRange(weekOffset).filter(k => k >= toDateKey(new Date()));
  const fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric' });
  const cands = menuCandidates();
  const last = lastMadeMap();
  const pantryNames = Object.values(data.inventory.pantry || {}).map(p => p && p.name).filter(Boolean);
  // Lo que ya está puesto esta semana no se propone otra vez.
  const planned = new Set();
  weekRange(weekOffset).forEach(k => ['desayuno', 'comida', 'cena'].forEach(s =>
    Object.values(data.calendar[k]?.[s] || {}).forEach(e => e && e.recipeId && planned.add(e.recipeId))));

  const st = keep || { slots: { comida: true, cena: true }, picks: null, jitter: {} };
  const ranked = cands
    .filter(([id]) => !planned.has(id))
    .map(([id, r]) => {
      if (st.jitter[id] === undefined) st.jitter[id] = Math.random() * 6;
      return { id, r, score: recipeMenuScore(id, r, last, pantryNames, st.jitter[id]) };
    })
    .sort((a, b) => b.score - a.score);

  if (!st.picks) {
    st.picks = [];
    const used = new Set();
    days.forEach(day => ['comida', 'cena'].forEach(slot => {
      if (!st.slots[slot] || Object.keys(data.calendar[day]?.[slot] || {}).length) return;
      const pick = ranked.find(c => !used.has(c.id));
      if (!pick) return;
      used.add(pick.id);
      st.picks.push({ day, slot, id: pick.id });
    }));
  }

  const slotInfo = (k) => SLOTS.find(s => s.key === k);
  openModal(`
    <div class="modal-head">
      <h2>✨ Proponer menú</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    ${!cands.length ? '<div class="empty-msg">Aún no hay recetas. Añade algunas en la pestaña Recetas y la app podrá proponer el menú.</div>' : `
      <p class="settings-hint" style="margin-top:0;">Para las comidas vacías de esta semana (de hoy en adelante). Primero favoritas, lo que hace tiempo que no hacéis y lo que se puede cocinar con lo que hay en casa.</p>
      <div class="row-gap" style="margin-bottom:8px;">
        <label class="chip ${st.slots.comida ? 'active' : ''}" style="margin:0;"><input type="checkbox" id="pmComida" ${st.slots.comida ? 'checked' : ''} hidden />🍽️ Comidas</label>
        <label class="chip ${st.slots.cena ? 'active' : ''}" style="margin:0;"><input type="checkbox" id="pmCena" ${st.slots.cena ? 'checked' : ''} hidden />🌙 Cenas</label>
      </div>
      ${st.picks.length ? `<div class="propose-list">${st.picks.map((p, i) => `
        <div class="propose-row">
          <div class="propose-when">${esc(fmt.format(parseDateKey(p.day)))} · ${slotInfo(p.slot).icon}</div>
          <div class="propose-dish">${data.recipes[p.id]?.favorita ? '⭐ ' : ''}${esc(data.recipes[p.id]?.title || '')}</div>
          <button type="button" class="btn btn-ghost btn-xs" data-swap="${i}" title="Otra receta" aria-label="Cambiar por otra receta">🔄</button>
          <button type="button" class="btn btn-ghost btn-xs" data-drop="${i}" title="Quitar" aria-label="Quitar esta propuesta">✕</button>
        </div>`).join('')}</div>
        <button type="button" class="btn btn-primary btn-block" id="btnProposeSave" style="margin-top:12px;">Poner ${st.picks.length} en el calendario</button>`
      : '<div class="empty-msg">No hay huecos que rellenar esta semana (o no quedan recetas sin poner).</div>'}
    `}
  `, { skipHistory, onRestore: () => openProposeMenuModal(true, st) });
  if (!cands.length) return;

  const reopen = () => openProposeMenuModal(true, st);
  ['comida', 'cena'].forEach(slot => {
    const cb = document.getElementById(slot === 'comida' ? 'pmComida' : 'pmCena');
    cb.onchange = () => { st.slots[slot] = cb.checked; st.picks = null; reopen(); };
  });
  sheet.querySelectorAll('[data-swap]').forEach(b => {
    b.onclick = () => {
      const i = Number(b.dataset.swap);
      const used = new Set(st.picks.map(p => p.id));
      const order = ranked.filter(c => !used.has(c.id));
      if (!order.length) { toast('No quedan más recetas para cambiar'); return; }
      // Siguiente en la lista (vuelve a empezar al llegar al final), para poder ir viendo opciones.
      st.swapIndex = ((st.swapIndex || 0) + 1) % order.length;
      st.picks[i].id = order[(st.swapIndex - 1 + order.length) % order.length].id;
      reopen();
    };
  });
  sheet.querySelectorAll('[data-drop]').forEach(b => {
    b.onclick = () => { st.picks.splice(Number(b.dataset.drop), 1); reopen(); };
  });
  const save = document.getElementById('btnProposeSave');
  if (save) save.onclick = () => {
    const updates = {};
    st.picks.forEach(p => {
      const r = data.recipes[p.id];
      if (!r) return;
      const id = uid();
      const entry = { title: r.title, recipeId: p.id, author: cfg.userName || 'Yo', authorClientId: MY_CLIENT_ID };
      if (cfg.comensales) entry.comensales = Number(cfg.comensales);
      data.calendar[p.day] = data.calendar[p.day] || {};
      data.calendar[p.day][p.slot] = data.calendar[p.day][p.slot] || {};
      data.calendar[p.day][p.slot][id] = entry;
      updates[`calendar/${p.day}/${p.slot}/${id}`] = entry;
    });
    const n = Object.keys(updates).length;
    if (!n) { closeModal(); return; }
    saveLocal();
    cloudWrite('', 'PATCH', updates);
    const range = weekRange(weekOffset);
    const f2 = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
    emitNotification({ kind: 'menu_proposed', title: `${f2.format(parseDateKey(range[0]))} – ${f2.format(parseDateKey(range[6]))}`, date: st.picks[0].day, slot: '', targetAuthor: '', targetClientId: '' });
    closeModal();
    renderCalendar();
    toast(`✨ ${n} ${n === 1 ? 'comida puesta' : 'comidas puestas'} en el calendario`, 3500);
  };
}
document.getElementById('btnShopFromMenu').onclick = () => openWeekShoppingModal(0);

// Texto del menú de la semana (formato de WhatsApp: *negrita*, _cursiva_).
function weekMenuText(weekOffset, withTasks) {
  const mon = getMonday(new Date(), weekOffset);
  const fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
  const lines = ['🍽️ *MENÚ DE LA SEMANA*', ''];
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const dayObj = data.calendar[toDateKey(d)] || {};
    const dayStr = fmt.format(d);
    lines.push(`*${dayStr.charAt(0).toUpperCase() + dayStr.slice(1)}*`);
    let any = false;
    ['desayuno', 'comida', 'cena'].forEach(sk => {
      const entries = Object.values(dayObj[sk] || {});
      if (entries.length) {
        any = true;
        const sl = SLOTS.find(s => s.key === sk);
        lines.push(`  ${sl.icon} ${sl.label}: ${entries.map(e => e.title).join(', ')}`);
      }
    });
    if (!any) lines.push('  _(Sin comidas programadas)_');
    if (withTasks) {
      Object.values(dayObj.tareas || {}).forEach(t => {
        if (t && t.text) lines.push(`  ⏰ ${t.time ? t.time + ' · ' : ''}${t.text}`);
      });
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

// Compartir el menú: abre el menú de compartir del móvil (WhatsApp, Telegram...) o, si no se puede, lo copia.
function openShareWeekModal(skipHistory = false) {
  const weekOffset = state.weekOffset;
  const hasTasks = weekRange(weekOffset).some(k => Object.keys(data.calendar[k]?.tareas || {}).length);
  const canShare = typeof navigator.share === 'function';
  openModal(`
    <div class="modal-head">
      <h2>📲 Compartir menú</h2>
      <button class="close-x" data-close-modal>✕</button>
    </div>
    ${hasTasks ? `
      <label class="switch-row" style="margin-top:0;">
        <span style="font-size:0.9rem;">⏰ Incluir las tareas</span>
        <input type="checkbox" id="shareWithTasks" />
      </label>` : ''}
    <pre id="shareWeekPreview" class="share-preview"></pre>
    <div class="row-gap" style="margin-top:12px;">
      <button type="button" class="btn btn-ghost" id="btnShareWeekCopy" style="flex:1;">📋 Copiar</button>
      ${canShare ? '<button type="button" class="btn btn-primary" id="btnShareWeekGo" style="flex:1.4;">📲 Compartir</button>' : ''}
    </div>
  `, { skipHistory, onRestore: () => openShareWeekModal(true) });

  const withTasksEl = document.getElementById('shareWithTasks');
  const text = () => weekMenuText(weekOffset, Boolean(withTasksEl && withTasksEl.checked));
  const preview = document.getElementById('shareWeekPreview');
  const refresh = () => { preview.textContent = text(); };
  refresh();
  if (withTasksEl) withTasksEl.onchange = refresh;

  document.getElementById('btnShareWeekCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(text());
      closeModal();
      toast('📋 Menú copiado: pégalo en WhatsApp');
    } catch (e) {
      prompt('Copia el menú semanal:', text());
    }
  };
  const goBtn = document.getElementById('btnShareWeekGo');
  if (goBtn) goBtn.onclick = async () => {
    try {
      await navigator.share({ title: 'Menú de la semana', text: text() });
      closeModal();
    } catch (e) {
      // Si se cancela el menú de compartir no pasa nada; si falla, se ofrece copiar.
      if (e && e.name !== 'AbortError') toast('No se pudo compartir. Usa «Copiar».');
    }
  };
}

document.getElementById('btnShareWeek').onclick = () => openShareWeekModal();

