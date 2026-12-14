/* ============================================================
   ЗАДАЧИ
   ============================================================ */
const taskItems = new Map(); // DOM привязан к объекту задачи: открытый черновик не пропадает при окончании сессии.
let taskEditorId = 0;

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
  [item.title, item.progress, item.edit].forEach(button => {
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
  if (returnFocus) item.edit.focus();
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
        <button type="button" class="task-delete" data-snd="remove" data-i18n="tasks.delete">${tr('tasks.delete')}</button>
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
      item.edit.focus();
    });
    form.querySelector('.task-cancel').onclick = () => closeTaskEditor(task);
    form.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeTaskEditor(task);
      }
    });
    form.querySelector('.task-delete').onclick = () => {
      const index = data.tasks.indexOf(task);
      if (index === -1) return;
      const next = data.tasks[index + 1] || data.tasks[index - 1];
      flushLive();                              // набежавшее время остаётся удаляемой задаче
      if (task.active) {                        // удалили активную — берём следующую за ней
        const after = nextOpenAfter(index);
        if (after) after.active = true;
      }
      data.tasks.splice(index, 1);
      persist();
      renderTasks();
      if (next && taskItems.has(next)) taskItems.get(next).edit.focus();
      else els.addTaskTrigger.focus();
    };
    item.editor = form;
    item.root.appendChild(form);
    setTaskEditorState(item);
  }
  const input = item.editor.querySelector(field === 'minutes' ? '.task-stepper input' : '.task-editor-title');
  input.focus();
  input.select();
}
function createTaskItem(task) {
  const root = document.createElement('div');
  root.className = 'task-item';
  const row = document.createElement('div');
  row.innerHTML = `
    <span class="mark" aria-hidden="true"></span>
    <button type="button" class="box" data-snd="toggle"></button>
    <button type="button" class="t" data-snd="tap"></button>
    <div class="task-controls">
      <button type="button" class="task-progress" data-snd="tap"></button>
      <button type="button" class="task-edit-trigger" data-snd="tap" data-i18n="tasks.edit">${tr('tasks.edit')}</button>
    </div>`;
  root.appendChild(row);
  const item = {
    root, row, box: row.querySelector('.box'), title: row.querySelector('.t'),
    progress: row.querySelector('.task-progress'), edit: row.querySelector('.task-edit-trigger'), editor: null,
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
  item.edit.onclick = () => openTaskEditor(task, 'title');
  setTaskEditorState(item);
  return item;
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
  data.tasks.forEach(task => {
    let item = taskItems.get(task);
    if (!item) {
      item = createTaskItem(task);
      taskItems.set(task, item);
    }
    if (item.root !== next) els.taskList.insertBefore(item.root, next);
    next = item.root.nextElementSibling;
    item.row.className = 'task' + (task.done ? ' done' : '') + (active === task ? ' active' : '');
    item.box.setAttribute('aria-pressed', String(!!task.done));
    item.box.setAttribute('aria-label', tr(task.done ? 'tasks.restoreAria' : 'tasks.completeAria', { text: task.text }));
    item.title.textContent = task.text;
    item.title.title = task.text;
    if (active === task) item.title.setAttribute('aria-current', 'true');
    else item.title.removeAttribute('aria-current');
    item.edit.setAttribute('aria-label', tr('tasks.editAria', { text: task.text }));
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
