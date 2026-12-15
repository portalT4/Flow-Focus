/* ============================================================
   ЗАДАЧИ
   ============================================================ */
const taskItems = new Map(); // DOM привязан к объекту задачи: открытый черновик не пропадает при окончании сессии.
let taskEditorId = 0;
let taskMenuId = 0;

function clearTaskError(form) {
  const error = form.querySelector('.task-error');
  error.textContent = '';
  error._i18nKey = null;
  error._i18nVars = null;
  form.querySelectorAll('[aria-invalid="true"]').forEach(input => {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  });
}
function taskFormError(form, input, key, variables = {}) {
  const error = form.querySelector('.task-error');
  error._i18nKey = key;
  error._i18nVars = variables;
  error.textContent = tr(key, variables);
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', error.id);
  input.focus();
  return null;
}
function refreshTaskFormLanguage(form) {
  i18n.apply(form);
  const error = form.querySelector('.task-error');
  if (error._i18nKey) error.textContent = tr(error._i18nKey, error._i18nVars);
}
function readTaskForm(form) {
  clearTaskError(form);
  const title = form.querySelector('input[type="text"]');
  const minutes = form.querySelector('.task-stepper input');
  const text = title.value.trim();
  if (!text) return taskFormError(form, title, 'tasks.errorTitle');
  const raw = minutes.value.trim();
  const value = Number(raw);
  if (!raw || !Number.isInteger(value) || value < TASK_MIN_MIN || value > TASK_MIN_MAX) {
    return taskFormError(form, minutes, 'tasks.errorMinutes', { min: TASK_MIN_MIN, max: TASK_MIN_MAX });
  }
  return { text, minutes: value };
}
function defaultTaskMinutes() {            // новой задаче — столько, сколько длится текущая сессия
  return Math.max(TASK_MIN_MIN, Math.min(TASK_MIN_MAX, Math.round(S.focusSec / 60)));
}
function stepTaskMinutes(value, direction) {
  const current = Math.max(TASK_MIN_MIN, Math.min(TASK_MIN_MAX, Math.trunc(value)));
  if (direction > 0) return Math.min(TASK_MIN_MAX, (Math.floor(current / TASK_MIN_STEP) + 1) * TASK_MIN_STEP);
  return Math.max(TASK_MIN_MIN, (Math.ceil(current / TASK_MIN_STEP) - 1) * TASK_MIN_STEP);
}
function setupTaskForm(form) {
  const stepper = form.querySelector('.task-stepper');
  const input = stepper.querySelector('input');
  const minus = stepper.querySelector('[data-step="-1"]');
  const plus = stepper.querySelector('[data-step="1"]');
  function updateButtons() {
    const value = Number(input.value);
    const hasValue = input.value !== '' && Number.isFinite(value);
    minus.disabled = hasValue && value <= TASK_MIN_MIN;
    plus.disabled = hasValue && value >= TASK_MIN_MAX;
  }
  [minus, plus].forEach(button => button.addEventListener('click', () => {
    const value = Number(input.value);
    const base = input.value !== '' && Number.isFinite(value) ? value : defaultTaskMinutes();
    input.value = String(stepTaskMinutes(base, Number(button.dataset.step)));
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }));
  form.addEventListener('input', () => { clearTaskError(form); updateButtons(); });
  updateButtons();
  return updateButtons;
}

function setTaskEditorState(item) {
  // Троеточие редактором не управляет — у него своё меню, поэтому в список не входит.
  [item.title, item.progress].forEach(button => {
    button.setAttribute('aria-expanded', String(!!item.editor));
    if (item.editor) button.setAttribute('aria-controls', item.editor.id);
    else button.removeAttribute('aria-controls');
  });
}
function closeTaskEditor(task, returnFocus = true) {
  const item = taskItems.get(task);
  if (!item || !item.editor) return;
  item.editor.remove();
  item.editor = null;
  setTaskEditorState(item);
  if (returnFocus) item.menuTrigger.focus();
}
function openTaskEditor(task, field) {
  const item = taskItems.get(task);
  if (!item) return;
  if (!item.editor) {
    const id = ++taskEditorId;
    const form = document.createElement('form');
    form.className = 'task-editor';
    form.id = `task-editor-${id}`;
    form.noValidate = true;
    form.setAttribute('aria-label', tr('tasks.editorAria', { text: task.text }));
    form.innerHTML = `
      <label class="task-editor-label" for="task-title-${id}" data-i18n="tasks.name">${tr('tasks.name')}</label>
      <input class="task-editor-title" id="task-title-${id}" type="text" maxlength="90" required>
      <div class="task-editor-plan">
        <label class="task-plan-label" for="task-minutes-${id}" data-i18n="tasks.minutes">${tr('tasks.minutes')}</label>
        <div class="task-stepper">
          <button type="button" data-step="-1" data-snd="select" aria-label="${tr('tasks.decrease')}" data-i18n-aria-label="tasks.decrease">−</button>
          <input id="task-minutes-${id}" type="number" min="1" max="999" step="1" inputmode="numeric" aria-label="${tr('tasks.editMinutesAria')}" data-i18n-aria-label="tasks.editMinutesAria" required>
          <button type="button" data-step="1" data-snd="select" aria-label="${tr('tasks.increase')}" data-i18n-aria-label="tasks.increase">+</button>
        </div>
      </div>
      <p class="task-error" id="task-error-${id}" role="status" aria-live="polite"></p>
      <div class="task-editor-actions">
        <button type="button" class="task-cancel" data-snd="tap" data-i18n="tasks.cancel">${tr('tasks.cancel')}</button>
        <button type="submit" class="task-save" data-snd="confirm" data-i18n="tasks.save">${tr('tasks.save')}</button>
      </div>`;
    form.querySelector('.task-editor-title').value = task.text;
    form.querySelector('.task-stepper input').value = task.minutes;
    setupTaskForm(form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const values = readTaskForm(form);
      if (!values) return;
      task.text = values.text;
      task.minutes = values.minutes;
      persist();
      closeTaskEditor(task, false);
      renderTasks();
      item.menuTrigger.focus();
    });
    form.querySelector('.task-cancel').onclick = () => closeTaskEditor(task);
    form.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeTaskEditor(task);
      }
    });
    item.editor = form;
    item.root.appendChild(form);
    setTaskEditorState(item);
  }
  const input = item.editor.querySelector(field === 'minutes' ? '.task-stepper input' : '.task-editor-title');
  input.focus();
  input.select();
}
function deleteTask(task) {                  // пункт «Удалить» из меню-троеточия
  const index = data.tasks.indexOf(task);
  if (index === -1) return;
  closeAllTaskMenus();
  const next = data.tasks[index + 1] || data.tasks[index - 1];
  flushLive();                                // набежавшее время остаётся удаляемой задаче
  if (task.active) {                          // удалили активную — берём следующую за ней
    const after = nextOpenAfter(index);
    if (after) after.active = true;
  }
  data.tasks.splice(index, 1);
  persist();
  renderTasks();
  if (next && taskItems.has(next)) taskItems.get(next).menuTrigger.focus();
  else els.addTaskTrigger.focus();
}
function createTaskItem(task) {
  const root = document.createElement('div');
  root.className = 'task-item';
  const row = document.createElement('div');
  const menuId = `task-menu-${++taskMenuId}`;
  row.innerHTML = `
    <button type="button" class="task-drag-handle" data-snd="select" title="${tr('tasks.dragTitle')}" aria-label="${tr('tasks.dragTitle')}">
      <svg viewBox="0 0 10 16" width="10" height="16" fill="currentColor" aria-hidden="true" focusable="false"><circle cx="2.5" cy="3" r="1.3"/><circle cx="7.5" cy="3" r="1.3"/><circle cx="2.5" cy="8" r="1.3"/><circle cx="7.5" cy="8" r="1.3"/><circle cx="2.5" cy="13" r="1.3"/><circle cx="7.5" cy="13" r="1.3"/></svg>
    </button>
    <span class="task-priority" aria-hidden="true"></span>
    <span class="mark" aria-hidden="true"></span>
    <button type="button" class="box" data-snd="toggle"></button>
    <button type="button" class="t" data-snd="tap"></button>
    <div class="task-controls">
      <button type="button" class="task-progress" data-snd="tap"></button>
      <span class="task-menu-wrap">
        <button type="button" class="task-menu-trigger" data-snd="tap" aria-haspopup="menu" aria-expanded="false" aria-controls="${menuId}" aria-label="${tr('tasks.menuAria', { text: task.text })}">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><circle cx="3" cy="8" r="1.6"/><circle cx="8" cy="8" r="1.6"/><circle cx="13" cy="8" r="1.6"/></svg>
        </button>
        <span class="task-menu" id="${menuId}" role="menu" hidden>
          <button type="button" class="task-menu-item task-menu-edit" role="menuitem" data-snd="tap" data-i18n="tasks.edit">${tr('tasks.edit')}</button>
          <button type="button" class="task-menu-item task-menu-reset" role="menuitem" data-snd="tap" data-i18n="tasks.resetTime">${tr('tasks.resetTime')}</button>
          <button type="button" class="task-menu-item task-menu-delete" role="menuitem" data-snd="remove" data-i18n="tasks.delete">${tr('tasks.delete')}</button>
        </span>
      </span>
    </div>`;
  root.appendChild(row);
  const item = {
    root, row, task, box: row.querySelector('.box'), title: row.querySelector('.t'),
    handle: row.querySelector('.task-drag-handle'), priority: row.querySelector('.task-priority'),
    progress: row.querySelector('.task-progress'),
    menuTrigger: row.querySelector('.task-menu-trigger'), menu: row.querySelector('.task-menu'),
    menuEdit: row.querySelector('.task-menu-edit'), menuReset: row.querySelector('.task-menu-reset'),
    menuDelete: row.querySelector('.task-menu-delete'), editor: null,
  };
  item.box.onclick = () => {
    const wasActive = task === activeTask();
    flushLive();
    task.done = !task.done;
    if (wasActive && task.done) {              // активная закрыта — берём следующую за ней
      const next = nextOpenAfter(data.tasks.indexOf(task));
      if (next) next.active = true;
    }
    persist();
    renderTasks();
    renderStats();
  };
  item.title.onclick = () => selectTask(task);
  row.addEventListener('click', e => { if (!e.target.closest('button')) selectTask(task); });
  item.progress.onclick = () => openTaskEditor(task, 'minutes');
  item.menuTrigger.onclick = () => toggleTaskMenu(task, item);
  item.menuTrigger.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    e.stopPropagation();
    openTaskMenu(task, item, e.key === 'ArrowUp' ? 'last' : 'first');
  });
  item.menu.addEventListener('keydown', e => onTaskMenuKeydown(e, item));
  item.menuEdit.onclick = () => {
    closeTaskMenu(item);
    openTaskEditor(task, 'title');
  };
  item.menuReset.dataset.resetAriaKey = 'tasks.resetTimeAria';
  item.menuReset._resetAriaVars = { text: task.text };
  item.menuReset.setAttribute('aria-label', tr('tasks.resetTimeAria', { text: task.text }));
  item.menuReset.disabled = !hasSpentTime(task);
  setupResetConfirm(item.menuReset, () => {
    closeTaskMenu(item);
    resetTaskTime(task);
    item.menuTrigger.focus({ preventScroll: true });
  });
  item.menuDelete.onclick = () => deleteTask(task);
  item.handle.addEventListener('pointerdown', e => startTaskDrag(e, task, item));
  item.handle.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    e.stopPropagation();
    if (moveTask(task, e.key === 'ArrowUp' ? -1 : 1) && typeof audio !== 'undefined') audio.playUI('select');
  });
  setTaskEditorState(item);
  return item;
}

/* ---------- меню-троеточие: изменить / сбросить время / удалить ---------- */
function taskMenuItems(item) {
  return [...item.menu.querySelectorAll('[role="menuitem"]:not(:disabled)')];
}
function closeTaskMenu(item) {
  if (!item || !item.menu || item.menu.hidden) return;
  item.menuReset._disarmReset?.();              // закрыли меню — вооружённый сброс снимается
  item.menu.hidden = true;
  item.menu.classList.remove('open-up');
  item.menuTrigger.setAttribute('aria-expanded', 'false');
}
function closeAllTaskMenus() {
  const focusedItem = [...taskItems.values()].find(item => item.menu && item.menu.contains(document.activeElement));
  taskItems.forEach(closeTaskMenu);
  if (focusedItem && document.contains(focusedItem.menuTrigger)) {
    focusedItem.menuTrigger.focus({ preventScroll: true });
  }
}
function refreshTaskMenuState(task, item) {
  if (item.menuReset.dataset.armed && !hasSpentTime(task)) item.menuReset._disarmReset?.();
  item.menuReset.disabled = !hasSpentTime(task);
}
function openTaskMenu(task, item, focus = 'first') {
  closeAllTaskMenus();
  refreshTaskMenuState(task, item);
  item.menu.hidden = false;
  item.menu.classList.remove('open-up');
  item.menuTrigger.setAttribute('aria-expanded', 'true');
  const triggerRect = item.menuTrigger.getBoundingClientRect();
  const menuRect = item.menu.getBoundingClientRect();
  if (menuRect.height && triggerRect.bottom + menuRect.height + 12 > window.innerHeight) {
    item.menu.classList.add('open-up');        // у нижнего края экрана меню раскрывается вверх
  }
  const items = taskMenuItems(item);
  const target = focus === 'last' ? items[items.length - 1] : items[0];
  if (target) target.focus({ preventScroll: true });
}
function toggleTaskMenu(task, item) {
  if (item.menu.hidden) openTaskMenu(task, item, 'first');
  else closeTaskMenu(item);
}
function onTaskMenuKeydown(e, item) {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeTaskMenu(item);
    item.menuTrigger.focus({ preventScroll: true });
    return;
  }
  if (e.key === 'Tab') { closeTaskMenu(item); return; }
  const items = taskMenuItems(item);
  if (!items.length) return;
  const index = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    items[index < 0 ? 0 : (index + 1) % items.length].focus({ preventScroll: true });
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    items[index <= 0 ? items.length - 1 : index - 1].focus({ preventScroll: true });
  } else if (e.key === 'Home') {
    e.preventDefault();
    items[0].focus({ preventScroll: true });
  } else if (e.key === 'End') {
    e.preventDefault();
    items[items.length - 1].focus({ preventScroll: true });
  }
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.task-menu-wrap')) closeAllTaskMenus();
});
window.addEventListener('blur', closeAllTaskMenus);

/* ---------- приоритет: позиция в списке (1 — самая верхняя задача) ---------- */
function moveTask(task, direction) {        // клавиатурный путь: стрелки на сфокусированной ручке
  const from = data.tasks.indexOf(task);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= data.tasks.length) return false;
  data.tasks.splice(from, 1);
  data.tasks.splice(to, 0, task);
  persist();
  renderTasks();
  const item = taskItems.get(task);
  if (item) item.handle.focus({ preventScroll: true });
  return true;
}

/* Перетаскивание указателем (мышь и касание): перетаскиваемая строка едет за курсором,
   на её месте в списке остаётся заглушка — куда она встанет, туда задача и ляжет при отпускании. */
let taskDrag = null;
function startTaskDrag(e, task, item) {
  if (taskDrag || data.tasks.length < 2) return;
  if (e.button !== undefined && e.button !== 0) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  closeAllTaskMenus();
  e.preventDefault();
  taskDrag = {
    task, item, active: false, placeholder: null,
    startX: e.clientX, startY: e.clientY, offsetX: 0, offsetY: 0,
  };
  window.addEventListener('pointermove', onTaskDragMove, { passive: false });
  window.addEventListener('pointerup', onTaskDragEnd);
  window.addEventListener('pointercancel', onTaskDragCancel);
  window.addEventListener('keydown', onTaskDragKey, true);
  window.addEventListener('blur', onTaskDragCancel);
}
function onTaskDragKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); endTaskDrag(false); }
}
function activateTaskDrag(e) {
  const item = taskDrag.item;
  const rootRect = item.root.getBoundingClientRect();
  const rowRect = item.row.getBoundingClientRect();
  const rowMarginTop = parseFloat(getComputedStyle(item.row).marginTop) || 0;
  const placeholder = document.createElement('div');
  placeholder.className = 'task-drag-placeholder';
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.style.height = `${rowRect.height}px`;
  placeholder.style.marginTop = `${rowMarginTop}px`;
  item.root.parentNode.insertBefore(placeholder, item.root);
  taskDrag.placeholder = placeholder;
  taskDrag.active = true;
  taskDrag.offsetX = e.clientX - rootRect.left;
  taskDrag.offsetY = e.clientY - rootRect.top;
  item.root.classList.add('task-dragging');
  item.root.style.width = `${rootRect.width}px`;
  item.root.style.left = `${rootRect.left}px`;
  item.root.style.top = `${rootRect.top}px`;
  document.body.appendChild(item.root);
  document.body.classList.add('task-drag-active');
  if (typeof audio !== 'undefined') audio.playUI('select');
}
function onTaskDragMove(e) {
  if (!taskDrag) return;
  if (!taskDrag.active) {
    if (Math.hypot(e.clientX - taskDrag.startX, e.clientY - taskDrag.startY) < 6) return;
    activateTaskDrag(e);
  }
  e.preventDefault();
  const root = taskDrag.item.root;
  root.style.left = `${e.clientX - taskDrag.offsetX}px`;
  root.style.top = `${e.clientY - taskDrag.offsetY}px`;
  const list = els.taskList;
  const siblings = [...list.querySelectorAll(':scope > .task-item')];
  const after = siblings.find(el => {
    const r = el.getBoundingClientRect();
    return e.clientY < r.top + r.height / 2;
  });
  if (after) {
    if (taskDrag.placeholder.nextElementSibling !== after) list.insertBefore(taskDrag.placeholder, after);
  } else if (list.lastElementChild !== taskDrag.placeholder) {
    list.appendChild(taskDrag.placeholder);
  }
}
function onTaskDragEnd() { endTaskDrag(true); }
function onTaskDragCancel() { endTaskDrag(false); }
function endTaskDrag(commit) {
  if (!taskDrag) return;
  const drag = taskDrag;
  taskDrag = null;
  window.removeEventListener('pointermove', onTaskDragMove);
  window.removeEventListener('pointerup', onTaskDragEnd);
  window.removeEventListener('pointercancel', onTaskDragCancel);
  window.removeEventListener('keydown', onTaskDragKey, true);
  window.removeEventListener('blur', onTaskDragCancel);
  document.body.classList.remove('task-drag-active');
  const { item, task, placeholder } = drag;
  if (!drag.active) {                        // обычный клик по ручке: просто оставляем на ней фокус
    item.handle.focus({ preventScroll: true });
    return;
  }
  let reordered = null;
  if (commit && placeholder) {
    const rootToTask = new Map();
    taskItems.forEach((it, t) => rootToTask.set(it.root, t));
    reordered = [];
    els.taskList.childNodes.forEach(node => {
      if (node === placeholder) reordered.push(task);
      else if (node.nodeType === 1 && node.classList.contains('task-item')) {
        const t = rootToTask.get(node);
        if (t) reordered.push(t);
      }
    });
    if (reordered.length !== data.tasks.length || !reordered.every(t => data.tasks.includes(t))) reordered = null;
  }
  item.root.classList.remove('task-dragging');
  item.root.style.width = '';
  item.root.style.left = '';
  item.root.style.top = '';
  if (placeholder && placeholder.parentNode === els.taskList) {
    els.taskList.insertBefore(item.root, placeholder);
    placeholder.remove();
  }
  const changed = !!reordered && reordered.some((t, i) => data.tasks[i] !== t);
  if (changed) {
    data.tasks = reordered;
    persist();
  }
  renderTasks();
  item.handle.focus({ preventScroll: true });
  if (changed && typeof audio !== 'undefined') audio.playUI('confirm');
}
function isLiveTask(task) {                 // сейчас в эту задачу идёт сессия
  return S.mode === 'focus' && task === activeTask();
}
function liveSeconds(task) {                // сколько секунд текущей сессии уже набежало в задачу
  return isLiveTask(task) ? pendingSeconds() : 0;
}
function spentMinutes(task) {               // фактическое время задачи в полных минутах
  return Math.floor(((task.spentSec || 0) + liveSeconds(task)) / 60);
}
function spentLabel(task) {                 // идёт сессия — с секундами, иначе — полные минуты
  const seconds = (task.spentSec || 0) + liveSeconds(task);
  const minutes = Math.floor(seconds / 60);
  return isLiveTask(task) ? `${minutes}:${pad2(seconds % 60)}` : String(minutes);
}
function hasSpentTime(task) {               // есть что сбрасывать: записанное или уже бегущее в этой сессии
  return (task.spentSec || 0) + liveSeconds(task) > 0;
}
/* Сброс времени задачи. История статистики не трогается — обнуляется только счётчик самой задачи:
   идущая сессия сначала дописывается активной задаче (flushLive), и только потом счётчик гасится,
   иначе бегущие секунды тут же вернулись бы на экран. */
function resetTaskTime(task) {
  flushLive();
  task.spentSec = 0;
  persist();
  renderTasks();
}
function resetAllTaskTimes() {
  flushLive();
  data.tasks.forEach(t => { t.spentSec = 0; });
  persist();
  renderTasks();
}
/* Двухшаговый сброс: первый клик вооружает кнопку («Точно сбросить?»), второй — выполняет.
   Через несколько секунд кнопка возвращается в обычное состояние сама. */
function setupResetConfirm(button, onConfirm) {
  if (!button) return () => {};
  if (button._disarmReset) return button._disarmReset;
  const normalKey = button.dataset.i18n || null;
  const normalAria = button.getAttribute('aria-label');
  let timer = null;
  function disarm() {
    if (timer) { clearTimeout(timer); timer = null; }
    delete button.dataset.armed;
    button.classList.remove('armed');
    if (normalKey) {
      button.dataset.i18n = normalKey;
      button.textContent = tr(normalKey);
    }
    if (button.dataset.resetAriaKey) {
      button.setAttribute('aria-label', tr(button.dataset.resetAriaKey, button._resetAriaVars || {}));
    } else if (normalAria) button.setAttribute('aria-label', normalAria);
    else button.removeAttribute('aria-label');
  }
  button._disarmReset = disarm;
  button.addEventListener('click', () => {
    if (!button.dataset.armed) {
      button.dataset.armed = 'true';
      button.classList.add('armed');
      if (normalKey) delete button.dataset.i18n;   // чтобы смена языка не вернула обычный текст раньше времени
      button.textContent = tr('tasks.resetConfirm');
      button.setAttribute('aria-label', tr('tasks.resetConfirm'));
      timer = setTimeout(disarm, 5000);
      return;
    }
    disarm();
    onConfirm();
  });
  return disarm;
}
function setTaskProgress(item, task) {
  const progress = tr('tasks.progress', {
    spent: spentLabel(task),
    minutes: task.minutes,
    unit: tr('time.min'),
  });
  item.progress.textContent = progress;
  item.progress.setAttribute('aria-label', tr('tasks.progressAria', { progress, text: task.text }));
}
function renderLiveTask() {                 // раз в секунду: бегущее время активной задачи
  const task = activeTask();
  const item = task && taskItems.get(task);
  if (!item) return;
  setTaskProgress(item, task);
  renderFinishAt();
}
function renderTasks() {
  closeAllTaskMenus();
  const active = activeTask();
  const current = new Set(data.tasks);
  for (const [task, item] of taskItems) {
    if (!current.has(task)) {
      item.root.remove();
      taskItems.delete(task);
    }
  }
  // Не пересоздаём существующие строки: ввод и фокус в открытых формах сохраняются.
  let next = els.taskList.firstElementChild;
  data.tasks.forEach((task, index) => {
    let item = taskItems.get(task);
    if (!item) {
      item = createTaskItem(task);
      taskItems.set(task, item);
    }
    if (item.root !== next) els.taskList.insertBefore(item.root, next);
    next = item.root.nextElementSibling;
    const priority = index + 1;              // приоритет — это позиция: сверху 1, ниже 2, 3, 4…
    item.root.dataset.priority = String(priority);
    item.priority.textContent = String(priority);
    item.priority.title = tr('tasks.priority', { number: priority });
    item.handle.disabled = data.tasks.length < 2;
    item.handle.title = tr('tasks.dragTitle');
    item.handle.setAttribute('aria-label', tr('tasks.priorityDragAria', { number: priority, text: task.text }));
    item.row.className = 'task' + (task.done ? ' done' : '') + (active === task ? ' active' : '');
    item.box.setAttribute('aria-pressed', String(!!task.done));
    item.box.setAttribute('aria-label', tr(task.done ? 'tasks.restoreAria' : 'tasks.completeAria', { text: task.text }));
    item.title.textContent = task.text;
    item.title.title = task.text;
    if (active === task) item.title.setAttribute('aria-current', 'true');
    else item.title.removeAttribute('aria-current');
    item.menuTrigger.setAttribute('aria-label', tr('tasks.menuAria', { text: task.text }));
    item.menuTrigger.title = tr('tasks.menuAria', { text: task.text });
    item.menuReset._resetAriaVars = { text: task.text };
    refreshTaskMenuState(task, item);
    if (!item.menuReset.dataset.armed) {
      item.menuReset.setAttribute('aria-label', tr('tasks.resetTimeAria', { text: task.text }));
    }
    item.progress.title = tr('tasks.progressTitle');
    setTaskProgress(item, task);
    if (item.editor) {
      item.editor.setAttribute('aria-label', tr('tasks.editorAria', { text: task.text }));
      refreshTaskFormLanguage(item.editor);
    }
  });
  refreshTaskFormLanguage(els.taskForm);
  els.emptyTasks.hidden = data.tasks.length > 0;
  els.taskNote.hidden = data.tasks.length === 0;
  els.clearDoneBtn.hidden = !data.tasks.some(t => t.done);
  els.resetTimesBtn.hidden = !data.tasks.some(hasSpentTime);
  if (els.resetTimesBtn.hidden) els.resetTimesBtn._disarmReset?.();
  renderFinishAt();
}

function renderFinishAt() {
  const open = data.tasks.filter(t => !t.done);
  // «Осталось» считается в тех же минутах, что и прогресс задачи, — цифры на экране сходятся.
  const left = open.reduce((sum, t) => sum + Math.max(0, t.minutes - spentMinutes(t)), 0);
  if (!left) {
    els.finishAt.textContent = open.length ? tr('tasks.planDone') : '';
    return;
  }
  // Остаток работы — с живым временем текущей сессии, как и «Осталось»; иначе прогноз уплывает.
  const remainingSec = open.reduce((sum, t) => sum + Math.max(0, t.minutes * 60 - (t.spentSec || 0) - liveSeconds(t)), 0);
  const runs = Math.ceil(remainingSec / S.focusSec);       // целыми сессиями текущей длины
  const end = new Date(Date.now() + remainingSec * 1000);
  els.finishAt.textContent = tr('tasks.finishAt', {
    left,
    unit: tr('time.min'),
    runs,
    sessions: tr('plural.session', { count: runs }),
    duration: humanSec(S.focusSec),
    end: `${pad2(end.getHours())}:${pad2(end.getMinutes())}`,
  });
}

const updateAddStepper = setupTaskForm(els.taskForm);
let addMinutesTouched = false;            // пока поле минут не трогали, в нём держится длина текущей сессии
function syncAddMinutes() {
  if (!addMinutesTouched) els.taskEstimate.value = String(defaultTaskMinutes());
  updateAddStepper();
}
els.taskForm.addEventListener('input', e => {
  if (e.target === els.taskEstimate) addMinutesTouched = true;
});
function openAddForm() {
  els.taskForm.reset();
  addMinutesTouched = false;
  clearTaskError(els.taskForm);
  syncAddMinutes();
  els.taskForm.hidden = false;
  els.addTaskTrigger.hidden = true;
  els.taskInput.focus();
}
function closeAddForm() {
  if (els.taskForm.hidden) return;
  els.taskForm.hidden = true;
  els.addTaskTrigger.hidden = false;
  els.addTaskTrigger.focus();
}
els.addTaskTrigger.onclick = openAddForm;
els.taskCancel.onclick = closeAddForm;
els.taskForm.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeAddForm();
  }
});
els.taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const values = readTaskForm(els.taskForm);
  if (!values) return;
  flushLive();                                // если активной задачи не было, набежавшее время не достаётся новой
  data.tasks.push({ text: values.text, done: false, minutes: values.minutes, spentSec: 0 });
  persist();
  closeAddForm();
  renderTasks();
});
els.clearDoneBtn.onclick = () => {
  data.tasks = data.tasks.filter(t => !t.done);
  persist(); renderTasks(); renderStats();
};
setupResetConfirm(els.resetTimesBtn, () => {
  resetAllTaskTimes();
  // Кнопка после сброса скрывается — не бросаем фокус в тело страницы.
  if (!els.addTaskTrigger.hidden) els.addTaskTrigger.focus({ preventScroll: true });
});
