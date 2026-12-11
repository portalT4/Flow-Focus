const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function openApp(t, stored) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  const dom = new JSDOM(html, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    virtualConsole,
    beforeParse(window) {
      if (stored) window.localStorage.setItem('flowfocus', JSON.stringify(stored));
    },
  });
  t.after(() => {
    dom.window.close();
    assert.deepEqual(errors, []);
  });
  const { window } = dom;
  return {
    window,
    document: window.document,
    get data() { return JSON.parse(window.localStorage.getItem('flowfocus')); },
    $: selector => window.document.querySelector(selector),
    $$: selector => [...window.document.querySelectorAll(selector)],
  };
}

function input(window, element, value) {
  element.value = value;
  element.dispatchEvent(new window.Event('input', { bubbles: true }));
}
function submit(window, form) {
  form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
}
function key(window, target, name, code = name) {
  const event = new window.KeyboardEvent('keydown', { key: name, code, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}
function addTask(app, title, minutes = '15') {
  if (app.$('#taskForm').hidden) app.$('#addTaskTrigger').click();
  input(app.window, app.$('#taskInput'), title);
  input(app.window, app.$('#taskEstimate'), minutes);
  submit(app.window, app.$('#taskForm'));
}

test('вступление и выбор времени не возвращают удалённые подписи', t => {
  const app = openApp(t);
  assert.match(app.$('#intro').textContent, /по умолчанию — 15 минут/);
  assert.match(app.$('#intro').textContent, /Перерыв не начинается автоматически/);
  assert.equal(app.$('#intro').hidden, false);
  assert.equal(app.$('#subLine').textContent, '');
  assert.equal(app.$('.presets-note'), null);
  assert.equal(app.$('#taskInput').placeholder, 'Хочешь записать задачи?');
  assert.equal(app.$('#taskForm').hidden, true);
  assert.equal(app.$('#addTaskTrigger').hidden, false);
  assert.equal(app.$('#timeDisplay').textContent, '15:00');

  app.$$('#focusPresets button')[3].click();
  assert.equal(app.$('#timeDisplay').textContent, '20:00');
  assert.equal(app.$('#subLine').textContent, '');
  app.$('#fMin').value = '0';
  app.$('#fSec').value = '30';
  app.$('#fApply').click();
  assert.equal(app.$('#timeDisplay').textContent, '00:30');
  assert.equal(app.$('#subLine').textContent, '');
  app.$('#introDismiss').click();
  assert.equal(app.$('#intro').hidden, true);
  assert.equal(openApp(t, app.data).$('#intro').hidden, false);
});

test('добавление задачи: карточка по кнопке, валидация, рабочие минуты, сохранение', t => {
  const app = openApp(t);
  assert.equal(app.$('#taskForm').hidden, true);
  assert.equal(app.$('#addTaskTrigger').hidden, false);
  assert.equal(app.$('.task-plan-label').textContent, 'Рабочие минуты');

  app.$('#addTaskTrigger').click();
  assert.equal(app.$('#taskForm').hidden, false);
  assert.equal(app.$('#addTaskTrigger').hidden, true);
  assert.equal(app.document.activeElement, app.$('#taskInput'));
  assert.equal(app.$('#taskEstimate').value, '15');
  submit(app.window, app.$('#taskForm'));
  assert.equal(app.$('#taskAddError').textContent, 'Введи название задачи.');
  assert.equal(app.$('#taskInput').getAttribute('aria-invalid'), 'true');
  assert.equal(app.data.tasks.length, 0);

  input(app.window, app.$('#taskInput'), '  Подготовить презентацию  ');
  for (const invalid of ['0', '1000', '1.5', '']) {
    input(app.window, app.$('#taskEstimate'), invalid);
    submit(app.window, app.$('#taskForm'));
    assert.match(app.$('#taskAddError').textContent, /целое число от 1 до 999/);
    assert.equal(app.data.tasks.length, 0);
  }

  input(app.window, app.$('#taskInput'), 'Черновик');
  app.$('#taskCancel').click();
  assert.equal(app.$('#taskForm').hidden, true);
  assert.equal(app.$('#addTaskTrigger').hidden, false);
  assert.equal(app.document.activeElement, app.$('#addTaskTrigger'));
  assert.equal(app.data.tasks.length, 0);

  app.$('#addTaskTrigger').click();
  assert.equal(app.$('#taskInput').value, '');
  assert.equal(app.$('#taskAddError').textContent, '');
  input(app.window, app.$('#taskInput'), 'Подготовить презентацию');
  input(app.window, app.$('#taskEstimate'), '7');
  app.$('#taskForm [data-step="1"]').click();
  app.$('#taskForm [data-step="1"]').click();
  app.$('#taskForm [data-step="1"]').click();
  app.$('#taskForm [data-step="-1"]').click();
  assert.equal(app.$('#taskEstimate').value, '15');
  input(app.window, app.$('#taskEstimate'), '30');
  submit(app.window, app.$('#taskForm'));
  assert.equal(app.$('#taskForm').hidden, true);
  assert.equal(app.document.activeElement, app.$('#addTaskTrigger'));
  assert.deepEqual(app.data.tasks, [{ text: 'Подготовить презентацию', done: false, minutes: 30, spentSec: 0, active: true }]);
  assert.equal(app.$('.task-progress').textContent, '0 / 30 мин');
  assert.match(app.$('#finishAt').textContent, /^Осталось 30 мин · 2 сессии по 15 мин — закончишь к \d\d:\d\d$/);
  assert.equal(app.$('#emptyTasks').hidden, true);
  assert.equal(app.$('#taskNote').hidden, false);

  app.$('#addTaskTrigger').click();
  input(app.window, app.$('#taskInput'), 'Черновик');
  const escape = key(app.window, app.$('#taskInput'), 'Escape');
  assert.equal(escape.defaultPrevented, true);
  assert.equal(app.$('#taskForm').hidden, true);
  assert.equal(app.data.tasks.length, 1);
  assert.deepEqual(openApp(t, app.data).data.tasks, app.data.tasks);
});

test('рабочие минуты новой задачи следуют за длиной сессии, пока поле не трогали', t => {
  const app = openApp(t);
  app.$('#addTaskTrigger').click();
  assert.equal(app.$('#taskEstimate').value, '15');
  app.$$('#focusPresets button')[3].click();                 // сессия 20 минут
  assert.equal(app.$('#taskEstimate').value, '20');
  input(app.window, app.$('#taskEstimate'), '35');           // своё значение
  app.$$('#focusPresets button')[4].click();                 // сессия 25 минут
  assert.equal(app.$('#taskEstimate').value, '35');
  app.$('#fMin').value = '1';
  app.$('#fSec').value = '30';
  app.$('#fApply').click();                                  // сессия 1 мин 30 с
  assert.equal(app.$('#taskEstimate').value, '35');
  app.$('#taskCancel').click();
  app.$('#addTaskTrigger').click();                          // заново открытая карточка — снова длина сессии
  assert.equal(app.$('#taskEstimate').value, '2');
  key(app.window, app.document.body, '1');                   // пресет «5 минут» с клавиатуры
  assert.equal(app.$('#taskEstimate').value, '5');
  input(app.window, app.$('#taskInput'), 'По умолчанию');   // минуты не трогаем — берётся длина сессии
  submit(app.window, app.$('#taskForm'));
  assert.deepEqual(app.data.tasks, [{ text: 'По умолчанию', done: false, minutes: 5, spentSec: 0, active: true }]);
});

test('редактирование сохраняет только подтверждённые изменения', t => {
  const app = openApp(t);
  addTask(app, 'Исходное название', '30');
  app.$('.task-progress').click();
  assert.equal(app.document.activeElement.type, 'number');
  assert.equal(app.$('.task-edit-trigger').getAttribute('aria-expanded'), 'true');
  input(app.window, app.$('#taskList .task-editor-title'), '');
  submit(app.window, app.$('#taskList .task-editor'));
  assert.equal(app.$('#taskList .task-editor .task-error').textContent, 'Введи название задачи.');
  input(app.window, app.$('#taskList .task-editor-title'), 'Новый вариант');
  input(app.window, app.$('#taskList .task-editor .task-stepper input'), '0');
  submit(app.window, app.$('#taskList .task-editor'));
  assert.match(app.$('#taskList .task-editor .task-error').textContent, /от 1 до 999/);
  assert.equal(app.data.tasks[0].minutes, 30);
  input(app.window, app.$('#taskList .task-editor .task-stepper input'), '999');
  assert.equal(app.$('#taskList .task-editor [data-step="1"]').disabled, true);
  app.$('#taskList .task-editor [data-step="-1"]').click();
  assert.equal(app.$('#taskList .task-editor .task-stepper input').value, '995');
  app.$('#taskList .task-cancel').click();
  assert.equal(app.$('#taskList .task-editor'), null);
  assert.equal(app.data.tasks[0].text, 'Исходное название');
  assert.equal(app.data.tasks[0].minutes, 30);

  app.$('.task .t').click();                                 // клик по названию выбирает задачу, форму не открывает
  assert.equal(app.$('#taskList .task-editor'), null);
  app.$('.task-edit-trigger').click();
  input(app.window, app.$('#taskList .task-editor-title'), 'Отменить через Escape');
  key(app.window, app.$('#taskList .task-editor-title'), 'Escape');
  assert.equal(app.$('#taskList .task-editor'), null);
  assert.equal(app.document.activeElement, app.$('.task-edit-trigger'));

  app.$('.task-edit-trigger').click();
  input(app.window, app.$('#taskList .task-editor-title'), 'Новая формулировка');
  input(app.window, app.$('#taskList .task-editor .task-stepper input'), '40');
  submit(app.window, app.$('#taskList .task-editor'));
  assert.equal(app.data.tasks[0].text, 'Новая формулировка');
  assert.equal(app.data.tasks[0].minutes, 40);
  assert.equal(app.$('.task-progress').textContent, '0 / 40 мин');
  assert.match(app.$('#finishAt').textContent, /^Осталось 40 мин · 3 сессии по 15 мин/);
});

test('завершение таймера не уничтожает открытый черновик и засчитывает минуты', t => {
  const app = openApp(t);
  addTask(app, 'Написать текст', '30');
  app.$('#startBtn').click();
  app.$('.task-edit-trigger').click();
  const field = app.$('#taskList .task-editor-title');
  input(app.window, field, 'Черновик после сигнала');
  input(app.window, app.$('#taskList .task-editor .task-stepper input'), '50');
  field.focus();
  app.window.eval('S.endAt = Date.now() - 100; tick()');
  assert.equal(app.window.eval('S.mode'), 'choice');
  assert.equal(app.$('#choiceBlock').classList.contains('show'), true);
  assert.equal(app.$('#taskList .task-editor-title'), field);
  assert.equal(app.document.activeElement, field);
  assert.equal(field.value, 'Черновик после сигнала');
  assert.equal(app.$('#taskList .task-editor .task-stepper input').value, '50');
  assert.equal(app.$('.task-progress').textContent, '15 / 30 мин');
  submit(app.window, app.$('#taskList .task-editor'));
  assert.deepEqual(app.data.tasks[0], { text: 'Черновик после сигнала', done: false, minutes: 50, spentSec: 900, active: true });
});

test('частичная сессия засчитывает фактическое время, а не целую сессию', t => {
  const app = openApp(t);
  addTask(app, 'Короткая работа', '30');
  app.$('#startBtn').click();
  app.window.eval('S.totalSec = 900; S.leftSec = 630;');
  app.$('#endEarlyBtn').click();
  assert.equal(app.window.eval('S.mode'), 'choice');
  assert.equal(app.data.tasks[0].spentSec, 270);
  assert.equal(app.$('.task-progress').textContent, '4 / 30 мин');        // 4,5 минуты — четыре полные
  assert.match(app.$('#finishAt').textContent, /^Осталось 26 мин · 2 сессии по 15 мин/);

  app.$('#startBtn').click();
  app.window.eval('S.totalSec = 900; S.leftSec = 893;');
  app.$('#endEarlyBtn').click();                             // 7 секунд — отмена, а не сессия
  assert.equal(app.data.tasks[0].spentSec, 270);
  assert.equal(app.window.eval('S.mode'), 'idle');
});

test('активная задача выбирается кликом и получает минуты фокуса', t => {
  const app = openApp(t);
  addTask(app, 'Первая', '20');
  addTask(app, 'Вторая', '20');
  addTask(app, 'Третья', '20');
  assert.deepEqual(app.data.tasks.map(task => !!task.active), [true, false, false]);
  assert.equal(app.$('.task.active .t').textContent, 'Первая');
  assert.equal(app.$('.task.active .t').getAttribute('aria-current'), 'true');
  assert.equal(app.$$('.task .t')[1].getAttribute('aria-current'), null);
  assert.match(app.$('#taskNote').textContent, /выбирается кликом/);

  app.$$('.task .t')[2].click();                             // клик по названию — выбор, форма не открывается
  assert.equal(app.$('#taskList .task-editor'), null);
  assert.equal(app.$('.task.active .t').textContent, 'Третья');
  assert.deepEqual(app.data.tasks.map(task => !!task.active), [false, false, true]);
  app.$$('.task')[1].dispatchEvent(new app.window.MouseEvent('click', { bubbles: true }));
  assert.equal(app.$('.task.active .t').textContent, 'Вторая');

  app.$('#startBtn').click();
  app.window.eval('S.endAt = Date.now() - 100; tick()');
  assert.deepEqual(app.data.tasks.map(task => task.spentSec), [0, 900, 0]);
  assert.match(app.$('#finishAt').textContent, /^Осталось 45 мин · 3 сессии по 15 мин/);
  assert.equal(openApp(t, app.data).$('.task.active .t').textContent, 'Вторая');

  app.$$('.task .box')[1].click();                           // закрыли активную — берётся следующая за ней
  assert.equal(app.$('.task.active .t').textContent, 'Третья');
  app.$$('.task .t')[1].click();                             // сделанную задачу выбрать нельзя
  assert.equal(app.$('.task.active .t').textContent, 'Третья');
  app.$$('.task .box')[1].click();                           // сняли отметку — активная не меняется
  assert.equal(app.$('.task.active .t').textContent, 'Третья');
  app.$$('.task .t')[1].click();                             // а открытую — можно
  assert.equal(app.$('.task.active .t').textContent, 'Вторая');

  app.$$('.task-edit-trigger')[1].click();                   // удалили активную — берётся следующая за ней
  app.$('.task-delete').click();
  assert.deepEqual(app.data.tasks.map(task => task.text), ['Первая', 'Третья']);
  assert.equal(app.$('.task.active .t').textContent, 'Третья');
  app.$$('.task-edit-trigger')[1].click();                   // за ней никого нет — первая незавершённая
  app.$('.task-delete').click();
  assert.deepEqual(app.data.tasks.map(task => task.text), ['Первая']);
  assert.equal(app.$('.task.active .t').textContent, 'Первая');

  app.$$('.task .box')[0].click();                           // закрыли единственную — активной нет
  assert.equal(app.$('.task.active'), null);
  app.$('#clearDoneBtn').click();
  assert.deepEqual(app.data.tasks, []);
  assert.equal(app.$('#emptyTasks').hidden, false);
});

test('идущая сессия сразу добавляет время активной задаче', t => {
  const app = openApp(t);
  addTask(app, 'Первая', '30');
  addTask(app, 'Вторая', '20');
  app.$('#startBtn').click();
  assert.equal(app.$('#stateLine').textContent, 'В деле…');
  assert.equal(app.$('.task.active .t').textContent, 'Первая');
  assert.equal(app.$('.task-progress').textContent, '0:00 / 30 мин');
  assert.equal(app.data.tasks[0].spentSec, 0);

  app.window.eval('S.endAt = Date.now() + (900 - 115) * 1000; tick()');   // прошло 1:55
  assert.equal(app.$('.task-progress').textContent, '1:55 / 30 мин');
  assert.equal(app.$$('.task-progress')[1].textContent, '0 / 20 мин');
  assert.match(app.$('#finishAt').textContent, /^Осталось 49 мин · 4 сессии по 15 мин/);
  assert.equal(app.data.tasks[0].spentSec, 0, 'до конца сессии в хранилище ничего не пишется');

  app.$$('.task .t')[1].click();                                          // переключили задачу
  assert.equal(app.data.tasks[0].spentSec, 115, 'набежавшее остаётся прежней задаче');
  assert.equal(app.$$('.task-progress')[0].textContent, '1 / 30 мин');
  assert.equal(app.$$('.task-progress')[1].textContent, '0:00 / 20 мин');

  app.window.eval('S.endAt = Date.now() + (900 - 600) * 1000; tick()');   // прошло 10:00
  assert.equal(app.$$('.task-progress')[0].textContent, '1 / 30 мин');
  assert.equal(app.$$('.task-progress')[1].textContent, '8:05 / 20 мин'); // 600 − 115 секунд

  app.window.eval('saveSession()');                                        // состояние на момент перезагрузки
  const restored = openApp(t, app.data);
  const pending = restored.window.eval('pendingSeconds()');
  assert.ok(pending >= 484 && pending <= 486, `после перезагрузки остаток сессии не задваивается: ${pending}`);
  assert.equal(restored.$$('.task-progress')[0].textContent, '1 / 30 мин');
  assert.equal(restored.$$('.task-progress')[1].textContent,
    `${Math.floor(pending / 60)}:${String(pending % 60).padStart(2, '0')} / 20 мин`);
  restored.window.eval('S.endAt = Date.now() - 100; tick()');              // сессия закончилась
  assert.equal(restored.data.tasks[0].spentSec, 115);
  assert.equal(restored.data.tasks[1].spentSec, 900 - 115);
  assert.equal(restored.$$('.task-progress')[1].textContent, '13 / 20 мин');
});

test('закрытая посреди сессии задача сохраняет набежавшее время, отменённая сессия — нет', t => {
  const app = openApp(t);
  addTask(app, 'Первая', '20');
  addTask(app, 'Вторая', '20');
  app.$('#startBtn').click();
  app.window.eval('S.endAt = Date.now() + (900 - 300) * 1000; tick()');   // прошло 5:00
  app.$$('.task .box')[0].click();
  assert.equal(app.data.tasks[0].spentSec, 300);
  assert.equal(app.$('.task.active .t').textContent, 'Вторая');
  assert.equal(app.$$('.task-progress')[0].textContent, '5 / 20 мин');
  assert.equal(app.$$('.task-progress')[1].textContent, '0:00 / 20 мин');
  app.$('#endEarlyBtn').click();                                           // первая сессия остановлена на 5:00
  assert.equal(app.window.eval('S.mode'), 'choice');
  assert.equal(app.data.tasks[0].spentSec, 300);
  assert.equal(app.data.tasks[1].spentSec, 0);

  app.$('#continueBtn').click();                                          // следующая сессия
  app.window.eval('S.endAt = Date.now() + (900 - 7) * 1000; tick()');
  assert.equal(app.$$('.task-progress')[1].textContent, '0:07 / 20 мин');
  app.$('#endEarlyBtn').click();                                           // 7 секунд — отмена
  assert.equal(app.window.eval('S.mode'), 'idle');
  assert.equal(app.data.tasks[1].spentSec, 0);
  assert.equal(app.$$('.task-progress')[1].textContent, '0 / 20 мин');
});

test('на экране выбора можно задать длительность следующей сессии', t => {
  const app = openApp(t);
  app.$('#startBtn').click();
  app.window.eval('S.endAt = Date.now() - 100; tick()');
  assert.equal(app.window.eval('S.mode'), 'choice');
  assert.equal(app.$('#continueBtn').textContent, 'Продолжить · ещё 15 мин');
  assert.equal(app.$$('#nextPresets button').map(button => button.textContent).join(' '), '5 10 15 20 25 30 45');
  assert.equal(app.$('#nextPresets .active').textContent, '15');

  app.$$('#nextPresets button')[4].click();                                // 25 минут
  assert.equal(app.$('#continueBtn').textContent, 'Продолжить · ещё 25 мин');
  assert.equal(app.$('#nextPresets .active').textContent, '25');
  assert.equal(app.window.eval('S.focusSec'), 1500);
  assert.equal(app.data.settings.focusSec, 1500);

  app.$('#continueBtn').click();
  assert.equal(app.window.eval('S.mode'), 'focus');
  assert.equal(app.window.eval('S.totalSec'), 1500);
  app.window.eval('S.endAt = Date.now() - 100; tick()');
  assert.equal(app.window.eval('S.mode'), 'choice');
  assert.equal(app.$('#continueBtn').textContent, 'Продолжить · ещё 25 мин');

  app.$('#nSec').value = '90';
  app.$('#nApply').click();
  assert.equal(app.$('#nHint').textContent, 'секунды — от 0 до 59');
  app.$('#nMin').value = '0';
  app.$('#nSec').value = '5';
  app.$('#nApply').click();
  assert.equal(app.$('#nHint').textContent, 'минимум 15 секунд');
  app.$('#nMin').value = '200';
  app.$('#nSec').value = '0';
  key(app.window, app.$('#nMin'), 'Enter');
  assert.equal(app.$('#nHint').textContent, 'максимум 3 часа');
  assert.equal(app.window.eval('S.focusSec'), 1500);

  app.$('#nMin').value = '1';
  app.$('#nSec').value = '30';
  app.$('#nApply').click();
  assert.equal(app.$('#continueBtn').textContent, 'Продолжить · ещё 1 мин 30 с');
  assert.equal(app.$('#nextPresets .active'), null);
  assert.equal(app.data.settings.focusSec, 90);
  app.$('#finishBtn').click();                                              // та же длина и перед стартом
  assert.equal(app.window.eval('S.mode'), 'idle');
  assert.equal(app.$('#timeDisplay').textContent, '01:30');
});

test('несколько черновиков, готовые задачи и удаление', t => {
  const app = openApp(t);
  addTask(app, 'Первая', '20');
  addTask(app, 'Вторая', '10');
  app.$$('.task-edit-trigger')[0].click();
  input(app.window, app.$$('#taskList .task-editor-title')[0], 'Несохранённый черновик');
  app.$$('.task-edit-trigger')[1].click();
  input(app.window, app.$$('#taskList .task-editor-title')[1], 'Изменённая вторая');
  submit(app.window, app.$$('#taskList .task-editor')[1]);
  assert.equal(app.$('#taskList .task-editor-title').value, 'Несохранённый черновик');
  app.$('#taskList .task-cancel').click();
  assert.equal(app.data.tasks[1].text, 'Изменённая вторая');

  app.$$('.task .box')[0].click();
  assert.equal(app.$('.task.active .t').textContent, 'Изменённая вторая');
  assert.equal(app.$('#clearDoneBtn').hidden, false);
  app.$('#clearDoneBtn').click();
  assert.deepEqual(app.data.tasks.map(task => task.text), ['Изменённая вторая']);
  app.$('.task-edit-trigger').click();
  app.$('.task-delete').click();
  assert.deepEqual(app.data.tasks, []);
  assert.equal(app.$('#emptyTasks').hidden, false);
  assert.equal(app.$('#taskNote').hidden, true);
  assert.equal(app.$('#finishAt').textContent, '');
  assert.equal(app.document.activeElement, app.$('#addTaskTrigger'));
});

test('старые задачи переносятся в минуты, фактический прогресс не обрезается', t => {
  const app = openApp(t, { tasks: [
    { text: 'Старая задача', done: false, est: 1, sessions: 3 },
    { text: 'Без плана', done: false },
    { text: 'Уже в минутах', done: false, minutes: 20, spentSec: 2700 },
  ] });
  assert.deepEqual(app.data.tasks[0], { text: 'Старая задача', done: false, minutes: 15, spentSec: 2700, active: true });
  assert.deepEqual(app.data.tasks[1], { text: 'Без плана', done: false, minutes: 15, spentSec: 0 });
  assert.equal(app.$$('.task-progress')[0].textContent, '45 / 15 мин');
  assert.equal(app.$$('.task-progress')[1].textContent, '0 / 15 мин');
  assert.equal(app.$$('.task-progress')[2].textContent, '45 / 20 мин');
  app.$$('.task-progress')[0].click();
  input(app.window, app.$('#taskList .task-editor .task-stepper input'), '90');
  submit(app.window, app.$('#taskList .task-editor'));
  assert.equal(app.data.tasks[0].spentSec, 2700);
  assert.equal(app.data.tasks[0].minutes, 90);
  assert.match(app.$('#finishAt').textContent, /^Осталось 60 мин · 4 сессии по 15 мин/);

  const custom = openApp(t, {
    settings: { focusSec: 25 * 60 },
    tasks: [{ text: 'По старой сессии', done: false, est: 2, sessions: 1 }],
  });
  assert.deepEqual(custom.data.tasks[0], { text: 'По старой сессии', done: false, minutes: 50, spentSec: 1500, active: true });
  assert.equal(custom.$('.task-progress').textContent, '25 / 50 мин');
  assert.match(custom.$('#finishAt').textContent, /^Осталось 25 мин · 1 сессия по 25 мин/);
});

test('пауза восстанавливается, перерыв не запускается автоматически', t => {
  const app = openApp(t);
  app.$('#startBtn').click();
  app.$('#pauseBtn').click();
  const restored = openApp(t, app.data);
  assert.equal(restored.window.eval('S.paused'), true);
  assert.equal(restored.$('#pausePanel').classList.contains('show'), true);
  restored.$('#startBtn').click();
  restored.window.eval('S.endAt = Date.now() - 100; tick()');
  assert.equal(restored.window.eval('S.mode'), 'choice');
  assert.equal(restored.window.eval('S.running'), false);
  restored.$('#toBreakBtn').click();
  restored.$$('#breakPresets button')[0].click();
  assert.equal(restored.window.eval('S.mode'), 'breakSetup', 'пресет перерыва задаёт время, а не стартует');
  assert.equal(restored.$('#timeDisplay').textContent, '05:00');
  restored.$('#breakStartBtn').click();
  assert.equal(restored.window.eval('S.mode'), 'break');
  restored.$('#endBreakBtn').click();
  assert.equal(restored.window.eval('S.mode'), 'idle');
  assert.equal(restored.$('#subLine').textContent, '');
});

test('горячие клавиши не перехватывают пробел у кнопок и полей', t => {
  const app = openApp(t);
  addTask(app, 'Задача');
  const buttonEvent = key(app.window, app.$('.task-edit-trigger'), ' ', 'Space');
  assert.equal(buttonEvent.defaultPrevented, false);
  assert.equal(app.window.eval('S.running'), false);
  const inputEvent = key(app.window, app.$('#taskInput'), ' ', 'Space');
  assert.equal(inputEvent.defaultPrevented, false);
  assert.equal(app.window.eval('S.running'), false);
  const bodyEvent = key(app.window, app.document.body, ' ', 'Space');
  assert.equal(bodyEvent.defaultPrevented, true);
  assert.equal(app.window.eval('S.running'), true);
});

test('название задачи не интерпретируется как HTML', t => {
  const app = openApp(t);
  const title = '<img src=x onerror=window.injected=1>';
  addTask(app, title, '20');
  assert.equal(app.$('.task .t').textContent, title);
  assert.equal(app.$('#taskList img'), null);
  assert.equal(app.window.injected, undefined);
  app.$('.task-edit-trigger').click();
  assert.equal(app.$('#taskList .task-editor-title').value, title);
});

test('состояние «пауза закончилась» переживает перезагрузку', t => {
  const app = openApp(t);
  app.$('#startBtn').click();
  app.$('#pauseBtn').click();
  app.window.eval('setPauseDuration(15)');
  app.window.eval('S.pauseEndAt = Date.now() - 100; tick()');
  assert.match(app.$('#stateLine').textContent, /Пауза закончилась/);
  assert.match(app.$('#pauseStatus').textContent, /пауза окончена/);
  const restored = openApp(t, app.data);
  assert.match(restored.$('#stateLine').textContent, /Пауза закончилась/);
  assert.match(restored.$('#pauseStatus').textContent, /пауза окончена/);
});

test('прогноз окончания не уплывает во время идущей сессии', t => {
  const app = openApp(t);
  const w = app.window;
  const realNow = Date.now;
  let shift = 0;
  w.Date.now = () => realNow.call(Date) + shift;
  addTask(app, 'Тест', '45');
  app.$$('#focusPresets button')[0].click();               // сессия 5 минут
  const atStart = app.$('#finishAt').textContent;
  assert.match(atStart, /Осталось 45 мин · 9 сессий по 5 мин/);
  app.$('#startBtn').click();
  shift = 2 * 60 * 1000;                                   // прошло 2 минуты из 5
  w.eval('tick()');
  const during = app.$('#finishAt').textContent;
  assert.match(during, /Осталось 43 мин/);
  assert.equal(during.slice(-5), atStart.slice(-5), 'время окончания не уплывает: ' + atStart + ' → ' + during);
});

test('экран выбора и экран перерыва переживают перезагрузку, с перерыва есть путь назад', t => {
  const app = openApp(t);
  app.$('#startBtn').click();
  app.window.eval('S.endAt = Date.now() - 100; tick()');
  const restored = openApp(t, app.data);
  assert.equal(restored.window.eval('S.mode'), 'choice');
  assert.match(restored.$('#choiceText').textContent, /15 мин позади/);
  restored.$('#toBreakBtn').click();
  const again = openApp(t, restored.data);
  assert.equal(again.window.eval('S.mode'), 'breakSetup');
  again.$('#breakBackBtn').click();
  assert.equal(again.window.eval('S.mode'), 'choice');
});

test('короткая сессия не растит цепочку, перерыв её завершает, отмена перерыва — нет', t => {
  const app = openApp(t);
  app.$('#startBtn').click();
  app.window.eval('S.endAt = Date.now() - 100; tick()');   // полная сессия
  assert.equal(app.window.eval('S.chain'), 1);
  app.$('#continueBtn').click();
  app.window.eval('S.totalSec = 900; S.leftSec = 885;');
  app.$('#endEarlyBtn').click();                           // 15 секунд
  assert.equal(app.window.eval('S.mode'), 'choice');
  assert.match(app.$('#choiceText').textContent, /сессия остановлена/);
  assert.equal(app.window.eval('S.chain'), 1, '15 секунд — не звено цепочки');
  assert.equal(app.data.bestChain, 1);
  app.$('#toBreakBtn').click();
  app.$('#breakBackBtn').click();                          // передумали — цепочка цела
  assert.equal(app.window.eval('S.chain'), 1);
  app.$('#toBreakBtn').click();
  app.$('#breakStartBtn').click();                         // перерыв начался — цепочки нет
  assert.equal(app.window.eval('S.chain'), 0);
  assert.equal(app.data.bestChain, 1);
});

test('подписи статистики склоняются', t => {
  const app = openApp(t);
  app.$('#fMin').value = '0';
  app.$('#fSec').value = '45';
  app.$('#fApply').click();
  app.$('#startBtn').click();
  app.window.eval('S.endAt = Date.now() - 100; tick()');
  assert.equal(app.$('#stSessions').nextElementSibling.textContent, 'сессия сегодня');
  assert.equal(app.$('#stMinutes').nextElementSibling.textContent, 'минута в потоке');
});

test('заголовок вкладки на паузе перерыва упоминает перерыв', t => {
  const app = openApp(t);
  app.$('#startBtn').click();
  app.window.eval('S.endAt = Date.now() - 100; tick()');
  app.$('#toBreakBtn').click();
  app.$$('#breakPresets button')[0].click();
  app.$('#breakStartBtn').click();
  app.$('#pauseBtn').click();
  assert.equal(app.window.document.title, '05:00 · пауза (перерыв)');
});
